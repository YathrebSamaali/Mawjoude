package com.reco.productrecommendation.modules.vendor.repository;

import com.reco.productrecommendation.common.enums.VendorStatus;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface VendorRepositoryPort {

    Optional<Vendor> findById(Long id);
    
    Optional<Vendor> findByEmail(String email);
    
    boolean existsByEmail(String email);
    
    Page<Vendor> findAll(Pageable pageable);
    
    List<Vendor> findAllVendors();
    
    Page<Vendor> findActiveVendors(Pageable pageable);
    
    Page<Vendor> findVerifiedVendors(Pageable pageable);
    
    Page<Vendor> findByStatus(VendorStatus status, Pageable pageable);
    
    Vendor save(Vendor vendor);
    
    void deleteById(Long id);
    
    void delete(Vendor vendor);
    
    long count();
    
    boolean existsById(Long id);
}
