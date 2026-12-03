package com.reco.productrecommendation.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.common.utils.LoggingFilter;
import com.reco.productrecommendation.security.filter.JwtAuthFilter;
import com.reco.productrecommendation.security.filter.RateLimitingFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final LoggingFilter loggingFilter;
    private final RateLimitingFilter rateLimitingFilter;

    @Value("${security.cors.allowed-origins:http://localhost:3000,http://127.0.0.1:3000,http://172.21.16.1:3000,http://localhost:5173,http://127.0.0.1:5173}")
    private String allowedOrigins;

    @Value("${security.cors.allowed-origin-patterns:http://localhost:*,http://127.0.0.1:*,http://172.21.16.1:*}")
    private String allowedOriginPatterns;

    @Value("${security.cors.allowed-methods:GET,POST,PUT,PATCH,DELETE,OPTIONS}")
    private String allowedMethods;

    @Value("${security.cors.allowed-headers:Authorization,Content-Type,Accept,X-Requested-With,X-Session-Role,x-request-id,X-Request-ID,Origin}")
    private String allowedHeaders;

    public SecurityConfig(
            JwtAuthFilter jwtAuthFilter,
            LoggingFilter loggingFilter,
            RateLimitingFilter rateLimitingFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.loggingFilter = loggingFilter;
        this.rateLimitingFilter = rateLimitingFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        ObjectMapper mapper = objectMapper();

        http
            .csrf(csrf -> csrf
                .csrfTokenRepository(org.springframework.security.web.csrf.CookieCsrfTokenRepository.withHttpOnlyFalse())
                .ignoringRequestMatchers("/api/**")
            )
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            
            .authorizeHttpRequests(auth -> auth
                // 🔓 CORS preflight requests (OPTIONS)
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                // 🔓 Endpoints publics
                .requestMatchers(HttpMethod.GET, "/api/products/**", "/api/categories/**", "/api/reviews/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/recommendations/product/**", "/api/recommendations/popular",
                    "/api/recommendations/trending", "/api/search/semantic").permitAll()
                // 🔓 Endpoints reviews POST/PUT/DELETE for authenticated users
                .requestMatchers(HttpMethod.POST, "/api/reviews").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/reviews/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/reviews/**").authenticated()
                // 🔓 Endpoints publics vendeurs (spécifiques uniquement - les autres utilisent @PreAuthorize)
                .requestMatchers(HttpMethod.GET, "/api/vendors").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/vendors/verified").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/vendors/{id}").permitAll()
                // Autorise explicitement toutes les méthodes sur /uploads/** (images publiques)
                .requestMatchers("/uploads/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/register").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/refresh").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/admin/auth/login").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/admin/auth/refresh").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/vendor/auth/register").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/vendor/auth/login").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/vendor/auth/refresh").permitAll()
                .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**", "/actuator/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/analytics/dashboard/stats").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/webhooks/delivery/**").permitAll()

                // 🔐 Endpoints User (authenticated users can access their own profile)
                .requestMatchers("/api/users/me", "/api/users/me/**").authenticated()
                .requestMatchers("/api/users/**").hasAuthority("ROLE_USER")
                
                // 🔐 Endpoints Admin (ROLE_ADMIN requis)
                .requestMatchers("/api/admin/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/api/dashboard/**").hasAuthority("ROLE_ADMIN")

                // 🔐 Endpoints Vendor (gérés par @PreAuthorize au niveau des contrôleurs)
                .requestMatchers("/api/vendors/admin/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/api/vendors/**").authenticated()

                .anyRequest().authenticated()
            )
            
            .exceptionHandling(exceptionHandling -> exceptionHandling
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(org.springframework.http.HttpStatus.UNAUTHORIZED.value());
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    String body = mapper.writeValueAsString(
                        ApiResponse.error("Non authentifié", org.springframework.http.HttpStatus.UNAUTHORIZED.value())
                    );
                    response.getWriter().write(body);
                })
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(org.springframework.http.HttpStatus.FORBIDDEN.value());
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    
                    // Message d'erreur plus générique pour tous les cas d'autorisation refusée
                    String errorMessage = "Accès refusé - Vous n'avez pas les autorisations requises";
                    
                    String body = mapper.writeValueAsString(
                        ApiResponse.error(errorMessage, org.springframework.http.HttpStatus.FORBIDDEN.value())
                    );
                    response.getWriter().write(body);
                })
            )
            
            .httpBasic(AbstractHttpConfigurer::disable)
            .headers(headers -> headers
                .contentSecurityPolicy(csp -> csp
                    .policyDirectives("default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none';")
                )
                .frameOptions(frame -> frame.deny())
                .httpStrictTransportSecurity(hsts -> hsts
                    .includeSubDomains(true)
                    .maxAgeInSeconds(31536000)
                    .preload(true)
                )
                .referrerPolicy(referrer -> referrer
                    .policy(org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN)
                )
            );
        
        http.addFilterBefore(loggingFilter, UsernamePasswordAuthenticationFilter.class);
        http.addFilterBefore(rateLimitingFilter, UsernamePasswordAuthenticationFilter.class);
        http.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        List<String> resolvedOriginPatterns = Arrays.stream(allowedOriginPatterns.split("\\s*,\\s*"))
                .filter(origin -> !origin.isBlank())
                .toList();

        if (resolvedOriginPatterns.isEmpty()) {
            resolvedOriginPatterns = Arrays.asList(allowedOrigins.split("\\s*,\\s*"));
        }

        configuration.setAllowedOriginPatterns(resolvedOriginPatterns);
        configuration.setAllowedOrigins(Arrays.asList(allowedOrigins.split("\\s*,\\s*")));
        configuration.setAllowedMethods(Arrays.asList(allowedMethods.split("\\s*,\\s*")));
        configuration.setAllowedHeaders(Arrays.asList(allowedHeaders.split("\\s*,\\s*")));
        configuration.setAllowCredentials(true);
        configuration.setExposedHeaders(Arrays.asList("Authorization", "Content-Disposition", "X-Request-ID"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration)
            throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

    @Bean
    public ObjectMapper objectMapper() {
        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        mapper.disable(com.fasterxml.jackson.databind.SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        return mapper;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public RestTemplate restTemplate(@Value("${ai.service.timeout:5000}") int timeout) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(timeout);
        requestFactory.setReadTimeout(timeout);
        return new RestTemplate(requestFactory);
    }
}