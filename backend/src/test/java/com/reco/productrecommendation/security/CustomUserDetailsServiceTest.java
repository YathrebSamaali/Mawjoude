package com.reco.productrecommendation.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

// Role enum removed; admin authorities are provided by admin service now.
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.security.services.CustomUserDetailsService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

@ExtendWith(MockitoExtension.class)
class CustomUserDetailsServiceTest {

    @Mock
    private UserRepositoryPort userRepository;

    @InjectMocks
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void shouldRejectInactiveUsers() {
        User disabledUser = new User("Jane Doe", "jane@example.com", "hashed-password");
        disabledUser.setIsActive(false);

        when(userRepository.findByEmail("jane@example.com")).thenReturn(Optional.of(disabledUser));

        assertThrows(UsernameNotFoundException.class,
                () -> customUserDetailsService.loadUserByUsername("jane@example.com"));
    }

    @Test
    void shouldExposeRoleBasedAuthoritiesForActiveUsers() {
        User activeUser = new User("Jane Doe", "jane@example.com", "hashed-password");

        when(userRepository.findByEmail("jane@example.com")).thenReturn(Optional.of(activeUser));

        UserDetails userDetails = customUserDetailsService.loadUserByUsername("jane@example.com");

        assertEquals("ROLE_USER", userDetails.getAuthorities().iterator().next().getAuthority());
    }
}
