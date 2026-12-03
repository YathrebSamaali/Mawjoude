package com.reco.productrecommendation.modules.user.application;

import com.reco.productrecommendation.modules.user.dto.UserRequestDTO;
import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.exception.UserAlreadyExistsException;
import com.reco.productrecommendation.modules.user.mapper.UserMapper;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import java.util.Locale;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Use case for creating a new user.
 * Handles validation, email normalization, password encoding, and persistence.
 * Published by auth module during registration.
 */
@Service
@Transactional
public class CreateUserUseCase {

    private final UserRepositoryPort userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    public CreateUserUseCase(UserRepositoryPort userRepository, UserMapper userMapper, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Creates a new user with the provided details.
     *
     * @param userRequestDTO user data (name, email, password)
     * @return created user response
     * @throws UserAlreadyExistsException if email already exists
     */
    public UserResponseDTO execute(UserRequestDTO userRequestDTO) {
        String normalizedEmail = normalizeEmail(userRequestDTO.email());

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new UserAlreadyExistsException(normalizedEmail);
        }

        User user = userMapper.toEntity(userRequestDTO);
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(userRequestDTO.password()));
        user.setIsActive(true);

        User savedUser = userRepository.save(user);
        return userMapper.toResponseDTO(savedUser);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ENGLISH);
    }
}
