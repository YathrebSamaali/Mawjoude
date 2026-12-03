package com.reco.productrecommendation.modules.vendor.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import java.util.List;
import com.reco.productrecommendation.modules.product.dto.ProductDetailDTO;
import com.reco.productrecommendation.modules.product.dto.ProductRequestDTO;
import com.reco.productrecommendation.modules.product.dto.ProductResponseDTO;
import com.reco.productrecommendation.modules.product.dto.ProductImageDTO;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.mapper.ProductMapper;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.product.service.ProductService;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.transaction.annotation.Transactional;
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

@RestController
@RequestMapping("/api/vendors/products")
@Tag(name = "Vendor Products", description = "Gestion des produits par vendeur")
public class VendorProductController {

    private final ProductService productService;
    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    public VendorProductController(ProductService productService, ProductRepository productRepository, ProductMapper productMapper) {
        this.productService = productService;
        this.productRepository = productRepository;
        this.productMapper = productMapper;
    }

    // ========== ENDPOINTS VENDEUR (PROPRE COMPTE) ==========

    @GetMapping("/my-products")
    @Operation(summary = "Récupérer ses propres produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> getMyProducts(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<ProductResponseDTO> products = productService.getProductsByVendorId(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Produits du vendeur récupérés"));
    }

    @GetMapping("/my-products/{id}")
    @Operation(summary = "Récupérer un de ses produits par ID")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ProductDetailDTO>> getMyProductById(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        ProductDetailDTO product = productService.getProductById(id);
        
        // Vérifier que le produit appartient au vendeur
        if (product.vendorId() != null && !product.vendorId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        return ResponseEntity.ok(ApiResponse.success(product, "Produit récupéré"));
    }

    @PostMapping("/my-products")
    @Operation(summary = "Créer un nouveau produit")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ProductResponseDTO>> createMyProduct(
            @AuthenticationPrincipal Vendor currentVendor,
            @Valid @RequestBody ProductRequestDTO productRequestDTO) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Associer le produit au vendeur actuel
        ProductResponseDTO product = productService.createProductForVendor(productRequestDTO, currentVendor.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(product, "Produit créé avec succès"));
    }

    @PutMapping("/my-products/{id}")
    @Operation(summary = "Mettre à jour un de ses produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ProductResponseDTO>> updateMyProduct(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id,
            @Valid @RequestBody ProductRequestDTO productRequestDTO) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Vérifier que le produit appartient au vendeur
        Product existingProduct = productService.getProductEntityById(id);
        if (existingProduct.getVendor() != null && !existingProduct.getVendor().getId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        ProductResponseDTO product = productService.updateProduct(id, productRequestDTO);
        return ResponseEntity.ok(ApiResponse.success(product, "Produit mis à jour"));
    }

    @DeleteMapping("/my-products/{id}")
    @Operation(summary = "Supprimer un de ses produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<String>> deleteMyProduct(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Vérifier que le produit appartient au vendeur
        Product existingProduct = productService.getProductEntityById(id);
        if (existingProduct.getVendor() != null && !existingProduct.getVendor().getId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        productService.deleteProduct(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Produit supprimé"));
    }

    @PatchMapping("/my-products/{id}/stock/decrease")
    @Operation(summary = "Diminuer le stock d'un de ses produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<String>> decreaseMyProductStock(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id,
            @RequestParam int quantity) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Vérifier que le produit appartient au vendeur
        Product existingProduct = productService.getProductEntityById(id);
        if (existingProduct.getVendor() != null && !existingProduct.getVendor().getId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        productService.decreaseStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success(null, "Stock diminué"));
    }

    @PatchMapping("/my-products/{id}/stock/increase")
    @Operation(summary = "Augmenter le stock d'un de ses produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<String>> increaseMyProductStock(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id,
            @RequestParam int quantity) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Vérifier que le produit appartient au vendeur
        Product existingProduct = productService.getProductEntityById(id);
        if (existingProduct.getVendor() != null && !existingProduct.getVendor().getId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        productService.increaseStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success(null, "Stock augmenté"));
    }

    @PatchMapping("/my-products/{id}/stock/thresholds")
    @Operation(summary = "Mettre à jour les seuils de stock (min/max) d'un de ses produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ProductResponseDTO>> updateMyProductStockThresholds(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id,
            @RequestParam Integer minStock,
            @RequestParam Integer maxStock) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Vérifier que le produit appartient au vendeur
        Product existingProduct = productService.getProductEntityById(id);
        if (existingProduct.getVendor() != null && !existingProduct.getVendor().getId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        // Validation des seuils
        if (minStock != null && maxStock != null && minStock >= maxStock) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Le stock minimum doit être inférieur au stock maximum", HttpStatus.BAD_REQUEST.value()));
        }
        
        ProductResponseDTO product = productService.updateStockThresholds(id, minStock, maxStock);
        return ResponseEntity.ok(ApiResponse.success(product, "Seuils de stock mis à jour"));
    }

    @PatchMapping("/my-products/{id}/toggle-active")
    @Operation(summary = "Activer/Désactiver un de ses produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ProductResponseDTO>> toggleMyProductActive(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long id) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Vérifier que le produit appartient au vendeur
        Product existingProduct = productService.getProductEntityById(id);
        if (existingProduct.getVendor() != null && !existingProduct.getVendor().getId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        ProductResponseDTO product = productService.toggleProductActive(id);
        return ResponseEntity.ok(ApiResponse.success(product, "Statut du produit mis à jour"));
    }

    @GetMapping("/my-products/low-stock")
    @Operation(summary = "Récupérer les produits en stock faible du vendeur")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<List<ProductResponseDTO>>> getMyLowStockProducts(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "5") int threshold,
            @RequestParam(defaultValue = "10") int limit) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        Pageable pageable = PageRequest.of(0, limit);
        List<com.reco.productrecommendation.modules.product.entity.Product> products = productRepository.findLowStockProductsByVendorId(currentVendor.getId(), threshold, pageable);
        List<ProductResponseDTO> productDTOs = products.stream()
                .map(productMapper::toResponseDTO)
                .toList();
        return ResponseEntity.ok(ApiResponse.success(productDTOs, "Produits en stock faible récupérés"));
    }

    @GetMapping("/my-products/best-selling")
    @Operation(summary = "Récupérer les produits les plus vendus du vendeur")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<List<com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO>>> getMyBestSellingProducts(
            @AuthenticationPrincipal Vendor currentVendor,
            @RequestParam(defaultValue = "5") int limit) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        Pageable pageable = PageRequest.of(0, limit);
        List<com.reco.productrecommendation.modules.analytics.dto.BestSellingProductDTO> products = productRepository.findBestSellingProductsByVendorId(currentVendor.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Produits les plus vendus récupérés"));
    }

    // ========== ENDPOINTS ADMIN ==========

    @GetMapping("/vendor/{vendorId}")
    @Operation(summary = "Récupérer les produits d'un vendeur spécifique (Admin)")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Page<ProductResponseDTO>>> getProductsByVendor(
            @PathVariable Long vendorId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<ProductResponseDTO> products = productService.getProductsByVendorId(vendorId, pageable);
        return ResponseEntity.ok(ApiResponse.success(products, "Produits du vendeur récupérés"));
    }

    // ========== IMAGE MANAGEMENT ENDPOINTS FOR VENDORS ==========

    @GetMapping("/my-products/{productId}/images")
    @Operation(summary = "Récupérer toutes les images d'un de ses produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<List<ProductImageDTO>>> getMyProductImages(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long productId) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Vérifier que le produit appartient au vendeur
        Product existingProduct = productService.getProductEntityById(productId);
        if (existingProduct.getVendor() != null && !existingProduct.getVendor().getId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        List<ProductImageDTO> images = productService.getProductImages(productId);
        return ResponseEntity.ok(ApiResponse.success(images, "Images récupérées"));
    }

    @PostMapping("/my-products/{productId}/images")
    @Operation(summary = "Ajouter une image à un de ses produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ProductImageDTO>> addImageToMyProduct(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long productId,
            @RequestParam String imageUrl,
            @RequestParam(defaultValue = "false") boolean isPrimary) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Vérifier que le produit appartient au vendeur
        Product existingProduct = productService.getProductEntityById(productId);
        if (existingProduct.getVendor() != null && !existingProduct.getVendor().getId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        ProductImageDTO image = productService.addProductImage(productId, imageUrl, isPrimary);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(image, "Image ajoutée avec succès"));
    }

    @PutMapping("/my-products/{productId}/images/{imageId}")
    @Operation(summary = "Mettre à jour une image d'un de ses produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<ProductImageDTO>> updateMyProductImage(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long productId,
            @PathVariable Long imageId,
            @RequestParam String imageUrl,
            @RequestParam(defaultValue = "false") boolean isPrimary) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Vérifier que le produit appartient au vendeur
        Product existingProduct = productService.getProductEntityById(productId);
        if (existingProduct.getVendor() != null && !existingProduct.getVendor().getId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        ProductImageDTO image = productService.updateProductImage(imageId, imageUrl, isPrimary);
        return ResponseEntity.ok(ApiResponse.success(image, "Image mise à jour"));
    }

    @DeleteMapping("/my-products/{productId}/images/{imageId}")
    @Operation(summary = "Supprimer une image d'un de ses produits")
    @PreAuthorize("hasAuthority('ROLE_VENDOR')")
    public ResponseEntity<ApiResponse<String>> deleteMyProductImage(
            @AuthenticationPrincipal Vendor currentVendor,
            @PathVariable Long productId,
            @PathVariable Long imageId) {
        
        if (currentVendor == null || currentVendor.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification vendeur requise");
        }
        
        // Vérifier que le produit appartient au vendeur
        Product existingProduct = productService.getProductEntityById(productId);
        if (existingProduct.getVendor() != null && !existingProduct.getVendor().getId().equals(currentVendor.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Ce produit ne vous appartient pas", HttpStatus.FORBIDDEN.value()));
        }
        
        productService.deleteProductImage(imageId);
        return ResponseEntity.ok(ApiResponse.success(null, "Image supprimée"));
    }
}
