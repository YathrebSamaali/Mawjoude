package com.reco.productrecommendation.modules.product.repository;

import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.entity.ProductSpecification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductSpecificationRepository extends JpaRepository<ProductSpecification, Long> {
    
    @Query("SELECT ps FROM ProductSpecification ps WHERE ps.product.id = :productId")
    List<ProductSpecification> findByProduct_Id(@Param("productId") Long productId);
    
    List<ProductSpecification> findByProduct(Product product);
    
    @Query("SELECT ps FROM ProductSpecification ps WHERE ps.product.id = :productId AND ps.specKey = :specKey")
    Optional<ProductSpecification> findByProduct_IdAndSpecKey(@Param("productId") Long productId, @Param("specKey") String specKey);
    
    void deleteByProduct(Product product);
}
