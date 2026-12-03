package com.reco.productrecommendation.modules.vendor.exception;

import com.reco.productrecommendation.exceptions.ResourceNotFoundException;

public class VendorNotFoundException extends ResourceNotFoundException {
    
    public VendorNotFoundException(Long id) {
        super("Vendor not found with id: " + id);
    }
    
    public VendorNotFoundException(String email) {
        super("Vendor not found with email: " + email);
    }
}
