package com.reco.productrecommendation.modules.vendor.repository;

import com.reco.productrecommendation.common.enums.VendorStatus;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;
import java.util.List;
import java.util.Optional;

@Component
public class VendorRepositoryPortImpl implements VendorRepositoryPort {

    private final VendorRepository vendorRepository;

    public VendorRepositoryPortImpl(VendorRepository vendorRepository) {
        this.vendorRepository = vendorRepository;
    }

    @Override
    public Optional<Vendor> findById(Long id) {
        return vendorRepository.findByIdAndDeletedAtIsNull(id);
    }

    @Override
    public Optional<Vendor> findByEmail(String email) {
        return vendorRepository.findByEmailAndDeletedAtIsNull(email);
    }

    @Override
    public boolean existsByEmail(String email) {
        return vendorRepository.existsByEmailAndDeletedAtIsNull(email);
    }

    @Override
    public Page<Vendor> findAll(Pageable pageable) {
        return vendorRepository.findAllByDeletedAtIsNull(pageable);
    }

    @Override
    public List<Vendor> findAllVendors() {
        return vendorRepository.findAllByDeletedAtIsNull();
    }

    @Override
    public Page<Vendor> findActiveVendors(Pageable pageable) {
        return vendorRepository.findByIsActiveTrueAndDeletedAtIsNull(pageable);
    }

    @Override
    public Page<Vendor> findVerifiedVendors(Pageable pageable) {
        return vendorRepository.findByStatusAndDeletedAtIsNull(VendorStatus.APPROVED, pageable);
    }

    @Override
    public Page<Vendor> findByStatus(VendorStatus status, Pageable pageable) {
        return vendorRepository.findByStatusAndDeletedAtIsNull(status, pageable);
    }

    @Override
    public Vendor save(Vendor vendor) {
        return vendorRepository.save(vendor);
    }

    @Override
    public void deleteById(Long id) {
        vendorRepository.deleteById(id);
    }

    @Override
    public void delete(Vendor vendor) {
        vendorRepository.delete(vendor);
    }

    @Override
    public long count() {
        return vendorRepository.count();
    }

    @Override
    public boolean existsById(Long id) {
        return vendorRepository.existsById(id);
    }
}
