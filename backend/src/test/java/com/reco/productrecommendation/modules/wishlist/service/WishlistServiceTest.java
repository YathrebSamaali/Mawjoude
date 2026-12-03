package com.reco.productrecommendation.modules.wishlist.service;

import com.reco.productrecommendation.exceptions.DuplicateResourceException;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.product.repository.ProductRepository;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.modules.user.repository.UserRepository;
import com.reco.productrecommendation.modules.wishlist.mapper.WishlistMapper;
import com.reco.productrecommendation.modules.wishlist.repository.WishlistRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WishlistServiceTest {

    @Mock
    private WishlistRepository wishlistRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private WishlistMapper wishlistMapper;

    @InjectMocks
    private WishlistService wishlistService;

    @Test
    void addToWishlist_shouldThrowDuplicateResourceException_whenProductAlreadyExists() {
        Long userId = 1L;
        Long productId = 2L;
        User user = new User();
        Product product = new Product();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(wishlistRepository.existsByUserAndProduct(user, product)).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> wishlistService.addToWishlist(userId, productId));

        verify(wishlistRepository, never()).save(org.mockito.Mockito.any());
    }
}
