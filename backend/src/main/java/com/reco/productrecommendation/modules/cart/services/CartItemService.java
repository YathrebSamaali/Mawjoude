package com.reco.productrecommendation.modules.cart.services;

import com.reco.productrecommendation.modules.cart.entity.CartItem;
import com.reco.productrecommendation.modules.cart.repository.CartItemRepository;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.user.entity.User;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CartItemService {

    private final CartItemRepository cartItemRepository;

    public CartItemService(CartItemRepository cartItemRepository) {
        this.cartItemRepository = cartItemRepository;
    }

    @Transactional(readOnly = true)
    public List<CartItem> getItemsForUser(User user) {
        return cartItemRepository.findByUser(user);
    }

    @Transactional(readOnly = true)
    public Optional<CartItem> findByUserAndProduct(User user, Product product) {
        return cartItemRepository.findByUserAndProduct(user, product);
    }

    public CartItem save(CartItem cartItem) {
        return cartItemRepository.save(cartItem);
    }

    public void remove(User user, Product product) {
        cartItemRepository.deleteByUserAndProduct(user, product);
    }

    public void clear(User user) {
        cartItemRepository.deleteByUser(user);
    }
}
