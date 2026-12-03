// src/admin/hooks/useAdminData.js
import { useState, useEffect, useCallback } from 'react';
import adminService from '../../../services/adminService';
import usePagination from '../../shared/hooks/usePagination';

export function useAdminData(endpoint, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const { initialData = null, autoFetch = true, onSuccess, onError } = options;

  // Pagination hook (shared)
  const pagination = usePagination(options.initialPage || 1, options.initialLimit || 10);
  const { page, limit, updateTotal, setLimit, setPage, nextPage, prevPage, goToPage, total, totalPages } = pagination;

  const fetchData = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    setLoading(true);
    setError(null);

    try {
      let result;
      switch(endpoint) {
        case 'stats':
          result = await adminService.getDashboardStats();
          break;
        case 'users':
        case 'customers':
          // API expects 0-based page index; shared hook uses 1-based page
          result = await adminService.getUsers((page - 1) || 0, limit || 10, options.search || '');
          if (result?.total !== undefined) updateTotal(result.total);
          break;
        case 'orders':
          result = await adminService.getOrders((page - 1) || 0, limit || 10, options.status || '');
          if (result?.total !== undefined) updateTotal(result.total);
          break;
        case 'products':
          result = await adminService.getProducts((page - 1) || 0, limit || 10, options.search || '');
          if (result?.total !== undefined) updateTotal(result.total);
          break;
        case 'reviews':
          result = await adminService.getReviews((page - 1) || 0, limit || 10);
          if (result?.total !== undefined) updateTotal(result.total);
          break;
        case 'categories':
          result = await adminService.getCategories((page - 1) || 0, limit || 10);
          if (result?.total !== undefined) updateTotal(result.total);
          break;
        case 'promotions':
          result = await adminService.getPromotions();
          if (result?.total !== undefined) updateTotal(result.total);
          break;
        case 'coupons':
          result = await adminService.getCoupons();
          if (result?.total !== undefined) updateTotal(result.total);
          break;
        default:
          result = await adminService.getDashboardStats();
      }
      setData(result);
      onSuccess?.(result);
    } catch (err) {
      setError(err.message || 'Erreur de chargement');
      onError?.(err);
    } finally {
      setLoading(false);
      if (showRefresh) setRefreshing(false);
    }
  }, [endpoint, options, page, limit]);

  useEffect(() => {
    if (autoFetch) {
      fetchData();
    } else if (initialData) {
      setData(initialData);
      setLoading(false);
    }
  }, [autoFetch, initialData]);

  const refresh = useCallback(() => fetchData(true), [fetchData]);

  return {
    data,
    loading,
    error,
    refreshing,
    refresh,
    fetchData,
    // expose pagination controls
    pagination: {
      page,
      limit,
      total,
      totalPages,
      nextPage,
      prevPage,
      goToPage,
      setLimit,
      setPage,
    }
  };
}

export default useAdminData;