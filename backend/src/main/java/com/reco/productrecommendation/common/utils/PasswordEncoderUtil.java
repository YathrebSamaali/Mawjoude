package com.reco.productrecommendation.common.utils;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * 🔐 Utilitaire pour générer des hashes BCrypt pour les passwords d'administration
 * 
 * ⚠️ ATTENTION: BCrypt génère un hash DIFFÉRENT à chaque fois!
 * Ne pas utiliser pour comparaison directe - utiliser encoder.matches() à la place.
 * 
 * Utilisation:
 * 1. Exécuter cette classe pour générer les hashes
 * 2. Copier les hashes dans les fichiers de migration
 * 3. AdminInitializer les utilise au démarrage
 * 
 * Commande:
 * mvnw.cmd exec:java -Dexec.mainClass="com.reco.productrecommendation.common.utils.PasswordEncoderUtil"
 */
public class PasswordEncoderUtil {

    public static void main(String[] args) {
        System.out.println("\n" + "=".repeat(70));
        System.out.println("🔐 GÉNÉRATEUR DE HASHES BCRYPT (Force: 10)");
        System.out.println("=".repeat(70) + "\n");
        
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(10);

        // Définir les passwords de test
        String[] passwords = {
            "admin123",      // Pour admin@reco.com et admin@example.com
            "password123"    // Pour superadmin@system.com
        };

        // Générer les hashes
        System.out.println("📝 HASHES GÉNÉRÉS:\n");
        String hash1 = encoder.encode(passwords[0]);
        String hash2 = encoder.encode(passwords[1]);

        System.out.println("Password: " + passwords[0]);
        System.out.println("Hash:     " + hash1);
        System.out.println();
        
        System.out.println("Password: " + passwords[1]);
        System.out.println("Hash:     " + hash2);
        System.out.println();

        // Vérification
        System.out.println("✅ VÉRIFICATION:\n");
        System.out.println("Match admin123 avec son hash:    " + encoder.matches(passwords[0], hash1));
        System.out.println("Match password123 avec son hash: " + encoder.matches(passwords[1], hash2));
        System.out.println();

        // Instructions pour la migration SQL
        System.out.println("📋 INSERT POUR LA MIGRATION SQL:\n");
        System.out.println("INSERT INTO admins (email, password, first_name, last_name, is_active, created_at, updated_at)");
        System.out.println("VALUES");
        System.out.println("    ('admin@reco.com', '" + hash1 + "', 'Admin', 'Reco', true, NOW(), NOW()),");
        System.out.println("    ('admin@example.com', '" + hash1 + "', 'Admin', 'Example', true, NOW(), NOW()),");
        System.out.println("    ('superadmin@system.com', '" + hash2 + "', 'Super', 'Admin', true, NOW(), NOW())");
        System.out.println("ON CONFLICT (email) DO UPDATE SET updated_at = NOW();\n");

        System.out.println("⚠️ NOTE: AdminInitializer crée aussi les admins au démarrage avec BCryptPasswordEncoder");
        System.out.println("=".repeat(70) + "\n");
    }
}
