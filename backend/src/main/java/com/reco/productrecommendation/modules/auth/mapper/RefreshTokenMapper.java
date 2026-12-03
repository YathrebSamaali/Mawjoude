package com.reco.productrecommendation.modules.auth.mapper;

import com.reco.productrecommendation.modules.auth.dto.RefreshTokenDTO;
import org.springframework.stereotype.Component;

@Component
public class RefreshTokenMapper {

    // Correction: RefreshTokenDTO prend UN SEUL paramètre
    public RefreshTokenDTO toRefreshResponse(String refreshToken) {
        return new RefreshTokenDTO(refreshToken);
    }
}