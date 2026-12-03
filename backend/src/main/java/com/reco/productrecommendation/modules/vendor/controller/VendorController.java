package com.reco.productrecommendation.modules.vendor.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.order.dto.OrderResponseDTO;
import com.reco.productrecommendation.modules.order.entity.Order;
import com.reco.productrecommendation.modules.order.mapper.OrderMapper;
import com.reco.productrecommendation.modules.order.repository.OrderRepository;
import com.reco.productrecommendation.modules.order.service.OrderService;
import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import com.reco.productrecommendation.modules.product.service.ProductService;
import com.reco.productrecommendation.modules.vendor.dto.VendorRequestDTO;
import com.reco.productrecommendation.modules.vendor.dto.VendorResponseDTO;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.mapper.VendorMapper;
import com.reco.productrecommendation.modules.vendor.service.VendorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/vendors")
@Tag(name = "Vendors", description = "Gestion des vendeurs")
public class VendorController {

    private final VendorService vendorService;
    private final VendorMapper vendorMapper;
    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;
    private final ProductService productService;

    public VendorController(VendorService vendorService, VendorMapper vendorMapper, OrderService orderService,
                           OrderRepository orderRepository, OrderMapper orderMapper, ProductService productService) {
        this.vendorService = vendorService;
        this.vendorMapper = vendorMapper;
        this.orderService = orderService;
        this.orderRepository = orderRepository;
        this.orderMapper = orderMapper;
        this.productService = productService;
    }

    // ========== ENDPOINTS PUBLIQUES ==========

    @GetMapping
    @Operation(summary = "Lister tous les vendeurs actifs", description = "Retourne la liste des vendeurs actifs avec pagination")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeurs actifs récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides")
    })
    public ResponseEntity<ApiResponse<List<VendorResponseDTO>>> getActiveVendors(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Direction du tri (asc/desc)") @RequestParam(defaultValue = "desc") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<Vendor> vendors = vendorService.getActiveVendors(pageable);
        List<VendorResponseDTO> vendorDTOs = vendors.stream()
                .map(vendorMapper::toResponseDTO)
                .toList();
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTOs, "Vendeurs actifs récupérés"));
    }

    @GetMapping("/verified")
    @Operation(summary = "Lister les vendeurs vérifiés", description = "Retourne la liste des vendeurs vérifiés et approuvés")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeurs vérifiés récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides")
    })
    public ResponseEntity<ApiResponse<List<VendorResponseDTO>>> getVerifiedVendors(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("verificationDate").descending());
        Page<Vendor> vendors = vendorService.getVerifiedVendors(pageable);
        List<VendorResponseDTO> vendorDTOs = vendors.stream()
                .map(vendorMapper::toResponseDTO)
                .toList();
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTOs, "Vendeurs vérifiés récupérés"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un vendeur par ID", description = "Retourne les détails complets d'un vendeur spécifique")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> getVendorById(@Parameter(description = "ID du vendeur", required = true) @PathVariable Long id) {
        Vendor vendor = vendorService.getVendorById(id);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Vendeur récupéré"));
    }

    @GetMapping("/{id}/products")
    @Operation(summary = "Récupérer les produits d'un vendeur spécifique", description = "Retourne uniquement les produits associés au vendeur demandé")
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> getProductsByVendorId(
            @Parameter(description = "ID du vendeur", required = true) @PathVariable Long id,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<ProductResponseDTO> products = productService.getProductsByVendorId(id, pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Produits du vendeur récupérés"));
    }

    // ========== ENDPOINTS ADMIN ==========

    @GetMapping("/admin/all")
    @Operation(summary = "Lister tous les vendeurs (Admin)", description = "Retourne tous les vendeurs sans filtre (Admin only)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Tous les vendeurs récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<List<VendorResponseDTO>>> getAllVendors(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Vendor> vendors = vendorService.getAllVendors(pageable);
        List<VendorResponseDTO> vendorDTOs = vendors.stream()
                .map(vendorMapper::toResponseDTO)
                .toList();
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTOs, "Tous les vendeurs récupérés"));
    }

    @PostMapping
    @Operation(summary = "Créer un nouveau vendeur (Admin)", description = "Crée un nouveau compte vendeur (Admin only)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Vendeur créé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> createVendor(
            @Parameter(description = "Détails du vendeur", required = true) @Valid @RequestBody VendorRequestDTO vendorRequest) {
        
        Vendor vendor = vendorMapper.toEntity(vendorRequest);
        Vendor createdVendor = vendorService.createVendor(vendor);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(createdVendor);
        
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(vendorDTO, "Vendeur créé avec succès"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier un vendeur (Admin)", description = "Met à jour les informations d'un vendeur (Admin only)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> updateVendor(
            @Parameter(description = "ID du vendeur", required = true) @PathVariable Long id,
            @Parameter(description = "Détails du vendeur mis à jour", required = true) @Valid @RequestBody VendorRequestDTO vendorRequest) {
        
        Vendor vendor = vendorMapper.toEntity(vendorRequest);
        Vendor updatedVendor = vendorService.updateVendor(id, vendor);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(updatedVendor);
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Vendeur mis à jour"));
    }

    @PatchMapping("/{id}/verify")
    @Operation(summary = "Approuver un vendeur (Admin)", description = "Approuve et vérifie un vendeur en attente (Admin only)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur approuvé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> verifyVendor(@Parameter(description = "ID du vendeur", required = true) @PathVariable Long id) {
        Vendor vendor = vendorService.approveVendor(id);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Vendeur approuvé"));
    }

    @PatchMapping("/{id}/activate")
    @Operation(summary = "Activer un vendeur (Admin)", description = "Active un compte vendeur désactivé (Admin only)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur activé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> activateVendor(@Parameter(description = "ID du vendeur", required = true) @PathVariable Long id) {
        Vendor vendor = vendorService.activateVendor(id);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Vendeur activé"));
    }

    @PatchMapping("/{id}/deactivate")
    @Operation(summary = "Désactiver un vendeur (Admin)", description = "Désactive temporairement un compte vendeur (Admin only)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur désactivé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> deactivateVendor(@Parameter(description = "ID du vendeur", required = true) @PathVariable Long id) {
        Vendor vendor = vendorService.deactivateVendor(id);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Vendeur désactivé"));
    }

    @PatchMapping("/{id}/commission")
    @Operation(summary = "Modifier le taux de commission (Admin)", description = "Met à jour le taux de commission d'un vendeur (Admin only)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Taux de commission mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Taux de commission invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> updateCommissionRate(
            @Parameter(description = "ID du vendeur", required = true) @PathVariable Long id,
            @Parameter(description = "Nouveau taux de commission (ex: 0.10 pour 10%)", required = true) @RequestParam BigDecimal commissionRate) {
        Vendor vendor = vendorService.updateCommissionRate(id, commissionRate);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Taux de commission mis à jour"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un vendeur (Admin)", description = "Supprime définitivement un compte vendeur (Admin only)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @io.swagger.v3.oas.annotations.responses.ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur supprimé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<Void>> deleteVendor(@Parameter(description = "ID du vendeur", required = true) @PathVariable Long id) {
        vendorService.deleteVendor(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Vendeur supprimé"));
    }

    // ========== ENDPOINTS VENDEUR (PROPRE COMPTE) ==========

    @GetMapping("/me")
    @Operation(summary = "Récupérer son propre profil vendeur", description = "Retourne le profil du vendeur connecté")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Profil vendeur récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> getCurrentVendor(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor) {
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(currentVendor);
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Profil vendeur récupéré"));
    }

    @PutMapping("/me")
    @Operation(summary = "Modifier son propre profil vendeur", description = "Met à jour le profil du vendeur connecté")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Profil vendeur mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Données invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> updateCurrentVendor(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "Détails du vendeur mis à jour", required = true) @Valid @RequestBody VendorRequestDTO vendorRequest) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        Vendor vendor = vendorMapper.toEntity(vendorRequest);
        Vendor updatedVendor = vendorService.updateVendor(currentVendor.getId(), vendor);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(updatedVendor);
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Profil vendeur mis à jour"));
    }

    @PutMapping("/me/password")
    @Operation(summary = "Changer son mot de passe", description = "Permet au vendeur de changer son mot de passe")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Mot de passe modifié avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Mot de passe actuel incorrect ou nouveau mot de passe invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs")
    })
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "Données de changement de mot de passe (currentPassword, newPassword)", required = true) @RequestBody Map<String, String> passwordData) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        String currentPassword = passwordData.get("currentPassword");
        String newPassword = passwordData.get("newPassword");
        
        if (currentPassword == null || newPassword == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Les mots de passe sont requis");
        }
        
        vendorService.changePassword(currentVendor.getId(), currentPassword, newPassword);
        
        return ResponseEntity.ok(ApiResponse.success(null, "Mot de passe modifié avec succès"));
    }

    @PostMapping("/me/logo")
    @Operation(summary = "Uploader un logo", description = "Permet au vendeur d'uploader son logo")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Logo mis à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Fichier invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> uploadLogo(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "Fichier image", required = true) @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Validate file
        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Le fichier est vide", HttpStatus.BAD_REQUEST.value()));
        }
        
        String contentType = file.getContentType();
        if (contentType == null || (!contentType.startsWith("image/"))) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Le fichier doit être une image", HttpStatus.BAD_REQUEST.value()));
        }
        
        if (file.getSize() > 5 * 1024 * 1024) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("La taille du fichier ne doit pas dépasser 5MB", HttpStatus.BAD_REQUEST.value()));
        }
        
        try {
            String logoUrl = "https://ui-avatars.com/api/?name=" + 
                java.net.URLEncoder.encode(currentVendor.getBusinessName(), "UTF-8") + 
                "&background=4A90D9&color=fff&size=128";
            
            Vendor updated = vendorService.updateLogo(currentVendor.getId(), logoUrl);
            VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(updated);
            return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Logo mis à jour"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(ApiResponse.error("Erreur lors de l'upload du logo", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }

    @PostMapping("/me/profile-image")
    @Operation(summary = "Uploader une photo de profil", description = "Permet au vendeur d'uploader sa photo de profil")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Photo de profil mise à jour avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Fichier invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> uploadProfileImage(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "Fichier image", required = true) @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Validate file
        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Le fichier est vide", HttpStatus.BAD_REQUEST.value()));
        }
        
        String contentType = file.getContentType();
        if (contentType == null || (!contentType.startsWith("image/"))) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Le fichier doit être une image", HttpStatus.BAD_REQUEST.value()));
        }
        
        if (file.getSize() > 5 * 1024 * 1024) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("La taille du fichier ne doit pas dépasser 5MB", HttpStatus.BAD_REQUEST.value()));
        }
        
        try {
            String profileImageUrl = "https://ui-avatars.com/api/?name=" + 
                java.net.URLEncoder.encode(currentVendor.getBusinessName(), "UTF-8") + 
                "&background=4A90D9&color=fff&size=128";
            
            Vendor updated = vendorService.updateProfileImage(currentVendor.getId(), profileImageUrl);
            VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(updated);
            return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Photo de profil mise à jour"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(ApiResponse.error("Erreur lors de l'upload de la photo", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }

    @GetMapping("/customers/my-customers")
    @Operation(summary = "Récupérer les clients du vendeur", description = "Liste tous les clients qui ont commandé des produits du vendeur")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Clients du vendeur récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux vendeurs")
    })
    public ResponseEntity<ApiResponse<Page<com.reco.productrecommendation.modules.vendor.dto.VendorCustomerDTO>>> getVendorCustomers(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "totalOrders") String sortBy,
            @Parameter(description = "Direction du tri (asc/desc)") @RequestParam(defaultValue = "desc") String sortDir) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<com.reco.productrecommendation.modules.vendor.dto.VendorCustomerDTO> customers = orderRepository.findVendorCustomers(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(customers, "Clients du vendeur récupérés"));
    }

    @GetMapping("/customers/my-customers/{customerId}")
    @Operation(summary = "Récupérer les détails d'un client spécifique du vendeur", description = "Retourne les détails d'un client qui a commandé des produits du vendeur")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Détails du client récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé ou client n'a pas commandé vos produits"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Client non trouvé")
    })
    public ResponseEntity<ApiResponse<com.reco.productrecommendation.modules.vendor.dto.VendorCustomerDTO>> getVendorCustomerDetails(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID du client", required = true) @PathVariable Long customerId) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Verify that this customer has ordered from this vendor
        boolean hasOrderedFromVendor = orderRepository.existsByVendorAndCustomer(currentVendor.getId(), customerId);
        if (!hasOrderedFromVendor) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce client n'a pas commandé de vos produits");
        }
        
        com.reco.productrecommendation.modules.vendor.dto.VendorCustomerDTO customer = orderRepository.findVendorCustomerById(currentVendor.getId(), customerId);
        if (customer == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Client non trouvé");
        }
        
        return ResponseEntity.ok(ApiResponse.success(customer, "Détails du client récupérés"));
    }

    @GetMapping("/customers/my-customers/{customerId}/orders")
    @Operation(summary = "Récupérer les commandes d'un client spécifique pour ce vendeur", description = "Liste toutes les commandes d'un client contenant des produits du vendeur")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Commandes du client récupérées avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès non autorisé ou client n'a pas commandé vos produits")
    })
    public ResponseEntity<ApiResponse<Page<OrderResponseDTO>>> getVendorCustomerOrders(
            @Parameter(description = "Vendeur authentifié", hidden = true) @AuthenticationPrincipal Vendor currentVendor,
            @Parameter(description = "ID du client", required = true) @PathVariable Long customerId,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Direction du tri (asc/desc)") @RequestParam(defaultValue = "desc") String sortDir) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Verify that this customer has ordered from this vendor
        boolean hasOrderedFromVendor = orderRepository.existsByVendorAndCustomer(currentVendor.getId(), customerId);
        if (!hasOrderedFromVendor) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce client n'a pas commandé de vos produits");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<Order> orders = orderRepository.findOrdersByVendorAndCustomer(currentVendor.getId(), customerId, pageable);
        Page<OrderResponseDTO> orderDTOs = orders.map(orderMapper::toResponseDTO);
        return ResponseEntity.ok(ApiResponse.success(orderDTOs, "Commandes du client récupérées"));
    }
}
