// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from './shared/hooks/useAuth';
import { AuthProvider } from './shared/contexts/AuthContext';
import { CartProvider } from './shared/contexts/CartContext';
import { ToastProvider } from './shared/contexts/ToastContext';
import { WishlistProvider } from './shared/contexts/WishlistContext';
import AdminRoutes from './routes/AdminRoutes';
import PublicRoutes from './routes/PublicRoutes';
import UserRoutes from './routes/UserRoutes'; // ✅ NOUVEAU - Routes utilisateur
import VendorRoutes from './routes/VendorRoutes'; // ✅ NOUVEAU - Routes vendeur
import AdminLogin from './auth/components/AdminLogin';

// ===== STYLES GLOBAUX =====
import './index.css';

// ===== REACT QUERY CONFIGURATION =====
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: false,
      retry: 1,
      retryDelay: 1000,
    },
    mutations: {
      retry: 1,
    },
  },
});

function AdminLoginGuard() {
  const { isAdmin, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="loading-spinner" />
        <p>Vérification des accès...</p>
      </div>
    );
  }

  if (isAdmin()) return <Navigate to="/admin/dashboard" replace />;
  if (isAuthenticated('vendor')) return <Navigate to="/vendor/dashboard" replace />;
  if (isAuthenticated('user')) return <Navigate to="/user/for-you" replace />;

  return <AdminLogin />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <Routes>
                  {/* Explicit admin login route */}
                  <Route path="/admin/login" element={<AdminLoginGuard />} />
                  <Route path="/adminlogin" element={<Navigate to="/admin/login" replace />} />

                  {/* User routes */}
                  <Route path="/user/*" element={<UserRoutes />} />

                  {/* Vendor routes */}
                  <Route path="/vendor/*" element={<VendorRoutes />} />

                  {/* Admin protected routes */}
                  <Route path="/admin/*" element={<AdminRoutes />} />

                  {/* Public routes (login, register, landing pages) - catch-all */}
                  <Route path="/*" element={<PublicRoutes />} />
                </Routes>
              </BrowserRouter>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;