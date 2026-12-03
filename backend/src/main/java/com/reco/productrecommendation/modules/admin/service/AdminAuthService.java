package com.reco.productrecommendation.modules.admin.service;

import com.reco.productrecommendation.modules.admin.dto.AdminAuthResponseDTO;
import com.reco.productrecommendation.modules.admin.dto.AdminProfileDTO;
import com.reco.productrecommendation.modules.admin.dto.AdminProfileUpdateDTO;
import com.reco.productrecommendation.modules.admin.dto.ChangePasswordDTO;
import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.entity.AdminRefreshToken;
import com.reco.productrecommendation.modules.admin.repository.AdminRefreshTokenRepository;
import com.reco.productrecommendation.modules.admin.repository.AdminRepository;
import com.reco.productrecommendation.modules.auth.dto.LoginRequestDTO;
import com.reco.productrecommendation.modules.auth.dto.LoginResponseDTO;
import com.reco.productrecommendation.modules.auth.exception.InvalidCredentialsException;
import com.reco.productrecommendation.security.jwt.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Service d'authentification dédié aux ADMINS
 * 
 * Responsabilités:
 * - Authentifier un admin avec email + password
 * - Valider que l'admin existe et est actif
 * - Générer un token JWT avec ROLE_ADMIN
 * - Gérer les refresh tokens pour les sessions admin
 * - Séparer complètement de l'authentification des utilisateurs réguliers
 */
@Service
@Transactional
public class AdminAuthService {

    private static final Logger logger = LoggerFactory.getLogger(AdminAuthService.class);

    private final AdminRepository adminRepository;
    private final AdminRefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Value("${jwt.refresh-token-expiration:604800000}") // 7 days default
    private long refreshTokenExpirationMs;

    public AdminAuthService(
            AdminRepository adminRepository,
            AdminRefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil) {
        this.adminRepository = adminRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    /**
     * Authentifie un admin avec son email et password
     * 
     * @param loginRequest contient email et password
     * @return AdminAuthResponseDTO avec le token JWT, admin profile et refresh token
     * @throws InvalidCredentialsException si l'email/password est incorrect
     */
    public AdminAuthResponseDTO login(LoginRequestDTO loginRequest) {
        logger.debug("🔐 Tentative de connexion admin: {}", loginRequest.email());

        // 1. Chercher l'admin dans la table ADMINS UNIQUEMENT (pas dans USERS)

        Admin admin = adminRepository.findByEmail(loginRequest.email())
            .orElseThrow(() -> {
                logger.warn("❌ Admin non trouvé: {}", loginRequest.email());
                return new InvalidCredentialsException("Email ou mot de passe incorrect");
            });

        // 2. Vérifier que l'admin est actif
        if (!admin.getIsActive()) {
            logger.warn("❌ Admin désactivé: {}", loginRequest.email());
            throw new InvalidCredentialsException("Compte administrateur désactivé");
        }

        // 3. Valider le password
        if (!passwordEncoder.matches(loginRequest.password(), admin.getPassword())) {
            logger.warn("❌ Password incorrect pour admin: {}", loginRequest.email());
            throw new InvalidCredentialsException("Email ou mot de passe incorrect");
        }

        // 4. Générer le token JWT avec ROLE_ADMIN
        String token = jwtUtil.generateAdminToken(admin.getEmail());
        logger.info("✅ Admin connecté avec succès: {}", loginRequest.email());

        // 5. Générer et sauvegarder le refresh token
        String refreshToken = generateAndSaveRefreshToken(admin);

        // 6. Mettre à jour le lastLogin
        admin.setLastLogin(LocalDateTime.now());
        adminRepository.save(admin);

        // 7. Créer le profil admin
        AdminProfileDTO adminProfile = new AdminProfileDTO(
            admin.getId(),
            admin.getEmail(),
            admin.getFirstName(),
            admin.getLastName(),
            admin.getPhone(),
            admin.getLocation(),
            admin.getBio(),
            admin.getAvatarUrl()
        );

        // 8. Retourner la réponse avec les tokens et le profil admin
        return new AdminAuthResponseDTO(
            token,           // JWT avec ROLE_ADMIN
            "Bearer",        // Type de token
            jwtUtil.getExpirationMs(), // Durée de validité
            adminProfile,    // Profil admin
            refreshToken     // Refresh token pour renouvellement
        );
    }

    /**
     * Rafraîchit le token JWT en utilisant le refresh token
     * 
     * @param refreshToken Le refresh token
     * @return Nouveau AdminAuthResponseDTO avec nouveau JWT et refresh token
     */
    public AdminAuthResponseDTO refreshToken(String refreshToken) {
        logger.debug("🔄 Tentative de rafraîchissement de token");

        // 1. Valider le refresh token
        AdminRefreshToken tokenEntity = refreshTokenRepository.findByToken(refreshToken)
            .orElseThrow(() -> {
                logger.warn("❌ Refresh token non trouvé");
                return new InvalidCredentialsException("Refresh token invalide");
            });

        // 2. Vérifier que le token n'est pas révoqué et n'est pas expiré
        if (!tokenEntity.isValid()) {
            logger.warn("❌ Refresh token invalide ou expiré");
            throw new InvalidCredentialsException("Refresh token invalide ou expiré");
        }

        // 3. Charger l'admin
        Admin admin = adminRepository.findById(tokenEntity.getAdminId())
            .orElseThrow(() -> {
                logger.warn("❌ Admin non trouvé pour le refresh token");
                return new InvalidCredentialsException("Admin non trouvé");
            });

        // 4. Vérifier que l'admin est toujours actif
        if (!admin.getIsActive()) {
            logger.warn("❌ Admin désactivé, impossible de rafraîchir le token");
            throw new InvalidCredentialsException("Compte administrateur désactivé");
        }

        // 5. Générer nouveau JWT
        String newToken = jwtUtil.generateAdminToken(admin.getEmail());

        // 6. Générer nouveau refresh token et révoquer l'ancien
        revokeRefreshToken(refreshToken, "Token refresh");
        String newRefreshToken = generateAndSaveRefreshToken(admin);

        logger.info("✅ Token rafraîchi avec succès pour admin: {}", admin.getEmail());

        // 7. Créer le profil admin
        AdminProfileDTO adminProfile = new AdminProfileDTO(
            admin.getId(),
            admin.getEmail(),
            admin.getFirstName(),
            admin.getLastName(),
            admin.getPhone(),
            admin.getLocation(),
            admin.getBio(),
            admin.getAvatarUrl()
        );

        return new AdminAuthResponseDTO(
            newToken,
            "Bearer",
            jwtUtil.getExpirationMs(),
            adminProfile,
            newRefreshToken
        );
    }

    /**
     * Déconnexion d'un admin avec révocation du refresh token
     * 
     * @param refreshToken Le refresh token à révoquer
     */
    public void logout(String refreshToken) {
        if (refreshToken != null && !refreshToken.isBlank()) {
            revokeRefreshToken(refreshToken, "Admin logout");
            logger.info("✅ Admin déconnecté et refresh token révoqué");
        } else {
            logger.info("✅ Admin déconnecté (sans refresh token)");
        }
    }

    /**
     * Révoque tous les refresh tokens d'un admin
     * 
     * @param adminId L'ID de l'admin
     */
    public void revokeAllAdminTokens(Long adminId) {
        int revokedCount = refreshTokenRepository.revokeAllByAdminId(
            adminId, 
            LocalDateTime.now(), 
            "Admin logout from all devices"
        );
        logger.info("✅ {} refresh tokens révoqués pour admin ID: {}", revokedCount, adminId);
    }

    /**
     * Nettoie les refresh tokens expirés
     */
    @Transactional
    public void cleanupExpiredTokens() {
        refreshTokenRepository.deleteByExpiresAtBefore(LocalDateTime.now());
        logger.debug("🧹 Nettoyage des refresh tokens expirés effectué");
    }

    /**
     * Met à jour le profil de l'administrateur
     *
     * @param admin L'admin authentifié
     * @param updateDTO Les données de mise à jour
     * @return Le profil mis à jour
     */
    public AdminProfileDTO updateProfile(Admin admin, AdminProfileUpdateDTO updateDTO) {
        logger.debug("📝 Mise à jour du profil admin: {}", admin.getEmail());

        if (updateDTO.firstName() != null) {
            admin.setFirstName(updateDTO.firstName());
        }
        if (updateDTO.lastName() != null) {
            admin.setLastName(updateDTO.lastName());
        }
        if (updateDTO.phone() != null) {
            admin.setPhone(updateDTO.phone());
        }
        if (updateDTO.location() != null) {
            admin.setLocation(updateDTO.location());
        }
        if (updateDTO.bio() != null) {
            admin.setBio(updateDTO.bio());
        }

        adminRepository.save(admin);
        logger.info("✅ Profil admin mis à jour: {}", admin.getEmail());

        return new AdminProfileDTO(
            admin.getId(),
            admin.getEmail(),
            admin.getFirstName(),
            admin.getLastName(),
            admin.getPhone(),
            admin.getLocation(),
            admin.getBio(),
            admin.getAvatarUrl()
        );
    }

    /**
     * Change le mot de passe de l'administrateur
     *
     * @param admin L'admin authentifié
     * @param changePasswordDTO Les données de changement de mot de passe
     * @throws InvalidCredentialsException si le mot de passe actuel est incorrect
     * @throws IllegalArgumentException si les nouveaux mots de passe ne correspondent pas
     */
    public void changePassword(Admin admin, ChangePasswordDTO changePasswordDTO) {
        logger.debug("🔐 Changement de mot de passe pour admin: {}", admin.getEmail());

        // Vérifier que le mot de passe actuel est correct
        if (!passwordEncoder.matches(changePasswordDTO.currentPassword(), admin.getPassword())) {
            logger.warn("❌ Mot de passe actuel incorrect pour admin: {}", admin.getEmail());
            throw new InvalidCredentialsException("Mot de passe actuel incorrect");
        }

        // Vérifier que les nouveaux mots de passe correspondent
        if (!changePasswordDTO.newPassword().equals(changePasswordDTO.confirmPassword())) {
            logger.warn("❌ Les nouveaux mots de passe ne correspondent pas pour admin: {}", admin.getEmail());
            throw new IllegalArgumentException("Les nouveaux mots de passe ne correspondent pas");
        }

        // Mettre à jour le mot de passe
        admin.setPassword(passwordEncoder.encode(changePasswordDTO.newPassword()));
        adminRepository.save(admin);

        logger.info("✅ Mot de passe changé avec succès pour admin: {}", admin.getEmail());
    }

    private String generateAndSaveRefreshToken(Admin admin) {
        String token = UUID.randomUUID().toString();
        LocalDateTime expiresAt = LocalDateTime.now().plus(Duration.ofMillis(refreshTokenExpirationMs));

        AdminRefreshToken refreshToken = new AdminRefreshToken();
        refreshToken.setAdminId(admin.getId());
        refreshToken.setToken(token);
        refreshToken.setExpiresAt(expiresAt);
        refreshToken.setRevoked(false);

        refreshTokenRepository.save(refreshToken);
        logger.debug("🔄 Refresh token généré pour admin: {}, expire: {}", admin.getEmail(), expiresAt);

        return token;
    }

    private void revokeRefreshToken(String token, String reason) {
        refreshTokenRepository.findByToken(token).ifPresent(refreshToken -> {
            refreshToken.setRevoked(true);
            refreshToken.setRevokedAt(LocalDateTime.now());
            refreshToken.setRevocationReason(reason);
            refreshTokenRepository.save(refreshToken);
            logger.debug("🔄 Refresh token révoqué: {}", reason);
        });
    }
}