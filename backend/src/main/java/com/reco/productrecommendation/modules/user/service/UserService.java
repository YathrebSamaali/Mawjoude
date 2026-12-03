package com.reco.productrecommendation.modules.user.service;

import com.reco.productrecommendation.modules.user.dto.PasswordChangeDTO;
import com.reco.productrecommendation.modules.user.dto.ProfileUpdateDTO;
import com.reco.productrecommendation.modules.user.dto.UserPreferencesDTO;
import com.reco.productrecommendation.modules.user.dto.UserProfileDTO;
import com.reco.productrecommendation.modules.user.dto.UserRequestDTO;
import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import com.reco.productrecommendation.modules.user.domain.event.UserCreatedEvent;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.exception.InvalidPasswordException;
import com.reco.productrecommendation.modules.user.exception.UserAlreadyExistsException;
import com.reco.productrecommendation.modules.user.exception.UserNotFoundException;
import com.reco.productrecommendation.modules.user.mapper.UserMapper;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import com.reco.productrecommendation.security.EncryptionService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
public class UserService {

    private final UserRepositoryPort userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final ApplicationEventPublisher eventPublisher;
    private final EncryptionService encryptionService;

    public UserService(UserRepositoryPort userRepository, UserMapper userMapper, PasswordEncoder passwordEncoder, ApplicationEventPublisher eventPublisher, EncryptionService encryptionService) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.eventPublisher = eventPublisher;
        this.encryptionService = encryptionService;
    }

    @Transactional(readOnly = true)
    public User getUserById(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new UserNotFoundException(id));
    }

    @Transactional(readOnly = true)
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(normalizeEmail(email))
            .orElseThrow(() -> new UserNotFoundException(email));
    }

    @Transactional(readOnly = true)
    public UserProfileDTO getUserProfileById(Long id) {
        return userMapper.toProfileDTO(getUserById(id));
    }

    @Transactional(readOnly = true)
    public UserResponseDTO getUserResponseById(Long id) {
        return userMapper.toResponseDTO(getUserById(id));
    }

    @Transactional(readOnly = true)
    public UserResponseDTO getUserResponseByEmail(String email) {
        return userMapper.toResponseDTO(getUserByEmail(email));
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAllUsers().stream()
            .map(userMapper::toResponseDTO)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public Page<UserResponseDTO> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable)
            .map(userMapper::toResponseDTO);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public Page<User> getAllUsersEntity(Pageable pageable) {
        return userRepository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public Page<User> getActiveUsers(Pageable pageable) {
        return userRepository.findActiveUsers(pageable);
    }

    public UserResponseDTO createUser(UserRequestDTO userRequest) {
        String normalizedEmail = normalizeEmail(userRequest.email());
        
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new UserAlreadyExistsException(normalizedEmail);
        }

        User user = userMapper.toEntity(userRequest);
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(userRequest.password()));
        
        // Encrypt sensitive data
        if (userRequest.address() != null && !userRequest.address().isBlank()) {
            user.setAddress(encryptionService.encrypt(userRequest.address()));
        }
        if (userRequest.phoneNumber() != null && !userRequest.phoneNumber().isBlank()) {
            user.setPhoneNumber(encryptionService.encrypt(userRequest.phoneNumber()));
        }
        
        User savedUser = userRepository.save(user);
        eventPublisher.publishEvent(new UserCreatedEvent(savedUser));
        return userMapper.toResponseDTO(savedUser);
    }

    public UserResponseDTO updateUser(Long id, UserRequestDTO userRequest) {
        User user = getUserById(id);
        String updatedEmail = normalizeEmail(userRequest.email());

        if (!updatedEmail.equalsIgnoreCase(user.getEmail()) && userRepository.existsByEmail(updatedEmail)) {
            throw new UserAlreadyExistsException(updatedEmail);
        }

        user.setName(userRequest.name());
        user.setEmail(updatedEmail);
        if (userRequest.password() != null && !userRequest.password().isBlank()) {
            user.setPassword(passwordEncoder.encode(userRequest.password()));
        }
        
        // Encrypt sensitive data on update
        if (userRequest.phoneNumber() != null && !userRequest.phoneNumber().isBlank()) {
            user.setPhoneNumber(encryptionService.encrypt(userRequest.phoneNumber()));
        }
        if (userRequest.address() != null && !userRequest.address().isBlank()) {
            user.setAddress(encryptionService.encrypt(userRequest.address()));
        }
        
        user.setCity(userRequest.city());
        user.setZipCode(userRequest.zipCode());

        User updatedUser = userRepository.save(user);
        return userMapper.toResponseDTO(updatedUser);
    }

    public UserProfileDTO updateUserProfile(Long id, ProfileUpdateDTO updateDTO) {
        User user = getUserById(id);

        if (updateDTO.name() != null && !updateDTO.name().isBlank()) {
            user.setName(updateDTO.name());
        }
        
        if (updateDTO.email() != null && !updateDTO.email().isBlank()) {
            String normalizedEmail = normalizeEmail(updateDTO.email());
            if (!normalizedEmail.equalsIgnoreCase(user.getEmail()) && userRepository.existsByEmail(normalizedEmail)) {
                throw new UserAlreadyExistsException(normalizedEmail);
            }
            user.setEmail(normalizedEmail);
        }
        
        if (updateDTO.phoneNumber() != null) {
            user.setPhoneNumber(updateDTO.phoneNumber());
        }
        if (updateDTO.address() != null) {
            user.setAddress(updateDTO.address());
        }
        if (updateDTO.city() != null) {
            user.setCity(updateDTO.city());
        }
        if (updateDTO.zipCode() != null) {
            user.setZipCode(updateDTO.zipCode());
        }
        if (updateDTO.profileImage() != null) {
            user.setProfileImage(updateDTO.profileImage());
        }

        User savedUser = userRepository.save(user);
        return userMapper.toProfileDTO(savedUser);
    }

    public void changePassword(Long id, PasswordChangeDTO passwordChangeDTO) {
        User user = getUserById(id);
        
        if (!passwordEncoder.matches(passwordChangeDTO.currentPassword(), user.getPassword())) {
            throw new InvalidPasswordException();
        }

        user.setPassword(passwordEncoder.encode(passwordChangeDTO.newPassword()));
        userRepository.save(user);
    }

    public UserProfileDTO updateProfileImage(Long id, String profileImageUrl) {
        User user = getUserById(id);
        user.setProfileImage(profileImageUrl);
        User savedUser = userRepository.save(user);
        return userMapper.toProfileDTO(savedUser);
    }

    @Transactional(readOnly = true)
    public UserPreferencesDTO getUserPreferences(Long id) {
        User user = getUserById(id);
        return new UserPreferencesDTO(userMapper.parsePreferences(user.getPreferences()));
    }

    public UserPreferencesDTO replaceUserPreferences(Long id, UserPreferencesDTO preferencesDTO) {
        User user = getUserById(id);
        user.setPreferences(userMapper.serializePreferences(preferencesDTO.preferences()));
        User savedUser = userRepository.save(user);
        return new UserPreferencesDTO(userMapper.parsePreferences(savedUser.getPreferences()));
    }

    public UserPreferencesDTO updateUserPreferences(Long id, UserPreferencesDTO preferencesDTO) {
        User user = getUserById(id);
        Map<String, String> current = new HashMap<>(userMapper.parsePreferences(user.getPreferences()));
        
        if (preferencesDTO.preferences() != null && !preferencesDTO.preferences().isEmpty()) {
            current.putAll(preferencesDTO.preferences());
        }
        
        user.setPreferences(userMapper.serializePreferences(current));
        User savedUser = userRepository.save(user);
        return new UserPreferencesDTO(userMapper.parsePreferences(savedUser.getPreferences()));
    }

    public void deleteUser(Long id) {
        User user = getUserById(id);
        user.setDeletedAt(LocalDateTime.now());
        user.setIsActive(false);
        userRepository.save(user);
    }

    public UserResponseDTO activateUser(Long id) {
        User user = getUserById(id);
        user.setIsActive(true);
        User savedUser = userRepository.save(user);
        return userMapper.toResponseDTO(savedUser);
    }

    public UserResponseDTO deactivateUser(Long id) {
        User user = getUserById(id);
        user.setIsActive(false);
        User savedUser = userRepository.save(user);
        return userMapper.toResponseDTO(savedUser);
    }

    public void updateLastLogin(Long id) {
        User user = getUserById(id);
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(normalizeEmail(email));
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}