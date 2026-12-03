package com.reco.productrecommendation.modules.user.application;

import com.reco.productrecommendation.modules.user.dto.PasswordChangeDTO;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.exception.InvalidPasswordException;
import com.reco.productrecommendation.modules.user.exception.UserNotFoundException;
import com.reco.productrecommendation.modules.user.repository.UserRepositoryPort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Use case for changing a user's password.
 * Validates current password before allowing change.
 */
@Service
@Transactional
public class ChangePasswordUseCase {

    private final UserRepositoryPort userRepository;
    private final PasswordEncoder passwordEncoder;

    public ChangePasswordUseCase(UserRepositoryPort userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Changes a user's password after validating the current password.
     *
     * @param userId user ID
     * @param passwordChangeDTO current and new passwords
     * @throws UserNotFoundException if user not found
     * @throws InvalidPasswordException if current password is incorrect
     */
    public void execute(Long userId, PasswordChangeDTO passwordChangeDTO) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));

        if (!passwordEncoder.matches(passwordChangeDTO.currentPassword(), user.getPassword())) {
            throw new InvalidPasswordException();
        }

        user.setPassword(passwordEncoder.encode(passwordChangeDTO.newPassword()));
        userRepository.save(user);
    }
}
