package com.reco.productrecommendation.modules.product.application;

import com.reco.productrecommendation.exceptions.BadRequestException;
import com.reco.productrecommendation.modules.cart.repository.CartItemRepository;
import com.reco.productrecommendation.modules.event.repository.EventRepository;
import com.reco.productrecommendation.modules.offer.repository.OfferRepository;
import com.reco.productrecommendation.modules.order.repository.OrderItemRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.exception.ProductNotFoundException;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.review.repository.ReviewRepository;
import com.reco.productrecommendation.modules.wishlist.repository.WishlistRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.Objects;

/**
 * Use Case : Supprimer un produit.
 * Clean Architecture - Application Service Layer
 * Encapsule la logique métier de suppression de produit.
 */
@Service
@Transactional
public class DeleteProductUseCase {
    
    private final ProductRepository productRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderItemRepository orderItemRepository;
    private final ReviewRepository reviewRepository;
    private final WishlistRepository wishlistRepository;
    private final OfferRepository offerRepository;
    private final EventRepository eventRepository;

    public DeleteProductUseCase(ProductRepository productRepository,
                                CartItemRepository cartItemRepository,
                                OrderItemRepository orderItemRepository,
                                ReviewRepository reviewRepository,
                                WishlistRepository wishlistRepository,
                                OfferRepository offerRepository,
                                EventRepository eventRepository) {
        this.productRepository = productRepository;
        this.cartItemRepository = cartItemRepository;
        this.orderItemRepository = orderItemRepository;
        this.reviewRepository = reviewRepository;
        this.wishlistRepository = wishlistRepository;
        this.offerRepository = offerRepository;
        this.eventRepository = eventRepository;
    }

    /**
     * Supprime un produit par ID.
     * @param id ID du produit à supprimer
     * @throws ProductNotFoundException si le produit n'existe pas
     * @throws BadRequestException si le produit est lié à des données existantes
     */
    public void execute(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> ProductNotFoundException.byId(id));

        // Vérifier les dépendances
        StringBuilder errors = new StringBuilder();
        
        long cartItemCount = cartItemRepository.countByProductId(id);
        if (cartItemCount > 0) {
            errors.append("Impossible de supprimer un produit présent dans ").append(cartItemCount).append(" panier(s). ");
        }
        
        long orderItemCount = orderItemRepository.countByProductId(id);
        if (orderItemCount > 0) {
            errors.append("Impossible de supprimer un produit présent dans ").append(orderItemCount).append(" commande(s). ");
        }
        
        long reviewCount = reviewRepository.countByProductId(id);
        if (reviewCount > 0) {
            errors.append("Impossible de supprimer un produit avec ").append(reviewCount).append(" avis. ");
        }
        
        long wishlistCount = wishlistRepository.countByProductId(id);
        if (wishlistCount > 0) {
            errors.append("Impossible de supprimer un produit présent dans ").append(wishlistCount).append(" liste(s) de souhaits. ");
        }
        
        long offerCount = offerRepository.countByProductId(id);
        if (offerCount > 0) {
            errors.append("Impossible de supprimer un produit avec ").append(offerCount).append(" offre(s) active(s). ");
        }
        
        long eventCount = eventRepository.countByProductId(id);
        if (eventCount > 0) {
            errors.append("Impossible de supprimer un produit lié à ").append(eventCount).append(" événement(s). ");
        }

        if (errors.length() > 0) {
            throw new BadRequestException(errors.toString().trim());
        }

        // Supprimer le produit
        productRepository.delete(product);
    }
}
