// src/routes/PublicRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from '../public/pages/Home/HomePage';
import ProductsPage from '../public/pages/Products/ProductsPage';
import ProductDetailPage from '../public/pages/Products/ProductDetailPage';
import CartPage from '../public/pages/Cart/CartPage';
import Checkout from '../public/pages/Checkout/Checkout';
import PublicVendorsPage from '../public/pages/Vendors/PublicVendorsPage';
import PublicWishlistPage from '../public/pages/Wishlist/PublicWishlistPage';
import LoginPage from '../auth/pages/LoginPage';
import RegisterPage from '../auth/pages/RegisterPage';

export default function PublicRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/vendors" element={<PublicVendorsPage />} />
      <Route path="/wishlist" element={<PublicWishlistPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
