import { useCallback, useEffect, useMemo, useState } from 'react';
import adminService from '../../../services/adminService';
import { mapCategoryToRow } from '../../pages/Categories/categoriesMapper';
import { paginateItems } from '../../utils/tableActions';

export function useCategories() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getCategories?.() ?? [];
      const rawItems = Array.isArray(response) ? response : Array.isArray(response?.items) ? response.items : [];
      setCategories(rawItems.map(cat => mapCategoryToRow(cat, rawItems)));
    } catch (err) {
      console.error('Erreur chargement catégories:', err);
      setError(err.message || 'Impossible de charger les catégories');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const filteredCategories = useMemo(() => categories.filter((category) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = (category?.name || '').toLowerCase().includes(term)
      || (category?.slug || '').toLowerCase().includes(term)
      || (category?.description || '').toLowerCase().includes(term);
    const matchesStatus = filterStatus === 'all'
      || (filterStatus === 'active' && category?.active === true)
      || (filterStatus === 'inactive' && category?.active === false);

    return matchesSearch && matchesStatus;
  }), [categories, searchTerm, filterStatus]);

  const pagination = useMemo(() => paginateItems(filteredCategories, currentPage, pageSize), [filteredCategories, currentPage, pageSize]);

  return {
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    categories,
    setCategories,
    loading,
    error,
    filteredCategories,
    pagination,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    loadCategories,
  };
}

export default useCategories;
