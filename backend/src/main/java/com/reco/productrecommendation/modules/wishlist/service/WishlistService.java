package com.reco.productrecommendation.modules.wishlist.service;

import com.reco.productrecommendation.exceptions.DuplicateResourceException;
import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.modules.wishlist.dto.VendorWishlistStatsDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistCategoryStatsDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistProductDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistProductStatsDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistStatsDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistUserSummaryDTO;
import com.reco.productrecommendation.modules.wishlist.dto.WishlistUserWishlistDTO;
import com.reco.productrecommendation.modules.wishlist.entity.Wishlist;
import com.reco.productrecommendation.modules.wishlist.mapper.WishlistMapper;
import com.reco.productrecommendation.modules.wishlist.repository.WishlistRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * WishlistService - Gestion de la liste de souhaits
 */
@Service
@Transactional
public class WishlistService {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private UserRepositoryPort userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private WishlistMapper wishlistMapper;

    /**
     * Ajoute un produit à la liste de souhaits
     */
    public WishlistDTO addToWishlist(Long userId, Long productId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        // Vérifier si le produit est déjà dans la wishlist
        if (wishlistRepository.existsByUserAndProduct(user, product)) {
            throw new DuplicateResourceException("liste de souhaits", "userId/productId", user.getId() + "/" + product.getId());
        }

        Wishlist wishlist = new Wishlist(user, product);
        Wishlist savedWishlist = wishlistRepository.save(wishlist);
        return wishlistMapper.toDTO(savedWishlist);
    }

    /**
     * Supprime un produit de la liste de souhaits
     */
    public void removeFromWishlist(Long userId, Long productId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        wishlistRepository.deleteByUserAndProduct(user, product);
    }

    /**
     * Récupère la liste de souhaits d'un utilisateur (uniquement produits disponibles)
     */
    public Page<WishlistDTO> getUserWishlist(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return wishlistRepository.findByUserAndProductIsAvailableTrue(user, pageable)
                .map(wishlistMapper::toDTO);
    }

    /**
     * Récupère la liste de souhaits complète d'un utilisateur (sans pagination, uniquement produits disponibles)
     */
    public List<WishlistDTO> getUserWishlistFull(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return wishlistRepository.findByUserAndProductIsAvailableTrue(user).stream()
                .map(wishlistMapper::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Récupère la liste de souhaits d'un utilisateur avec détails du produit (uniquement produits disponibles)
     */
    public Page<WishlistProductDTO> getUserWishlistWithProducts(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return wishlistRepository.findByUserAndProductIsAvailableTrue(user, pageable)
                .map(wishlistMapper::toProductDTO);
    }

    /**
     * Récupère la liste de souhaits complète d'un utilisateur avec détails du produit (sans pagination, uniquement produits disponibles)
     */
    public List<WishlistProductDTO> getUserWishlistFullWithProducts(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return wishlistRepository.findByUserAndProductIsAvailableTrue(user).stream()
                .map(wishlistMapper::toProductDTO)
                .collect(Collectors.toList());
    }

    /**
     * Récupère un élément de la wishlist
     */
    public WishlistDTO getWishlistItem(Long id) {
        Wishlist wishlist = wishlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Élément de wishlist non trouvé avec l'ID: " + id));
        return wishlistMapper.toDTO(wishlist);
    }

    /**
     * Vérifie si un produit est dans la wishlist d'un utilisateur
     */
    public boolean isProductInWishlist(Long userId, Long productId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé avec l'ID: " + productId));

        return wishlistRepository.existsByUserAndProduct(user, product);
    }

    /**
     * Récupère le nombre d'éléments dans la wishlist (uniquement produits disponibles)
     */
    public long getWishlistCount(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        return wishlistRepository.findByUserAndProductIsAvailableTrue(user).stream().count();
    }

    /**
     * Vide la wishlist d'un utilisateur
     */
    public void clearWishlist(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        wishlistRepository.deleteByUser(user);
    }

    /**
     * Supprime un élément de la wishlist
     */
    public void deleteWishlistItem(Long id) {
        Wishlist wishlist = wishlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Élément de wishlist non trouvé avec l'ID: " + id));
        wishlistRepository.delete(wishlist);
    }

    public WishlistStatsDTO getWishlistStats() {
        long totalWishlists = wishlistRepository.count();
        long totalUsersWithWishlists = wishlistRepository.countDistinctUsersWithWishlist();
        long totalProductsWishlisted = wishlistRepository.countDistinctProductsInWishlist();
        List<WishlistCategoryStatsDTO> topCategories = wishlistRepository.findTopCategories(Pageable.ofSize(5));

        long topCategoryTotal = topCategories.stream().mapToLong(WishlistCategoryStatsDTO::favoriteCount).sum();
        List<WishlistCategoryStatsDTO> enriched = topCategories.stream()
                .map(category -> new WishlistCategoryStatsDTO(
                        category.category(),
                        category.favoriteCount(),
                        totalWishlists > 0 ? (category.favoriteCount() * 100.0) / totalWishlists : 0.0
                ))
                .collect(Collectors.toList());

        return new WishlistStatsDTO(totalWishlists, totalUsersWithWishlists, totalProductsWishlisted, enriched);
    }

    public List<WishlistProductStatsDTO> getTopWishlistProducts(int limit) {
        List<WishlistProductStatsDTO> products = wishlistRepository.findTopProducts(PageRequest.of(0, limit));
        long totalWishlists = wishlistRepository.count();

        return products.stream()
                .map(product -> new WishlistProductStatsDTO(
                        product.productId(),
                        product.productName(),
                        product.category(),
                        product.userCount(),
                        product.thumbnailUrl(),
                        totalWishlists > 0 ? (product.userCount() * 100.0) / totalWishlists : 0.0,
                        0.0
                ))
                .collect(Collectors.toList());
    }

    public Page<WishlistUserSummaryDTO> getUsersWithWishlists(Pageable pageable) {
        return wishlistRepository.findUsersWithWishlistSummary(pageable);
    }

    public Page<WishlistUserWishlistDTO> getUserWishlistDetails(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));
        return wishlistRepository.findWishlistItemsForUser(user.getId(), pageable);
    }

    @Transactional(readOnly = true)
    public Page<WishlistDTO> getVendorWishlist(Long vendorId, Pageable pageable) {
        return wishlistRepository.findByProduct_VendorId(vendorId, pageable)
                .map(wishlistMapper::toDTO);
    }

    @Transactional(readOnly = true)
    public Page<VendorWishlistStatsDTO> getVendorWishlistStats(Long vendorId, Pageable pageable) {
        return wishlistRepository.findVendorWishlistStats(vendorId, pageable);
    }
}
