package com.reco.productrecommendation.modules.admin.init;

import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.repository.AdminRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminInitializer.class);

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.default.email:admin@reco.com}")
    private String defaultAdminEmail;

    @Value("${admin.default.password:admin123}")
    private String defaultAdminPassword;

    @Value("${admin.default.firstname:Admin}")
    private String defaultAdminFirstName;

    @Value("${admin.default.lastname:Reco}")
    private String defaultAdminLastName;

    @Value("${admin.second.email:admin@example.com}")
    private String secondAdminEmail;

    @Value("${admin.second.password:admin123}")
    private String secondAdminPassword;

    @Value("${admin.second.firstname:Admin}")
    private String secondAdminFirstName;

    @Value("${admin.second.lastname:Example}")
    private String secondAdminLastName;

    @Value("${admin.super.email:superadmin@system.com}")
    private String superAdminEmail;

    @Value("${admin.super.password:password123}")
    private String superAdminPassword;

    @Value("${admin.super.firstname:Super}")
    private String superAdminFirstName;

    @Value("${admin.super.lastname:Admin}")
    private String superAdminLastName;

    public AdminInitializer(AdminRepository adminRepository, PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        logger.info("🔧 Initialisation des comptes administrateurs avec configuration sécurisée");
        
        createAdminIfNotExists(defaultAdminEmail, defaultAdminPassword, defaultAdminFirstName, defaultAdminLastName);
        createAdminIfNotExists(secondAdminEmail, secondAdminPassword, secondAdminFirstName, secondAdminLastName);
        createAdminIfNotExists(superAdminEmail, superAdminPassword, superAdminFirstName, superAdminLastName);
        
        logger.warn("⚠️  N'oubliez pas de modifier les mots de passe par défaut après le premier déploiement!");
    }

    private void createAdminIfNotExists(String email, String password, String firstName, String lastName) {
        if (adminRepository.existsByEmail(email)) {
            logger.debug("⏭️  Admin existe déjà: {}", email);
            return;
        }

        Admin admin = new Admin(email, passwordEncoder.encode(password), firstName, lastName);
        adminRepository.save(admin);
        logger.info("✅ Admin créé: {} ({} {})", email, firstName, lastName);
    }
}
