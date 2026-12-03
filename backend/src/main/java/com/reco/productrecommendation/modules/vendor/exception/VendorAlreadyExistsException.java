package com.reco.productrecommendation.modules.vendor.exception;

import com.reco.productrecommendation.exceptions.DuplicateResourceException;

public class VendorAlreadyExistsException extends DuplicateResourceException {
    
    public VendorAlreadyExistsException(String email) {
        super("Vendor already exists with email: " + email);
    }
}
