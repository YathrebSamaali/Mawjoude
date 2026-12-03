// src/admin/contexts/RefreshContext.jsx
import React, { createContext, useContext, useState, useCallback } from 'react';

const RefreshContext = createContext(null);

export const RefreshProvider = ({ children }) => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const triggerRefresh = useCallback(async (refreshFn) => {
    setIsRefreshing(true);
    setRefreshKey(prev => prev + 1);
    
    if (refreshFn) {
      try {
        await refreshFn();
      } catch (error) {
        console.error('Refresh error:', error);
      }
    }
    
    setIsRefreshing(false);
  }, []);

  return (
    <RefreshContext.Provider value={{ refreshKey, isRefreshing, triggerRefresh }}>
      {children}
    </RefreshContext.Provider>
  );
};

export const useRefresh = () => {
  const context = useContext(RefreshContext);
  if (!context) {
    throw new Error('useRefresh must be used within RefreshProvider');
  }
  return context;
};
