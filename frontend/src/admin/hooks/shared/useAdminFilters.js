// src/admin/hooks/useAdminFilters.js
import { useState, useCallback, useMemo } from 'react';

export function useAdminFilters(initialFilters = {}) {
  const [filters, setFilters] = useState(initialFilters);
  const [activeFilters, setActiveFilters] = useState({});

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
    setActiveFilters({});
  }, [initialFilters]);

  const applyFilters = useCallback(() => {
    setActiveFilters(filters);
  }, [filters]);

  const clearFilter = useCallback((key) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
    setActiveFilters(prev => {
      const newActive = { ...prev };
      delete newActive[key];
      return newActive;
    });
  }, []);

  const isFilterActive = useCallback((key) => {
    return activeFilters[key] !== undefined && activeFilters[key] !== '' && activeFilters[key] !== null;
  }, [activeFilters]);

  const activeCount = useMemo(() => {
    return Object.keys(activeFilters).filter(key => {
      const value = activeFilters[key];
      return value !== '' && value !== null && value !== undefined;
    }).length;
  }, [activeFilters]);

  return {
    filters,
    activeFilters,
    updateFilter,
    resetFilters,
    applyFilters,
    clearFilter,
    isFilterActive,
    activeCount
  };
}

export default useAdminFilters;