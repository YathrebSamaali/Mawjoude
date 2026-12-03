// src/routes/VendorRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../shared/hooks/useAuth';
import {
  VendorDashboard,
  VendorProducts,
  VendorOrders,
  VendorNotifications,
  VendorProfile,
} from '../vendor/VendorSpace';

export default function VendorRoutes() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated('vendor')) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/vendor/dashboard" replace />} />
      <Route path="dashboard" element={<VendorDashboard />} />
      <Route path="products" element={<VendorProducts />} />
      <Route path="orders" element={<VendorOrders />} />
      <Route path="notifications" element={<VendorNotifications />} />
      <Route path="profile" element={<VendorProfile />} />
      <Route path="*" element={<Navigate to="/vendor/dashboard" replace />} />
    </Routes>
  );
}
