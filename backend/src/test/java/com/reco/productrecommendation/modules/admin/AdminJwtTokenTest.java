package com.reco.productrecommendation.modules.admin;

import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.security.jwt.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@DisplayName("Admin JWT Token Tests")
class AdminJwtTokenTest {

    @Autowired
    private JwtUtil jwtUtil;

    private Admin testAdmin;

    @BeforeEach
    void setUp() {
        testAdmin = new Admin("admin@example.com", "password123");
        testAdmin.setId(1L);
    }

    @Test
    @DisplayName("✅ Token admin généré avec succès")
    void testGenerateAdminToken() {
        // Act
        String token = jwtUtil.generateAdminToken(testAdmin.getEmail());

        // Assert
        assertNotNull(token);
        assertFalse(token.isEmpty());
        assertTrue(token.split("\\.").length == 3); // JWT format: header.payload.signature
    }

    @Test
    @DisplayName("✅ Token admin contient 'ROLE_ADMIN' dans les claims")
    void testAdminTokenContainsRoleAdmin() {
        // Act
        String token = jwtUtil.generateAdminToken(testAdmin.getEmail());
        String role = jwtUtil.extractRole(token);

        // Assert
        assertEquals("ROLE_ADMIN", role);
    }

    @Test
    @DisplayName("✅ Token admin est reconnu comme token admin")
    void testTokenIsRecognizedAsAdminToken() {
        // Act
        String token = jwtUtil.generateAdminToken(testAdmin.getEmail());
        boolean isAdminToken = jwtUtil.isAdminToken(token);

        // Assert
        assertTrue(isAdminToken);
    }

    @Test
    @DisplayName("✅ Email peut être extrait du token admin")
    void testExtractUsernameFromAdminToken() {
        // Act
        String token = jwtUtil.generateAdminToken(testAdmin.getEmail());
        String username = jwtUtil.extractUsername(token);

        // Assert
        assertEquals(testAdmin.getEmail(), username);
    }

    @Test
    @DisplayName("✅ Token admin n'est pas expiré immédiatement")
    void testAdminTokenNotExpiredImmediately() {
        // Act
        String token = jwtUtil.generateAdminToken(testAdmin.getEmail());
        boolean isExpired = jwtUtil.isTokenExpired(token);

        // Assert
        assertFalse(isExpired);
    }

    @Test
    @DisplayName("✅ Token admin est valide")
    void testAdminTokenIsValid() {
        // Act
        String token = jwtUtil.generateAdminToken(testAdmin.getEmail());
        boolean isValid = jwtUtil.isTokenValid(token);

        // Assert
        assertTrue(isValid);
    }

    @Test
    @DisplayName("✅ Token régulier n'est pas reconnu comme token admin")
    void testRegularTokenIsNotAdminToken() {
        // Act
        String token = jwtUtil.generateToken("user@example.com");
        boolean isAdminToken = jwtUtil.isAdminToken(token);

        // Assert
        assertFalse(isAdminToken);
    }

    @Test
    @DisplayName("✅ Rôle du token régulier est ROLE_USER")
    void testRegularTokenRoleIsUser() {
        // Act
        String token = jwtUtil.generateToken("user@example.com");
        String role = jwtUtil.extractRole(token);

        // Assert
        assertEquals("ROLE_USER", role);
    }
}
