package com.reco.productrecommendation.security.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Base64;
import java.util.Date;

@Component
public class JwtUtil {

    @Value("${jwt.secret:404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970}")
    private String secret;

    @Value("${jwt.expiration-ms:86400000}")
    private long expirationMs;

    @Value("${spring.application.name:product-recommendation-system}")
    private String issuer;

    @Value("${spring.application.name:product-recommendation-system}")
    private String audience;

    private Key signingKey;

    @PostConstruct
    public void init() {
        try {
            byte[] keyBytes;
            
            try {
                keyBytes = Base64.getDecoder().decode(secret);
            } catch (IllegalArgumentException e) {
                keyBytes = secret.getBytes(StandardCharsets.UTF_8);
            }
            
            if (keyBytes.length < 32) {
                byte[] padded = new byte[32];
                System.arraycopy(keyBytes, 0, padded, 0, Math.min(keyBytes.length, 32));
                keyBytes = padded;
            }
            
            signingKey = Keys.hmacShaKeyFor(keyBytes);
            
        } catch (Exception e) {
            signingKey = Keys.secretKeyFor(SignatureAlgorithm.HS256);
        }
    }

    // ✅ Token USER
    public String generateToken(String username) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .setSubject(username)
                .setIssuer(issuer)
                .setAudience(audience)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .claim("token_type", "access")
                .claim("user_type", "regular_user")
                .claim("role", "ROLE_USER")
                .signWith(signingKey, SignatureAlgorithm.HS256)
                .compact();
    }

    // ✅ Token ADMIN (avec ROLE_ADMIN)
    public String generateAdminToken(String email) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .setSubject(email)
                .setIssuer(issuer)
                .setAudience(audience)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .claim("token_type", "admin")
                .claim("user_type", "admin")
                .claim("admin", true)
                .claim("role", "ROLE_ADMIN")
                .signWith(signingKey, SignatureAlgorithm.HS256)
                .compact();
    }

    // ✅ Token VENDOR (avec ROLE_VENDOR)
    public String generateVendorToken(String email) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .setSubject(email)
                .setIssuer(issuer)
                .setAudience(audience)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .claim("token_type", "vendor")
                .claim("user_type", "vendor")
                .claim("vendor", true)
                .claim("role", "ROLE_VENDOR")
                .signWith(signingKey, SignatureAlgorithm.HS256)
                .compact();
    }

    public String generateVendorRefreshToken(String email) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs * 7);

        return Jwts.builder()
                .setSubject(email)
                .setIssuer(issuer)
                .setAudience(audience)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .claim("token_type", "vendor_refresh")
                .claim("user_type", "vendor")
                .claim("vendor", true)
                .claim("role", "ROLE_VENDOR")
                .signWith(signingKey, SignatureAlgorithm.HS256)
                .compact();
    }

    public String extractRole(String token) {
        try {
            Claims claims = getClaims(token);
            // Essayer de récupérer le rôle depuis le claim "role"
            Object role = claims.get("role");
            if (role != null) {
                return role.toString();
            }
            // Alternative: récupérer depuis "authorities"
            Object authorities = claims.get("authorities");
            if (authorities != null && authorities.toString().contains("ROLE_ADMIN")) {
                return "ROLE_ADMIN";
            }
            return "ROLE_USER";
        } catch (Exception e) {
            return "ROLE_USER";
        }
    }
    public String extractUserType(String token) {
        try {
            Claims claims = getClaims(token);
            Object userType = claims.get("user_type");
            return userType != null ? userType.toString() : "regular_user";
        } catch (Exception e) {
            return "regular_user";
        }
    }

    public boolean isAdminToken(String token) {
        try {
            Claims claims = getClaims(token);
            Boolean isAdmin = claims.get("admin", Boolean.class);
            String userType = claims.get("user_type", String.class);
            return Boolean.TRUE.equals(isAdmin) || "admin".equals(userType);
        } catch (Exception e) {
            return false;
        }
    }

    public boolean isVendorToken(String token) {
        try {
            Claims claims = getClaims(token);
            Boolean isVendor = claims.get("vendor", Boolean.class);
            String userType = claims.get("user_type", String.class);
            return Boolean.TRUE.equals(isVendor) || "vendor".equals(userType);
        } catch (Exception e) {
            return false;
        }
    }

    public Date extractExpiration(String token) {
        try {
            return getClaims(token).getExpiration();
        } catch (Exception e) {
            return new Date();
        }
    }

    public String extractUsername(String token) {
        return getClaims(token).getSubject();
    }

    public boolean validateToken(String token, UserDetails userDetails) {
        try {
            String username = extractUsername(token);
            return username.equals(userDetails.getUsername()) && !isTokenExpired(token);
        } catch (Exception e) {
            return false;
        }
    }

    public boolean isTokenExpired(String token) {
        try {
            return getClaims(token).getExpiration().before(new Date());
        } catch (Exception e) {
            return true;
        }
    }

    public long getExpirationMs() {
        return expirationMs;
    }

    private Claims getClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(signingKey)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public boolean isTokenValid(String token) {
        try {
            getClaims(token);
            return true;
        } catch (ExpiredJwtException | MalformedJwtException | UnsupportedJwtException | IllegalArgumentException ex) {
            return false;
        }
    }
}