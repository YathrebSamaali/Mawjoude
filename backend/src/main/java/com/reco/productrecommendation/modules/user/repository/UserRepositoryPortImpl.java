package com.reco.productrecommendation.modules.user.repository;

import com.reco.productrecommendation.modules.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;
import java.util.List;
import java.util.Optional;

@Component
public class UserRepositoryPortImpl implements UserRepositoryPort {

    private final UserRepository userRepository;

    public UserRepositoryPortImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public Optional<User> findById(Long id) {
        return userRepository.findByIdAndDeletedAtIsNull(id);
    }

    @Override
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmailAndDeletedAtIsNull(email);
    }

    @Override
    public Optional<User> findByEmailVerificationToken(String token) {
        return userRepository.findByEmailVerificationTokenAndDeletedAtIsNull(token);
    }

    @Override
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmailAndDeletedAtIsNull(email);
    }

    @Override
    public Page<User> findAll(Pageable pageable) {
        return userRepository.findAllByDeletedAtIsNull(pageable);
    }

    @Override
    public List<User> findAllUsers() {
        return userRepository.findAllByDeletedAtIsNull();
    }

    @Override
    public Page<User> findActiveUsers(Pageable pageable) {
        return userRepository.findByIsActiveTrueAndDeletedAtIsNull(pageable);
    }

    @Override
    public User save(User user) {
        return userRepository.save(user);
    }

    @Override
    public void deleteById(Long id) {
        userRepository.deleteById(id);
    }

    @Override
    public void delete(User user) {
        userRepository.delete(user);
    }

    @Override
    public long count() {
        return userRepository.count();
    }
    @Override
public boolean existsById(Long id) {
    return userRepository.existsById(id);
}
}