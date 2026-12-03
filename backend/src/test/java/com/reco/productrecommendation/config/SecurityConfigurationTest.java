package com.reco.productrecommendation.config;

import com.reco.productrecommendation.modules.admin.repository.AdminRepository;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.modules.vendor.repository.VendorRepository;
import com.reco.productrecommendation.security.filter.JwtAuthFilter;
import com.reco.productrecommendation.security.filter.RateLimitingFilter;
import com.reco.productrecommendation.security.services.AdminDetailsService;
import com.reco.productrecommendation.security.services.CustomUserDetailsService;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

class SecurityConfigurationTest {

    private final ApplicationContextRunner contextRunner = new ApplicationContextRunner()
        .withUserConfiguration(SecurityConfig.class)
        .withBean(AdminRepository.class, () -> mock(AdminRepository.class))
        .withBean(UserRepositoryPort.class, () -> mock(UserRepositoryPort.class))
        .withBean(VendorRepository.class, () -> mock(VendorRepository.class))
        .withBean(CustomUserDetailsService.class)
        .withBean(AdminDetailsService.class)
        .withBean(JwtAuthFilter.class, () -> mock(JwtAuthFilter.class))
        .withBean(RateLimitingFilter.class, () -> mock(RateLimitingFilter.class));

    @Test
    void shouldExposeOnlyOneUserDetailsServiceBean() {
        contextRunner.run(context -> {
            assertThat(context).hasSingleBean(UserDetailsService.class);
            assertThat(context).hasBean("customUserDetailsService");
            assertThat(context).hasBean("adminDetailsService");
        });
    }

    @Test
    void shouldAllowLocalReactDevOriginsAndHeaders() {
        contextRunner
            .withPropertyValues(
                "security.cors.allowed-origins=http://localhost:3000,http://localhost:3001",
                "security.cors.allowed-origin-patterns=http://localhost:*,http://127.0.0.1:*",
                "security.cors.allowed-headers=Authorization,Content-Type,X-Request-ID,X-Session-Role"
            )
            .run(context -> {
                assertThat(context).hasSingleBean(CorsConfigurationSource.class);
                CorsConfigurationSource source = context.getBean(CorsConfigurationSource.class);
                UrlBasedCorsConfigurationSource urlSource = (UrlBasedCorsConfigurationSource) source;
                CorsConfiguration config = urlSource.getCorsConfigurations().get("/**");

                assertThat(config).isNotNull();
                assertThat(config.getAllowedOriginPatterns())
                    .contains("http://localhost:*", "http://127.0.0.1:*");
                assertThat(config.getAllowedHeaders())
                    .contains("Authorization", "Content-Type", "X-Request-ID", "X-Session-Role");
            });
    }
}
