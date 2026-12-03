package com.reco.productrecommendation.modules.user.mapper;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.reco.productrecommendation.modules.user.dto.UserProfileDTO;
import com.reco.productrecommendation.modules.user.dto.UserRequestDTO;
import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.security.EncryptionService;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@Component
public class UserMapper {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final TypeReference<Map<String, String>> MAP_TYPE = new TypeReference<>() {};
    private final EncryptionService encryptionService;

    public UserMapper(EncryptionService encryptionService) {
        this.encryptionService = encryptionService;
    }

    public UserResponseDTO toResponseDTO(User user) {
        if (user == null) return null;
        
        return new UserResponseDTO(
            user.getId(),
            user.getName(),
            user.getEmail(),
            encryptionService.decrypt(user.getPhoneNumber()),
            encryptionService.decrypt(user.getAddress()),
            user.getCity(),
            user.getZipCode(),
            user.getIsActive(),
            user.getCreatedAt(),
            user.getUpdatedAt()
        );
    }

    public UserProfileDTO toProfileDTO(User user) {
        if (user == null) return null;
        
        return new UserProfileDTO(
            user.getId(),
            user.getName(),
            user.getEmail(),
            encryptionService.decrypt(user.getPhoneNumber()),
            encryptionService.decrypt(user.getAddress()),
            user.getCity(),
            user.getZipCode(),
            user.getProfileImage(),
            parsePreferences(user.getPreferences()),
            user.getCreatedAt(),
            user.getUpdatedAt()
        );
    }

    public User toEntity(UserRequestDTO dto) {
    if (dto == null) return null;
    
    User user = new User(dto.name(), dto.email(), dto.password());
    user.setPhoneNumber(dto.phoneNumber());
    user.setAddress(dto.address());
    user.setCity(dto.city());
    user.setZipCode(dto.zipCode());
    return user;
}

    public String serializePreferences(Map<String, String> preferences) {
        if (preferences == null || preferences.isEmpty()) return null;
        
        try {
            return MAPPER.writeValueAsString(preferences);
        } catch (Exception e) {
            return null;
        }
    }

    public Map<String, String> parsePreferences(String rawJson) {
        if (rawJson == null || rawJson.isBlank()) return Collections.emptyMap();
        
        try {
            return MAPPER.readValue(rawJson, MAP_TYPE);
        } catch (Exception e) {
            return new HashMap<>();
        }
    }
}