package com.reco.productrecommendation.modules.auth.mapper;

import com.reco.productrecommendation.modules.auth.dto.AuthResponseDTO;
import com.reco.productrecommendation.modules.auth.dto.RefreshTokenDTO;
import com.reco.productrecommendation.modules.auth.dto.RegisterRequestDTO;
import com.reco.productrecommendation.modules.user.dto.UserRequestDTO;
import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.mapper.UserMapper;
import org.springframework.stereotype.Component;

@Component
public class AuthMapper {

    private final UserMapper userMapper;

    public AuthMapper(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    public UserRequestDTO toUserRequest(RegisterRequestDTO registerRequest) {
        return new UserRequestDTO(
            registerRequest.email(),
            registerRequest.password(),
            registerRequest.name(),
            registerRequest.phoneNumber(),
            registerRequest.address(),
            null,
            null
        );
    }

    public AuthResponseDTO toAuthResponse(String accessToken, String refreshToken, long expiresIn, User user) {
        return new AuthResponseDTO(
            accessToken,
            "Bearer",
            expiresIn,
            userMapper.toResponseDTO(user),
            refreshToken
        );
    }

    public RefreshTokenDTO toRefreshTokenResponse(String accessToken, long expiresIn) {
        return new RefreshTokenDTO(accessToken);
    }
}