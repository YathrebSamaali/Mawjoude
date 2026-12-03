package com.reco.productrecommendation.modules.vendor.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.common.enums.VendorStatus;
import com.reco.productrecommendation.modules.auth.dto.LoginRequestDTO;
import com.reco.productrecommendation.modules.auth.dto.LoginResponseDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorRequestDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorResponseDTO;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.mapper.VendorMapper;
import com.reco.productrecommendation.modules.vendor.service.VendorService;
import com.reco.productrecommendation.security.jwt.JwtUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/vendor/auth")
@Tag(name = "Vendor Authentication", description = "Authentification des vendeurs")
public class VendorAuthController {

    private final VendorService vendorService;
    private final VendorMapper vendorMapper;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public VendorAuthController(
            VendorService vendorService,
            VendorMapper vendorMapper,
            AuthenticationManager authenticationManager,
            JwtUtil jwtUtil) {
        this.vendorService = vendorService;
        this.vendorMapper = vendorMapper;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    @Operation(summary = "Enregistrer un nouveau vendeur")
    public ResponseEntity<ApiResponse<VendorResponseDTO>> registerVendor(
            @Valid @RequestBody VendorRequestDTO vendorRequest) {
        
        Vendor vendor = vendorMapper.toEntity(vendorRequest);
        Vendor createdVendor = vendorService.createVendor(vendor);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(createdVendor);
        
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(vendorDTO, "Vendeur enregistré avec succès"));
    }

    @PostMapping("/login")
    @Operation(summary = "Connexion vendeur", description = "Authentifie un vendeur et génère les tokens JWT dans le corps de la réponse")
    public ResponseEntity<ApiResponse<com.reco.productrecommendation.modules.auth.dto.AuthResponseDTO>> loginVendor(
            @Valid @RequestBody LoginRequestDTO loginRequest) {
        
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    loginRequest.email(),
                    loginRequest.password()
                )
            );
        } catch (AuthenticationException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Email ou mot de passe incorrect", HttpStatus.UNAUTHORIZED.value()));
        }

        Vendor vendor = vendorService.getVendorByEmail(loginRequest.email());
        
        // Check vendor status before allowing login
        if (vendor.getStatus() == null || vendor.getStatus() != VendorStatus.APPROVED) {
            String message;
            if (vendor.getStatus() == null) {
                message = "Votre compte n'est pas configuré correctement. Veuillez contacter l'administrateur.";
            } else {
                switch (vendor.getStatus()) {
                    case PENDING:
                        message = "Votre demande d'inscription a été envoyée. Votre compte doit être validé par l'administrateur avant de pouvoir accéder à votre espace Vendor.";
                        break;
                    case REJECTED:
                        message = "Votre demande d'inscription Vendor a été refusée. " + 
                                  (vendor.getRejectionReason() != null ? "Raison: " + vendor.getRejectionReason() : "");
                        break;
                    case SUSPENDED:
                        message = "Votre compte Vendor a été suspendu. " + 
                                  (vendor.getRejectionReason() != null ? "Raison: " + vendor.getRejectionReason() : "");
                        break;
                    default:
                        message = "Votre compte n'est pas autorisé à accéder à l'espace Vendor.";
                }
            }
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(message, HttpStatus.FORBIDDEN.value()));
        }
        
        vendorService.updateLastLogin(vendor.getId());

        String token = jwtUtil.generateVendorToken(authentication.getName());
        String refreshToken = jwtUtil.generateVendorRefreshToken(authentication.getName());
        
        // Create auth response with vendor info
        com.reco.productrecommendation.modules.auth.dto.AuthResponseDTO authResponse = 
            new com.reco.productrecommendation.modules.auth.dto.AuthResponseDTO(
                token,
                "Bearer",
                jwtUtil.getExpirationMs(),
                null, // user would be vendor info
                refreshToken
            );
        
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);

        return ResponseEntity.ok(ApiResponse.success(authResponse, "Connexion réussie"));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rafraîchir le token vendeur")
    public ResponseEntity<ApiResponse<com.reco.productrecommendation.modules.auth.dto.AuthResponseDTO>> refreshToken(
            @RequestBody com.reco.productrecommendation.modules.auth.dto.RefreshTokenDTO refreshRequest) {
        if (refreshRequest == null || refreshRequest.refreshToken() == null
                || !jwtUtil.isTokenValid(refreshRequest.refreshToken())
                || !"vendor".equals(jwtUtil.extractUserType(refreshRequest.refreshToken()))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Refresh token vendeur invalide ou expiré", HttpStatus.UNAUTHORIZED.value()));
        }

        String email = jwtUtil.extractUsername(refreshRequest.refreshToken());
        Vendor vendor = vendorService.getVendorByEmail(email);
        if (vendor.getStatus() != VendorStatus.APPROVED) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Votre compte vendeur n'est pas autorisé", HttpStatus.FORBIDDEN.value()));
        }

        String token = jwtUtil.generateVendorToken(email);
        String nextRefreshToken = jwtUtil.generateVendorRefreshToken(email);
        com.reco.productrecommendation.modules.auth.dto.AuthResponseDTO authResponse =
                new com.reco.productrecommendation.modules.auth.dto.AuthResponseDTO(
                        token, "Bearer", jwtUtil.getExpirationMs(), null, nextRefreshToken);
        return ResponseEntity.ok(ApiResponse.success(authResponse, "Token vendeur renouvelé"));
    }
}
