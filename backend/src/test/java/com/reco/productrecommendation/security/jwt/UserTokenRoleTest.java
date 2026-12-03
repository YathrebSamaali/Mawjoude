package com.reco.productrecommendation.security.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.util.ReflectionTestUtils;

import java.security.Key;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@DisplayName("User JWT role tests")
class UserTokenRoleTest {

    @Autowired
    private JwtUtil jwtUtil;

    @Test
    @DisplayName("✅ Token utilisateur contient ROLE_USER dans les claims")
    void testUserTokenContainsRoleUser() {
        String token = jwtUtil.generateToken("user@example.com");

        assertTrue(jwtUtil.isTokenValid(token));
        assertEquals("ROLE_USER", jwtUtil.extractRole(token));

        Key signingKey = (Key) ReflectionTestUtils.getField(jwtUtil, "signingKey");
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(signingKey)
                .build()
                .parseClaimsJws(token)
                .getBody();

        assertEquals("ROLE_USER", claims.get("role"));
    }
}
