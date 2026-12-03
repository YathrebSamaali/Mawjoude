package com.reco.productrecommendation.modules.user.application;

import com.reco.productrecommendation.modules.user.dto.ProfileUpdateDTO;
import com.reco.productrecommendation.modules.user.dto.UserProfileDTO;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.exception.UserNotFoundException;
import com.reco.productrecommendation.modules.user.mapper.UserMapper;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Use case for updating a user's profile.
 * Allows partial updates of user details (name, phone, address, image).
 */
@Service
@Transactional
public class UpdateProfileUseCase {

    private final UserRepositoryPort userRepository;
    private final UserMapper userMapper;

    public UpdateProfileUseCase(UserRepositoryPort userRepository, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    /**
     * Updates user profile with provided details (partial update).
     *
     * @param userId user ID
     * @param profileUpdateDTO profile update data
     * @return updated user profile
     * @throws UserNotFoundException if user not found
     */
    public UserProfileDTO execute(Long userId, ProfileUpdateDTO profileUpdateDTO) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));

        if (profileUpdateDTO.name() != null && !profileUpdateDTO.name().isBlank()) {
            user.setName(profileUpdateDTO.name());
        }
        if (profileUpdateDTO.phoneNumber() != null) {
            user.setPhoneNumber(profileUpdateDTO.phoneNumber());
        }
        if (profileUpdateDTO.address() != null) {
            user.setAddress(profileUpdateDTO.address());
        }
        if (profileUpdateDTO.profileImage() != null) {
            user.setProfileImage(profileUpdateDTO.profileImage());
        }

        User updatedUser = userRepository.save(user);
        return userMapper.toProfileDTO(updatedUser);
    }
}
