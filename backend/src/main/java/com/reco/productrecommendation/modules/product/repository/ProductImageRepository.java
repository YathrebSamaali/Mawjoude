package com.reco.productrecommendation.modules.product.repository;

import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    
    @Query("SELECT pi FROM ProductImage pi WHERE pi.product.id = :productId")
    List<ProductImage> findByProduct_Id(@Param("productId") Long productId);
    
    List<ProductImage> findByProduct(Product product);
    
    @Query("SELECT pi FROM ProductImage pi WHERE pi.product.id = :productId AND pi.isPrimary = true")
    Optional<ProductImage> findByProduct_IdAndIsPrimaryTrue(@Param("productId") Long productId);
    
    Optional<ProductImage> findByProductAndIsPrimary(Product product, boolean b);
    void deleteByProduct(Product product);
}
