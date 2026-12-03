package com.reco.productrecommendation.security.services;

import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.repository.AdminRepository;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.repository.VendorRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Primary;

/**
 * Service de chargement des détails utilisateur (Admin, User et Vendor)
 * 
 * Flux:
 * 1. Chercher d'abord dans ADMINS (table admins)
 * 2. Si non trouvé, chercher dans VENDORS (table vendors)
 * 3. Si non trouvé, chercher dans USERS (table users)
 * 4. Retourner l'entité qui implémente UserDetails (Admin, Vendor ou User)
 * 
 * Note: Les admins ont ROLE_ADMIN, les vendors ont ROLE_VENDOR, les users ont ROLE_USER
 */
@Primary
@Service("customUserDetailsService")
public class CustomUserDetailsService implements UserDetailsService {

    private static final Logger logger = LoggerFactory.getLogger(CustomUserDetailsService.class);

    private final AdminRepository adminRepository;
    private final UserRepositoryPort userRepository;
    private final VendorRepository vendorRepository;

    public CustomUserDetailsService(AdminRepository adminRepository, UserRepositoryPort userRepository, VendorRepository vendorRepository) {
        this.adminRepository = adminRepository;
        this.userRepository = userRepository;
        this.vendorRepository = vendorRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        logger.debug("🔍 Chargement des UserDetails pour: {}", email);

        // 1️⃣ D'abord chercher dans ADMINS (table admins) - PRIORITÉ
        try {
            Admin admin = adminRepository.findByEmail(email).orElse(null);
            if (admin != null) {
                if (!admin.getIsActive()) {
                    logger.warn("❌ Admin désactivé: {}", email);
                    throw new UsernameNotFoundException("Admin désactivé: " + email);
                }
                logger.debug("✅ Admin trouvé: {} - ROLE_ADMIN", email);
                return admin;  // Retourne Admin avec ROLE_ADMIN
            }
        } catch (Exception e) {
            logger.warn("⚠️ Erreur recherche admin: {}", e.getMessage());
        }

        // 2️⃣ Ensuite chercher dans VENDORS (table vendors)
        try {
            Vendor vendor = vendorRepository.findByEmailAndDeletedAtIsNull(email.toLowerCase()).orElse(null);
            if (vendor != null) {
                if (!vendor.getIsActive()) {
                    logger.warn("❌ Vendeur désactivé: {}", email);
                    throw new UsernameNotFoundException("Vendeur désactivé: " + email);
                }
                logger.debug("✅ Vendeur trouvé: {} - ROLE_VENDOR", email);
                return vendor;  // Retourne Vendor avec ROLE_VENDOR
            }
        } catch (Exception e) {
            logger.warn("⚠️ Erreur recherche vendor: {}", e.getMessage());
        }

        // 3️⃣ Ensuite chercher dans USERS (table users) - FALLBACK
        try {
            User user = userRepository.findByEmail(email).orElse(null);
            if (user != null) {
                if (!user.getIsActive()) {
                    logger.warn("❌ Utilisateur désactivé: {}", email);
                    throw new UsernameNotFoundException("Utilisateur désactivé: " + email);
                }
                logger.debug("✅ Utilisateur trouvé: {} - ROLE_USER", email);
                return user;  // Retourne User avec ROLE_USER
            }
        } catch (Exception e) {
            logger.warn("⚠️ Erreur recherche user: {}", e.getMessage());
        }

        // ❌ Non trouvé dans les trois tables
        logger.warn("❌ Aucun utilisateur/admin/vendeur trouvé: {}", email);
        throw new UsernameNotFoundException("Utilisateur non trouvé: " + email);
    }
}