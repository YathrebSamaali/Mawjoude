package com.reco.productrecommendation.modules.auth.service;

import com.reco.productrecommendation.modules.auth.dto.AuthResponseDTO;
import com.reco.productrecommendation.modules.auth.dto.EmailVerificationRequestDTO;
import com.reco.productrecommendation.modules.auth.dto.ForgotPasswordRequestDTO;
import com.reco.productrecommendation.modules.auth.dto.LoginRequestDTO;
import com.reco.productrecommendation.modules.auth.dto.RefreshTokenDTO;
import com.reco.productrecommendation.modules.auth.dto.RegisterRequestDTO;
import com.reco.productrecommendation.modules.auth.dto.ResetPasswordRequestDTO;
import com.reco.productrecommendation.modules.auth.entity.RefreshToken;
import com.reco.productrecommendation.modules.auth.exception.InvalidCredentialsException;
import com.reco.productrecommendation.modules.auth.exception.TokenExpiredException;
import com.reco.productrecommendation.modules.user.exception.UserAlreadyExistsException;
import com.reco.productrecommendation.modules.auth.mapper.AuthMapper;
import com.reco.productrecommendation.modules.auth.repository.RefreshTokenRepository;
import com.reco.productrecommendation.modules.user.dto.UserRequestDTO;
import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.modules.user.service.UserService;
import com.reco.productrecommendation.security.jwt.JwtUtil;
import com.reco.productrecommendation.security.service.TokenBlacklistService;
import com.reco.productrecommendation.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Locale;
import java.util.Random;
import java.util.UUID;

@Service
@Transactional
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepositoryPort userRepository;
    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AuthMapper authMapper;
    private final TokenBlacklistService tokenBlacklistService;
    private final EmailService emailService;

    public AuthService(
            UserRepositoryPort userRepository,
            UserService userService,
            JwtUtil jwtUtil,
            PasswordEncoder passwordEncoder,
            RefreshTokenRepository refreshTokenRepository,
            AuthMapper authMapper,
            TokenBlacklistService tokenBlacklistService,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.userService = userService;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
        this.refreshTokenRepository = refreshTokenRepository;
        this.authMapper = authMapper;
        this.tokenBlacklistService = tokenBlacklistService;
        this.emailService = emailService;
    }

    public UserResponseDTO register(RegisterRequestDTO registerRequest) {
        String normalizedEmail = normalizeEmail(registerRequest.email());
        
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new UserAlreadyExistsException(normalizedEmail);
        }
        String formattedPhoneNumber = formatPhoneNumber(registerRequest.phoneNumber());

        UserRequestDTO userRequest = new UserRequestDTO(
            registerRequest.email(),
            registerRequest.password(),
            registerRequest.name(),
            formattedPhoneNumber,
            registerRequest.address(),
            null,
            null
        );

        UserResponseDTO createdUser = userService.createUser(userRequest);
        
        // Generate email verification token
        User user = userRepository.findByEmail(normalizedEmail).orElseThrow();
        String verificationToken = UUID.randomUUID().toString();
        user.setEmailVerificationToken(verificationToken);
        user.setEmailVerificationTokenExpiresAt(LocalDateTime.now().plusHours(24));
        userRepository.save(user);
        
        log.info("Email verification token generated for user: {}", normalizedEmail);
        
        return createdUser;
    }

    private String formatPhoneNumber(String phoneNumber) {
        if (phoneNumber == null || phoneNumber.isBlank()) {
            return null;
        }
        
        String cleaned = phoneNumber.replaceAll("[\\s\\-]", "");
        
        if (cleaned.startsWith("+216") || cleaned.startsWith("00216")) {
            return cleaned;
        }
        
        if (cleaned.matches("^[2-9][0-9]{7}$")) {
            return "+216" + cleaned;
        }
        
        return phoneNumber;
    }

    public AuthResponseDTO login(LoginRequestDTO loginRequest) {
        log.debug("Tentative de connexion pour l'email: {}", loginRequest.email());
        
        String email = normalizeEmail(loginRequest.email());
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new InvalidCredentialsException("Email ou mot de passe incorrect"));

        if (!Boolean.TRUE.equals(user.getIsActive())) {
            log.warn("Tentative de connexion sur compte désactivé: {}", email);
            throw new InvalidCredentialsException("Compte désactivé. Veuillez contacter l'administrateur.");
        }

        // Check if account is locked
        if (user.getLockoutUntil() != null && user.getLockoutUntil().isAfter(LocalDateTime.now())) {
            long minutesRemaining = java.time.Duration.between(LocalDateTime.now(), user.getLockoutUntil()).toMinutes();
            log.warn("Compte verrouillé pour l'email: {}. Minutes restantes: {}", email, minutesRemaining);
            throw new InvalidCredentialsException("Compte temporairement verrouillé après trop de tentatives. Veuillez réessayer dans " + minutesRemaining + " minute(s).");
        }

        if (!passwordEncoder.matches(loginRequest.password(), user.getPassword())) {
            log.warn("Mot de passe incorrect pour l'email: {}", email);
            
            // Increment failed attempts
            int currentAttempts = user.getFailedLoginAttempts() != null ? user.getFailedLoginAttempts() : 0;
            user.setFailedLoginAttempts(currentAttempts + 1);
            
            // Lock account after 5 failed attempts for 15 minutes
            if (user.getFailedLoginAttempts() >= 5) {
                user.setLockoutUntil(LocalDateTime.now().plusMinutes(15));
                log.warn("Compte verrouillé après 5 tentatives échouées pour l'email: {}", email);
            }
            
            userRepository.save(user);
            throw new InvalidCredentialsException("Email ou mot de passe incorrect");
        }

        log.info("Connexion réussie pour l'email: {}", email);

        // Check if user must change password
        if (Boolean.TRUE.equals(user.getMustChangePassword())) {
            log.warn("User {} must change password on first login", email);
            throw new InvalidCredentialsException("Veuillez changer votre mot de passe avant de continuer.");
        }

        try {
            // Reset failed attempts on successful login
            user.setFailedLoginAttempts(0);
            user.setLockoutUntil(null);
            
            String accessToken = jwtUtil.generateToken(user.getEmail());
            String refreshToken = createRefreshToken(user);
            
            user.setLastLogin(LocalDateTime.now());
            userRepository.save(user);

            return authMapper.toAuthResponse(accessToken, refreshToken, jwtUtil.getExpirationMs(), user);
            
        } catch (Exception e) {
            log.error("Erreur lors de la génération des tokens pour l'email: {}", email, e);
            throw new RuntimeException("Erreur lors de la génération des tokens d'authentification", e);
        }
    }

    public AuthResponseDTO refresh(RefreshTokenDTO refreshRequest) {
        String rawRefreshToken = refreshRequest.refreshToken().trim();
        String tokenHash = hashToken(rawRefreshToken);

        RefreshToken storedToken = refreshTokenRepository.findByTokenHash(tokenHash)
            .orElseThrow(TokenExpiredException::new);

        if (!storedToken.isValid()) {
            storedToken.revoke();
            refreshTokenRepository.save(storedToken);
            throw new TokenExpiredException();
        }

        User user = storedToken.getUser();
        if (user == null || !Boolean.TRUE.equals(user.getIsActive())) {
            storedToken.revoke();
            refreshTokenRepository.save(storedToken);
            throw new InvalidCredentialsException("Compte désactivé");
        }

        String newAccessToken = jwtUtil.generateToken(user.getEmail());
        String newRefreshToken = rotateRefreshToken(storedToken);

        return authMapper.toAuthResponse(newAccessToken, newRefreshToken, jwtUtil.getExpirationMs(), user);
    }

    public void logout(RefreshTokenDTO refreshRequest, String accessToken) {
        if (refreshRequest == null || refreshRequest.refreshToken() == null || refreshRequest.refreshToken().isBlank()) {
            throw new TokenExpiredException();
        }
        refreshTokenRepository.revokeByTokenHash(hashToken(refreshRequest.refreshToken().trim()));
        
        // Blacklist the access token if provided
        if (accessToken != null && !accessToken.isBlank()) {
            tokenBlacklistService.blacklistToken(accessToken, "user", "Logout");
        }
        
        log.info("Déconnexion réussie");
    }

    private String createRefreshToken(User user) {
        String rawRefreshToken = UUID.randomUUID().toString() + UUID.randomUUID().toString();
        String tokenHash = hashToken(rawRefreshToken);
        
        RefreshToken refreshToken = new RefreshToken(
            tokenHash,
            user,
            Instant.now().plus(Duration.ofDays(30))
        );
        
        refreshTokenRepository.save(refreshToken);
        return rawRefreshToken;
    }

    private String rotateRefreshToken(RefreshToken storedToken) {
        storedToken.revoke();
        refreshTokenRepository.save(storedToken);
        return createRefreshToken(storedToken.getUser());
    }

    private String hashToken(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (Exception ex) {
            throw new IllegalStateException("Erreur lors du hashage du token", ex);
        }
    }

    public boolean verifyEmail(EmailVerificationRequestDTO verificationRequest) {
        String token = verificationRequest.token();
        
        User user = userRepository.findByEmailVerificationToken(token)
            .orElseThrow(() -> new InvalidCredentialsException("Token de vérification invalide"));
        
        if (user.getEmailVerificationTokenExpiresAt() == null || 
            user.getEmailVerificationTokenExpiresAt().isBefore(LocalDateTime.now())) {
            throw new InvalidCredentialsException("Token de vérification expiré");
        }
        
        user.setEmailVerified(true);
        user.setEmailVerificationToken(null);
        user.setEmailVerificationTokenExpiresAt(null);
        userRepository.save(user);
        
        log.info("Email verified for user: {}", user.getEmail());
        return true;
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    public void forgotPassword(ForgotPasswordRequestDTO request) {
        String email = normalizeEmail(request.email());
        
        User user = userRepository.findByEmail(email)
            .orElse(null);
        
        if (user == null) {
            log.info("Password reset requested for non-existent email: {}", email);
            return;
        }
        
        if (!Boolean.TRUE.equals(user.getIsActive())) {
            log.warn("Password reset requested for inactive account: {}", email);
            throw new InvalidCredentialsException("Compte désactivé. Veuillez contacter l'administrateur.");
        }
        
        String resetCode = generateResetCode();
        user.setPasswordResetCode(resetCode);
        user.setPasswordResetCodeExpiresAt(LocalDateTime.now().plusMinutes(15));
        userRepository.save(user);
        
        emailService.sendPasswordResetCode(email, resetCode, user.getName());
        log.info("Password reset code generated for user: {}", email);
    }

    public void resetPassword(ResetPasswordRequestDTO request) {
        String email = normalizeEmail(request.email());
        
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new InvalidCredentialsException("Utilisateur non trouvé"));
        
        if (user.getPasswordResetCode() == null || !user.getPasswordResetCode().equals(request.code())) {
            log.warn("Invalid reset code for email: {}", email);
            throw new InvalidCredentialsException("Code de vérification invalide");
        }
        
        if (user.getPasswordResetCodeExpiresAt() == null || 
            user.getPasswordResetCodeExpiresAt().isBefore(LocalDateTime.now())) {
            log.warn("Expired reset code for email: {}", email);
            throw new InvalidCredentialsException("Code de vérification expiré. Veuillez demander un nouveau code.");
        }
        
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setPasswordResetCode(null);
        user.setPasswordResetCodeExpiresAt(null);
        user.setPasswordChangedAt(LocalDateTime.now());
        user.setFailedLoginAttempts(0);
        user.setLockoutUntil(null);
        userRepository.save(user);
        
        log.info("Password reset successful for user: {}", email);
    }

    private String generateResetCode() {
        Random random = new Random();
        int code = 100000 + random.nextInt(900000);
        return String.valueOf(code);
    }
}