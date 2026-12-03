package com.reco.productrecommendation.modules.admin;

import com.reco.productrecommendation.modules.admin.dto.AdminAuthResponseDTO;
import com.reco.productrecommendation.modules.admin.entity.Admin;
import com.reco.productrecommendation.modules.admin.repository.AdminRepository;
import com.reco.productrecommendation.modules.admin.service.AdminAuthService;
import com.reco.productrecommendation.modules.auth.dto.LoginRequestDTO;
import com.reco.productrecommendation.modules.auth.exception.InvalidCredentialsException;
import com.reco.productrecommendation.security.jwt.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@DisplayName("AdminAuthService Tests")
class AdminAuthServiceTest {

    @Mock
    private AdminRepository adminRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AdminAuthService adminAuthService;

    private Admin testAdmin;
    private LoginRequestDTO loginRequest;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        
        testAdmin = new Admin("admin@example.com", "encoded_password");
        testAdmin.setId(1L);
        
        loginRequest = new LoginRequestDTO("admin@example.com", "password123");
    }

    @Test
    @DisplayName("✅ Admin se connecte avec succès et reçoit un token")
    void testAdminLoginSuccess() {
        // Arrange
        String expectedToken = "jwt.token.here";
        when(adminRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(testAdmin));
        when(passwordEncoder.matches("password123", "encoded_password")).thenReturn(true);
        when(jwtUtil.generateAdminToken("admin@example.com")).thenReturn(expectedToken);

        // Act
        AdminAuthResponseDTO response = adminAuthService.login(loginRequest);

        // Assert
        assertNotNull(response);
        assertEquals(expectedToken, response.token());
        assertEquals("Bearer", response.tokenType());
        assertEquals("admin@example.com", response.admin().email());
        assertEquals("Admin", response.admin().firstName());
        
        // Verify
        verify(adminRepository, times(1)).findByEmail("admin@example.com");
        verify(passwordEncoder, times(1)).matches("password123", "encoded_password");
        verify(jwtUtil, times(1)).generateAdminToken("admin@example.com");
    }

    @Test
    @DisplayName("❌ Admin login échoue avec email inexistant")
    void testAdminLoginFailsWithInvalidEmail() {
        // Arrange
        when(adminRepository.findByEmail("nonexistent@example.com")).thenReturn(Optional.empty());

        // Act & Assert
        LoginRequestDTO invalidRequest = new LoginRequestDTO("nonexistent@example.com", "password123");
        assertThrows(InvalidCredentialsException.class, () -> 
            adminAuthService.login(invalidRequest)
        );
        
        verify(adminRepository, times(1)).findByEmail("nonexistent@example.com");
        verify(passwordEncoder, never()).matches(anyString(), anyString());
    }

    @Test
    @DisplayName("❌ Admin login échoue avec mot de passe incorrect")
    void testAdminLoginFailsWithInvalidPassword() {
        // Arrange
        when(adminRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(testAdmin));
        when(passwordEncoder.matches("wrongpassword", "encoded_password")).thenReturn(false);

        // Act & Assert
        LoginRequestDTO invalidRequest = new LoginRequestDTO("admin@example.com", "wrongpassword");
        assertThrows(InvalidCredentialsException.class, () -> 
            adminAuthService.login(invalidRequest)
        );
        
        verify(adminRepository, times(1)).findByEmail("admin@example.com");
        verify(passwordEncoder, times(1)).matches("wrongpassword", "encoded_password");
        verify(jwtUtil, never()).generateAdminToken(anyString());
    }

    @Test
    @DisplayName("✅ Admin entity retourne ROLE_ADMIN dans getAuthorities()")
    void testAdminAuthoritiesContainsRoleAdmin() {
        // Arrange & Act
        var authorities = testAdmin.getAuthorities();

        // Assert
        assertNotNull(authorities);
        assertTrue(authorities.stream().anyMatch(auth -> "ROLE_ADMIN".equals(auth.getAuthority())));
    }
}
