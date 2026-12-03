package com.reco.productrecommendation.modules.stock;

import com.reco.productrecommendation.modules.cart.exception.ProductUnavailableException;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.cart.exception.InvalidQuantityException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Service for managing stock reservations with pessimistic locking
 * to prevent overselling and race conditions
 */
@Service
@Transactional
public class StockReservationService {

    private final ProductRepository productRepository;
    private static final int RESERVATION_TIMEOUT_MINUTES = 30;

    public StockReservationService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    /**
     * Reserves stock for a product with pessimistic locking
     * Uses SELECT FOR UPDATE to lock the product row during the transaction
     * 
     * @param productId The product ID
     * @param quantity The quantity to reserve
     * @throws InvalidQuantityException if quantity is invalid
     * @throws ProductUnavailableException if insufficient stock
     */
    public void reserveStock(Long productId, int quantity) {
        if (quantity <= 0) {
            throw InvalidQuantityException.zeroOrNegative();
        }

        // Use pessimistic locking to prevent race conditions
        Product product = productRepository.findByIdWithLock(productId)
                .orElseThrow(() -> ProductUnavailableException.notFound(productId));

        int availableStock = product.getAvailableStock();
        
        if (availableStock < quantity) {
            throw ProductUnavailableException.insufficientStock(
                product.getName(), 
                availableStock, 
                quantity
            );
        }

        // Reserve the stock
        product.setReservedStock(product.getReservedStock() + quantity);
        productRepository.save(product);
    }

    /**
     * Releases previously reserved stock
     * 
     * @param productId The product ID
     * @param quantity The quantity to release
     */
    public void releaseStock(Long productId, int quantity) {
        if (quantity <= 0) {
            return;
        }

        Product product = productRepository.findByIdWithLock(productId)
                .orElseThrow(() -> ProductUnavailableException.notFound(productId));

        int newReservedStock = Math.max(0, product.getReservedStock() - quantity);
        product.setReservedStock(newReservedStock);
        productRepository.save(product);
    }

    /**
     * Adjusts stock reservation when quantity changes in cart
     * 
     * @param productId The product ID
     * @param oldQuantity The previously reserved quantity
     * @param newQuantity The new quantity to reserve
     */
    public void adjustReservation(Long productId, int oldQuantity, int newQuantity) {
        if (newQuantity <= 0) {
            throw InvalidQuantityException.zeroOrNegative();
        }

        Product product = productRepository.findByIdWithLock(productId)
                .orElseThrow(() -> ProductUnavailableException.notFound(productId));

        // First release the old reservation
        product.setReservedStock(Math.max(0, product.getReservedStock() - oldQuantity));

        // Then reserve the new quantity
        int availableStock = product.getAvailableStock();
        
        if (availableStock < newQuantity) {
            throw ProductUnavailableException.insufficientStock(
                product.getName(), 
                availableStock, 
                newQuantity
            );
        }

        product.setReservedStock(product.getReservedStock() + newQuantity);
        productRepository.save(product);
    }

    /**
     * Converts reservation to actual sale (decrements real stock)
     * Called when order is confirmed
     * 
     * @param productId The product ID
     * @param quantity The quantity to convert from reservation to sale
     */
    public void convertReservationToSale(Long productId, int quantity) {
        if (quantity <= 0) {
            return;
        }

        Product product = productRepository.findByIdWithLock(productId)
                .orElseThrow(() -> ProductUnavailableException.notFound(productId));

        // Decrease reserved stock
        product.setReservedStock(Math.max(0, product.getReservedStock() - quantity));
        
        // Decrease actual stock
        product.setStock(Math.max(0, product.getStock() - quantity));
        
        productRepository.save(product);
    }

    /**
     * Calculates the reservation expiration time
     * 
     * @return LocalDateTime when reservation should expire
     */
    public LocalDateTime calculateReservationExpiration() {
        return LocalDateTime.now().plusMinutes(RESERVATION_TIMEOUT_MINUTES);
    }

    /**
     * Checks if a reservation is expired
     * 
     * @param expirationTime The reservation expiration time
     * @return true if expired, false otherwise
     */
    public boolean isReservationExpired(LocalDateTime expirationTime) {
        return expirationTime != null && LocalDateTime.now().isAfter(expirationTime);
    }
}
