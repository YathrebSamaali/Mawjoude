package com.reco.productrecommendation.modules.stock;

import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.cart.repository.CartRepositoryPort;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Scheduled task to clean up expired stock reservations
 * Runs every 5 minutes to release reservations from cart items that have expired
 */
@Component
public class ExpiredReservationCleanupTask {

    private static final Logger logger = LoggerFactory.getLogger(ExpiredReservationCleanupTask.class);

    private final CartRepositoryPort cartRepository;
    private final StockReservationService stockReservationService;

    public ExpiredReservationCleanupTask(CartRepositoryPort cartRepository,
                                         StockReservationService stockReservationService) {
        this.cartRepository = cartRepository;
        this.stockReservationService = stockReservationService;
    }

    /**
     * Scheduled task to clean up expired reservations
     * Runs every 5 minutes (300,000 ms)
     */
    @Scheduled(fixedRate = 300000)
    @Transactional
    public void cleanupExpiredReservations() {
        logger.info("Starting cleanup of expired stock reservations");
        
        try {
            // Find all cart items with expired reservations
            List<CartItem> expiredItems = findExpiredCartItems();
            
            if (expiredItems.isEmpty()) {
                logger.info("No expired reservations found");
                return;
            }

            logger.info("Found {} expired cart items to clean up", expiredItems.size());

            int cleanedCount = 0;
            for (CartItem cartItem : expiredItems) {
                try {
                    // Release the stock reservation
                    stockReservationService.releaseStock(
                        cartItem.getProduct().getId(), 
                        cartItem.getQuantity()
                    );
                    
                    // Remove the expired cart item
                    cartRepository.delete(cartItem);
                    
                    cleanedCount++;
                    logger.debug("Cleaned up expired reservation for product ID: {}, quantity: {}", 
                        cartItem.getProduct().getId(), cartItem.getQuantity());
                } catch (Exception e) {
                    logger.error("Error cleaning up expired reservation for cart item ID: {}", 
                        cartItem.getId(), e);
                }
            }

            logger.info("Completed cleanup of expired reservations. Cleaned {} items", cleanedCount);
        } catch (Exception e) {
            logger.error("Error during expired reservation cleanup", e);
        }
    }

    /**
     * Finds cart items with expired reservations
     * Uses the dedicated query for better performance
     */
    private List<CartItem> findExpiredCartItems() {
        return cartRepository.findExpiredReservations(LocalDateTime.now());
    }
}
