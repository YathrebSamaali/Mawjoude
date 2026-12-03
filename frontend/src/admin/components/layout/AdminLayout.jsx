// src/admin/components/layout/AdminLayout.jsx
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminTopBar from './AdminTopBar';
import { RefreshProvider } from '../../contexts/RefreshContext';
import '../../styles/admin.css';

export default function AdminLayout() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const closeMobileSidebar = () => {
    setIsMobileOpen(false);
  };

  return (
    <RefreshProvider>
      <div className="admin-layout">
        <aside className={`admin-sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
          <AdminSidebar onMobileClose={closeMobileSidebar} />
        </aside>

        {isMobileOpen && (
          <div className="sidebar-overlay" onClick={closeMobileSidebar} />
        )}

        <div className="admin-main">
          <AdminTopBar onMobileMenuToggle={() => setIsMobileOpen(!isMobileOpen)} />
          <main className="admin-content">
            <div className="admin-container">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </RefreshProvider>
  );
}