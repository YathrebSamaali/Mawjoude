package com.reco.productrecommendation.modules.offer.repository;

import com.reco.productrecommendation.modules.offer.entity.Offer;
import com.reco.productrecommendation.modules.product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OfferRepository extends JpaRepository<Offer, Long> {
    
    @Query("SELECT o FROM Offer o WHERE o.product.id = :productId")
    List<Offer> findByProduct_Id(@Param("productId") Long productId);
    
    List<Offer> findByProduct(Product product);
    List<Offer> findByActive(boolean active);
    List<Offer> findByActiveTrueAndEndDateAfter(LocalDateTime date);

    @Query("SELECT o FROM Offer o WHERE o.product.id = :productId AND o.active = true AND o.startDate <= :now AND o.endDate >= :now")
    List<Offer> findActiveOffersForProduct(@Param("productId") Long productId, @Param("now") LocalDateTime now);

    @Query("SELECT COUNT(o) FROM Offer o WHERE o.active = true")
    long countActiveOffers();

    @Query("select count(o) from Offer o where o.product.id = :productId")
    long countByProductId(@Param("productId") Long productId);
}