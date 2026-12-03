package com.reco.productrecommendation.modules.user.repository;

import com.reco.productrecommendation.modules.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface UserRepositoryPort {

    Optional<User> findById(Long id);
    
    Optional<User> findByEmail(String email);
    
    Optional<User> findByEmailVerificationToken(String token);
    
    boolean existsByEmail(String email);
    
    Page<User> findAll(Pageable pageable);
    
    List<User> findAllUsers();
    
    Page<User> findActiveUsers(Pageable pageable);
    
    User save(User user);
    
    void deleteById(Long id);
    
    void delete(User user);
    
    long count();
    
    boolean existsById(Long id);
}