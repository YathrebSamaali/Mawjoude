// src/admin/contexts/AdminToastContext.jsx
import React, { createContext, useContext, useMemo, useState } from 'react';
import AdminToast from '../components/shared/AdminToast';

const AdminToastContext = createContext(null);

export function AdminToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const addToast = (message, type = 'info', options = {}) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const nextToast = {
      id,
      message,
      type,
      duration: options.duration ?? 4000,
      position: options.position ?? 'top-right',
    };

    setToasts((prev) => [...prev, nextToast]);
    return id;
  };

  const value = useMemo(() => ({ toast: addToast, dismissToast }), []);

  return (
    <AdminToastContext.Provider value={value}>
      {children}
      <div className="admin-toast-viewport" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <AdminToast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            duration={toast.duration}
            position={toast.position}
            onClose={() => dismissToast(toast.id)}
          />
        ))}
      </div>
    </AdminToastContext.Provider>
  );
}

export function useAdminToast() {
  const context = useContext(AdminToastContext);
  if (!context) {
    throw new Error('useAdminToast must be used within an AdminToastProvider');
  }
  return context;
}

export default AdminToastContext;
