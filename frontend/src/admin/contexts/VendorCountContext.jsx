import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE_URL } from '../../shared/config/api';

const VendorCountContext = createContext();

export const useVendorCount = () => {
  const context = useContext(VendorCountContext);
  if (!context) {
    throw new Error('useVendorCount must be used within a VendorCountProvider');
  }
  return context;
};

export const VendorCountProvider = ({ children }) => {
  const [pendingVendorCount, setPendingVendorCount] = useState(0);
  const fetchPendingVendorCount = async () => {
    try {
      const token = localStorage.getItem('auth.admin.token');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/api/admin/vendors/pending?page=0&size=1`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (response.ok) {
        setPendingVendorCount(data.data.totalElements || 0);
      }
    } catch (err) {
      console.error('Error fetching pending vendor count:', err);
    }
  };

  useEffect(() => {
    fetchPendingVendorCount();
  }, []);

  const refreshVendorCount = () => {
    fetchPendingVendorCount();
  };

  return (
    <VendorCountContext.Provider value={{ pendingVendorCount, refreshVendorCount }}>
      {children}
    </VendorCountContext.Provider>
  );
};
