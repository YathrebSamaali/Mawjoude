package com.reco.productrecommendation.modules.admin.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.common.enums.VendorStatus;
import com.reco.productrecommendation.modules.vendor.dto.VendorResponseDTO;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import com.reco.productrecommendation.modules.vendor.mapper.VendorMapper;
import com.reco.productrecommendation.modules.vendor.service.VendorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/vendors")
@Tag(name = "Admin Vendor Management", description = "Gestion des vendeurs par l'administrateur")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminVendorController {

    private final VendorService vendorService;
    private final VendorMapper vendorMapper;

    public AdminVendorController(VendorService vendorService, VendorMapper vendorMapper) {
        this.vendorService = vendorService;
        this.vendorMapper = vendorMapper;
    }

    @GetMapping
    @Operation(summary = "Récupérer les vendeurs approuvés", description = "Liste tous les vendeurs avec le statut APPROVED")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeurs approuvés récupérés avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Paramètres de pagination invalides"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<VendorResponseDTO>>> getAllVendors(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Direction du tri (desc/asc)") @RequestParam(defaultValue = "desc") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Vendor> vendors = vendorService.getVendorsByStatus(VendorStatus.APPROVED, pageable);
        Page<VendorResponseDTO> vendorDTOs = vendors.map(vendorMapper::toResponseDTO);
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTOs, "Vendeurs approuvés récupérés avec succès"));
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Récupérer les vendeurs par statut", description = "Liste les vendeurs filtrés par leur statut")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeurs filtrés par statut récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Statut invalide"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<VendorResponseDTO>>> getVendorsByStatus(
            @Parameter(description = "Statut du vendeur", required = true) @PathVariable VendorStatus status,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Vendor> vendors = vendorService.getVendorsByStatus(status, pageable);
        Page<VendorResponseDTO> vendorDTOs = vendors.map(vendorMapper::toResponseDTO);
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTOs, "Vendeurs filtrés par statut"));
    }

    @GetMapping("/pending")
    @Operation(summary = "Récupérer les vendeurs en attente", description = "Liste les vendeurs avec le statut PENDING")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeurs en attente récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<Page<VendorResponseDTO>>> getPendingVendors(
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Vendor> vendors = vendorService.getVendorsByStatus(VendorStatus.PENDING, pageable);
        Page<VendorResponseDTO> vendorDTOs = vendors.map(vendorMapper::toResponseDTO);
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTOs, "Vendeurs en attente récupérés"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un vendeur par ID", description = "Retourne les détails complets d'un vendeur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur récupéré avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> getVendorById(@Parameter(description = "ID du vendeur", required = true) @PathVariable Long id) {
        Vendor vendor = vendorService.getVendorById(id);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Vendeur récupéré avec succès"));
    }

    @PostMapping("/{id}/approve")
    @Operation(summary = "Approuver un vendeur", description = "Change le statut d'un vendeur en APPROVED")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur approuvé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> approveVendor(@Parameter(description = "ID du vendeur", required = true) @PathVariable Long id) {
        Vendor vendor = vendorService.approveVendor(id);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Vendeur approuvé avec succès"));
    }

    @PostMapping("/{id}/reject")
    @Operation(summary = "Rejeter un vendeur", description = "Change le statut d'un vendeur en REJECTED avec une raison optionnelle")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur rejeté avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> rejectVendor(
            @Parameter(description = "ID du vendeur", required = true) @PathVariable Long id,
            @Parameter(description = "Raison du rejet (optionnel)") @RequestBody(required = false) RejectRequest rejectRequest) {
        
        String reason = rejectRequest != null ? rejectRequest.reason() : null;
        Vendor vendor = vendorService.rejectVendor(id, reason);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Vendeur rejeté avec succès"));
    }

    @PostMapping("/{id}/suspend")
    @Operation(summary = "Suspendre un vendeur", description = "Change le statut d'un vendeur en SUSPENDED avec une raison optionnelle")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur suspendu avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> suspendVendor(
            @Parameter(description = "ID du vendeur", required = true) @PathVariable Long id,
            @Parameter(description = "Raison de la suspension (optionnel)") @RequestBody(required = false) SuspendRequest suspendRequest) {
        
        String reason = suspendRequest != null ? suspendRequest.reason() : null;
        Vendor vendor = vendorService.suspendVendor(id, reason);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Vendeur suspendu avec succès"));
    }

    @PostMapping("/{id}/reactivate")
    @Operation(summary = "Réactiver un vendeur", description = "Change le statut d'un vendeur suspendu en APPROVED")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur réactivé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<VendorResponseDTO>> reactivateVendor(@Parameter(description = "ID du vendeur", required = true) @PathVariable Long id) {
        Vendor vendor = vendorService.reactivateVendor(id);
        VendorResponseDTO vendorDTO = vendorMapper.toResponseDTO(vendor);
        
        return ResponseEntity.ok(ApiResponse.success(vendorDTO, "Vendeur réactivé avec succès"));
    }

    @GetMapping("/stats/summary")
    @Operation(summary = "Statistiques globales des vendeurs", description = "Retourne les statistiques agrégées des vendeurs par statut")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Statistiques des vendeurs récupérées"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs")
    })
    public ResponseEntity<ApiResponse<VendorStatsSummary>> getVendorStats() {
        long totalVendors = vendorService.getAllVendors(Pageable.unpaged()).getTotalElements();
        long pendingVendors = vendorService.getVendorsByStatus(VendorStatus.PENDING, Pageable.unpaged()).getTotalElements();
        long approvedVendors = vendorService.getVendorsByStatus(VendorStatus.APPROVED, Pageable.unpaged()).getTotalElements();
        long rejectedVendors = vendorService.getVendorsByStatus(VendorStatus.REJECTED, Pageable.unpaged()).getTotalElements();
        long suspendedVendors = vendorService.getVendorsByStatus(VendorStatus.SUSPENDED, Pageable.unpaged()).getTotalElements();
        
        VendorStatsSummary stats = new VendorStatsSummary(
            totalVendors,
            pendingVendors,
            approvedVendors,
            rejectedVendors,
            suspendedVendors
        );
        
        return ResponseEntity.ok(ApiResponse.success(stats, "Statistiques des vendeurs"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un vendeur", description = "Supprime définitivement un vendeur")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Vendeur supprimé avec succès"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<Void>> deleteVendor(@Parameter(description = "ID du vendeur", required = true) @PathVariable Long id) {
        vendorService.deleteVendor(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Vendeur supprimé avec succès"));
    }

    @GetMapping("/{id}/products")
    @Operation(summary = "Récupérer les produits d'un vendeur", description = "Liste tous les produits d'un vendeur spécifique")
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Produits du vendeur récupérés"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Utilisateur non authentifié"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Accès réservé aux administrateurs"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Vendeur non trouvé")
    })
    public ResponseEntity<ApiResponse<Page<com.reco.productrecommendation.modules.product.dto.ProductResponseDTO>>> getVendorProducts(
            @Parameter(description = "ID du vendeur", required = true) @PathVariable Long id,
            @Parameter(description = "Numéro de page (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<com.reco.productrecommendation.modules.product.dto.ProductResponseDTO> products = 
            vendorService.getVendorProducts(id, pageable);
        
        return ResponseEntity.ok(ApiResponse.success(products, "Produits du vendeur récupérés"));
    }

    record RejectRequest(String reason) {}
    record SuspendRequest(String reason) {}
    record VendorStatsSummary(
        long totalVendors,
        long pendingVendors,
        long approvedVendors,
        long rejectedVendors,
        long suspendedVendors
    ) {}
}
