// src/admin/hooks/coupons/useCoupons.js
import { useCallback, useMemo, useState } from 'react';
import adminService from '../../../services/adminService';

export function useCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const loadCoupons = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminService.getCoupons();
      const list = Array.isArray(res) ? res : Array.isArray(res?.items) ? res.items : [];
      setCoupons(list);
    } catch (err) {
      setError(err?.message || 'Impossible de charger les coupons');
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredCoupons = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return coupons.filter((coupon) => {
      const matchesSearch =
        !q ||
        String(coupon.code || '').toLowerCase().includes(q) ||
        String(coupon.description || '').toLowerCase().includes(q);
      const matchesType = filterType === 'all' || coupon.type === filterType;
      const isActive = coupon.active !== false;
      const matchesStatus =
        filterStatus === 'all' ||
        (filterStatus === 'active' && isActive) ||
        (filterStatus === 'inactive' && !isActive);
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [coupons, searchTerm, filterType, filterStatus]);

  const totalItems = filteredCoupons.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredCoupons.slice(start, start + pageSize);
  }, [filteredCoupons, safePage, pageSize]);

  return {
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    filterStatus,
    setFilterStatus,
    coupons,
    setCoupons,
    loading,
    error,
    setError,
    filteredCoupons,
    pagination: {
      totalItems,
      totalPages,
      currentPage: safePage,
      pageSize,
      items: paginatedItems,
    },
    currentPage: safePage,
    setCurrentPage,
    pageSize,
    setPageSize,
    loadCoupons,
  };
}

export default useCoupons;
