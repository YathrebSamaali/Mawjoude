// src/routes/UserRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../shared/hooks/useAuth';
import {
  UserDashboard,
  UserForYou,
  UserProducts,
  UserOrders,
  UserWishlist,
  UserProfile,
  UserNotifications,
  UserAbout,
} from '../user/UserSpace';

export default function UserRoutes() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated('user')) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/user/dashboard" replace />} />
      <Route path="dashboard" element={<UserDashboard />} />
      <Route path="for-you" element={<UserForYou />} />
      <Route path="products" element={<UserProducts />} />
      <Route path="orders" element={<UserOrders />} />
      <Route path="wishlist" element={<UserWishlist />} />
      <Route path="profile" element={<UserProfile />} />
      <Route path="notifications" element={<UserNotifications />} />
      <Route path="about" element={<UserAbout />} />
      <Route path="*" element={<Navigate to="/user/dashboard" replace />} />
    </Routes>
  );
}
