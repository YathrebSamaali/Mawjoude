// src/routes/AdminRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../shared/hooks/useAuth';
import AdminLayout from '../admin/components/layout/AdminLayout';
import { AdminToastProvider } from '../admin/contexts/AdminToastContext';
import { VendorCountProvider } from '../admin/contexts/VendorCountContext';

import Dashboard from '../admin/pages/Dashboard/Dashboard';
import Reports from '../admin/pages/Reports/Reports';
import Analytics from '../admin/pages/Analytics/Analytics';
import Customers from '../admin/pages/Customers/Customers';
import CustomerDetail from '../admin/pages/Customers/CustomerDetail';
import Administrators from '../admin/pages/Users/Administrators';
import VendorManagement from '../admin/pages/Vendors/VendorManagement';
import VendorRequests from '../admin/pages/Vendors/VendorRequests';
import VendorDetail from '../admin/pages/Vendors/VendorDetail';
import Products from '../admin/pages/Products/Products';
import ProductDetail from '../admin/pages/Products/ProductDetail';
import Categories from '../admin/pages/Categories/Categories';
import Coupons from '../admin/pages/Coupons/Coupons';
import Promotions from '../admin/pages/Promotions/Promotions';
import Inventory from '../admin/pages/Inventory/Inventory';
import Reviews from '../admin/pages/Reviews/Reviews';
import Orders from '../admin/pages/Orders/Orders';
import OrderDetail from '../admin/pages/Orders/OrderDetail';
import Finance from '../admin/pages/Finance/Finance';
import FinanceTransactions from '../admin/pages/Finance/FinanceTransactions';
import Deliveries from '../admin/pages/Logistics/Deliveries';
import Hub from '../admin/pages/Logistics/Hub';
import DeliveryCompanies from '../admin/pages/Logistics/DeliveryCompanies';
import Returns from '../admin/pages/Returns/Returns';
import Disputes from '../admin/pages/Disputes/Disputes';
import Notifications from '../admin/pages/Notifications/Notifications';
import Settings from '../admin/pages/Settings/Settings';
import Support from '../admin/pages/Support/Support';
import Profile from '../admin/pages/Profile/Profile';
import Security from '../admin/pages/Security/Security';
import Shops from '../admin/pages/Shops/Shops';
import Wishlists from '../admin/pages/Wishlists/Wishlists';
import Automation from '../admin/pages/Automation/Automation';
import Backup from '../admin/pages/Backup/Backup';
import Email from '../admin/pages/Email/Email';

export default function AdminRoutes() {
  const { isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated('admin') || !isAdmin()) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <VendorCountProvider>
      <AdminToastProvider>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="reports" element={<Reports />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="users/customers" element={<Customers />} />
            <Route path="users/customers/:id" element={<CustomerDetail />} />
            <Route path="users/administrators" element={<Administrators />} />
            <Route path="vendors/management" element={<VendorManagement />} />
            <Route path="vendors/requests" element={<VendorRequests />} />
            <Route path="vendors/:id" element={<VendorDetail />} />
            <Route path="catalog/products" element={<Products />} />
            <Route path="catalog/products/:id" element={<ProductDetail />} />
            <Route path="catalog/categories" element={<Categories />} />
            <Route path="catalog/coupons" element={<Coupons />} />
            <Route path="catalog/promotions" element={<Promotions />} />
            <Route path="catalog/inventory" element={<Inventory />} />
            <Route path="catalog/reviews" element={<Reviews />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="finance" element={<Finance />} />
            <Route path="finance/transactions" element={<FinanceTransactions />} />
            <Route path="deliveries" element={<Deliveries />} />
            <Route path="hub" element={<Hub />} />
            <Route path="delivery-companies" element={<DeliveryCompanies />} />
            <Route path="returns" element={<Returns />} />
            <Route path="disputes" element={<Disputes />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="settings" element={<Settings />} />
            <Route path="support" element={<Support />} />
            <Route path="profile" element={<Profile />} />
            <Route path="security" element={<Security />} />
            <Route path="shops" element={<Shops />} />
            <Route path="wishlists" element={<Wishlists />} />
            <Route path="automation" element={<Automation />} />
            <Route path="backup" element={<Backup />} />
            <Route path="email" element={<Email />} />
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Route>
        </Routes>
      </AdminToastProvider>
    </VendorCountProvider>
  );
}
