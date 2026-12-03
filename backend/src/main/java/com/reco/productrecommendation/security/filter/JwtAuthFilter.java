package com.reco.productrecommendation.security.filter;

import com.reco.productrecommendation.security.jwt.JwtUtil;
import com.reco.productrecommendation.security.service.TokenBlacklistService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collection;

/**
 * Filtre JWT pour l'authentification
 * 
 * Responsabilités:
 * - Extraire le token JWT du header Authorization
 * - Valider le token
 * - Charger les détails de l'utilisateur (Admin, Vendor ou User)
 * - Utiliser les autorités de l'objet UserDetails (ROLE_ADMIN, ROLE_VENDOR ou ROLE_USER)
 * - Ajouter les autorités au contexte de sécurité
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthFilter.class);

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;
    private final TokenBlacklistService tokenBlacklistService;

    public JwtAuthFilter(JwtUtil jwtUtil, 
                         @Qualifier("customUserDetailsService") UserDetailsService userDetailsService,
                         TokenBlacklistService tokenBlacklistService) {
        this.jwtUtil = jwtUtil;
        this.userDetailsService = userDetailsService;
        this.tokenBlacklistService = tokenBlacklistService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7).trim();

        try {
            // ✅ 1. Vérifier que le token n'est pas blacklisté
            if (tokenBlacklistService.isTokenBlacklisted(token)) {
                log.warn("❌ Token blacklisté");
                SecurityContextHolder.clearContext();
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                return;
            }

            // ✅ 2. Vérifier que le token est valide
            if (!jwtUtil.isTokenValid(token)) {
                log.warn("❌ Token invalide");
                filterChain.doFilter(request, response);
                return;
            }

            // ✅ 2. Extraire l'email (username) du token
            String email = jwtUtil.extractUsername(token);
            log.debug("🔍 Token pour: {}", email);

            if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                
                // ✅ 3. Charger les détails de l'utilisateur (Admin, Vendor ou User)
                UserDetails userDetails = userDetailsService.loadUserByUsername(email);
                
                // ✅ 4. Utiliser les autorités de l'objet UserDetails (qui contient déjà le bon rôle)
                Collection<? extends GrantedAuthority> authorities = userDetails.getAuthorities();
                
                // Logger le type d'utilisateur pour debug
                String userType = userDetails.getClass().getSimpleName();
                if ("Admin".equals(userType)) {
                    log.info("👑 Admin authentifié: {}", email);
                } else if ("Vendor".equals(userType)) {
                    log.info("🏪 Vendeur authentifié: {}", email);
                } else if ("Vendor".equals(userType)) {
                    log.info("🏪 Vendeur authentifié: {}", email);
                } else {
                    log.info("👤 Utilisateur authentifié: {}", email);
                }

                // ✅ 5. Valider le token avec les détails utilisateur
                if (jwtUtil.validateToken(token, userDetails)) {
                    
                    // ✅ 6. Créer le token d'authentification avec les autorités de UserDetails
                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(userDetails, null, authorities);
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    
                    // ✅ 7. Définir le contexte de sécurité
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    log.debug("✅ Authentification réussie: {} avec autorités: {} (principal type: {})", 
                            email, authorities, userDetails.getClass().getSimpleName());
                }
            }
        } catch (Exception e) {
            log.error("❌ Erreur d'authentification: {}", e.getMessage());
            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }
}