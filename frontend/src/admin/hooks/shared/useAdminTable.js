// src/admin/hooks/useAdminTable.js
import { useState, useMemo, useCallback } from 'react';
import { useAdminPagination } from './useAdminPagination';

export function useAdminTable({
  data = [],
  searchable = false,
  sortable = true,
  pageSize = 10,
  initialSortField = null,
  initialSortDirection = 'asc'
} = {}) {
  // État de recherche
  const [searchTerm, setSearchTerm] = useState('');
  
  // État de tri
  const [sortField, setSortField] = useState(initialSortField);
  const [sortDirection, setSortDirection] = useState(initialSortDirection);

  // Filtrage par recherche
  const filteredData = useMemo(() => {
    if (!searchable || !searchTerm) return data;
    
    return data.filter(row => {
      return Object.values(row).some(value => 
        String(value).toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [data, searchTerm, searchable]);

  // Tri des données
  const sortedData = useMemo(() => {
    if (!sortable || !sortField) return filteredData;
    
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      
      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;
      
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc' 
          ? aVal.localeCompare(bVal) 
          : bVal.localeCompare(aVal);
      }
      
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      
      // Pour les dates
      if (aVal instanceof Date || bVal instanceof Date) {
        const dateA = aVal instanceof Date ? aVal : new Date(aVal);
        const dateB = bVal instanceof Date ? bVal : new Date(bVal);
        return sortDirection === 'asc' 
          ? dateA - dateB 
          : dateB - dateA;
      }
      
      return 0;
    });
  }, [filteredData, sortField, sortDirection, sortable]);

  // Pagination des données triées
  const pagination = useAdminPagination({
    items: sortedData,
    itemsPerPage: pageSize
  });

  // Gestion du tri
  const handleSort = useCallback((field) => {
    if (!sortable) return;
    
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  }, [sortField, sortable]);

  // Reset de la recherche
  const clearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  // Reset du tri
  const resetSort = useCallback(() => {
    setSortField(initialSortField);
    setSortDirection(initialSortDirection);
  }, [initialSortField, initialSortDirection]);

  // Reset complet
  const resetTable = useCallback(() => {
    clearSearch();
    resetSort();
    pagination.resetPagination();
  }, [clearSearch, resetSort, pagination.resetPagination]);

  // Informations de tri
  const sortInfo = useMemo(() => ({
    field: sortField,
    direction: sortDirection,
    isSorted: sortField !== null
  }), [sortField, sortDirection]);

  return {
    // Données
    data: sortedData,
    currentPageItems: pagination.currentPageItems,
    filteredCount: filteredData.length,
    totalCount: data.length,
    
    // État
    searchTerm,
    sortInfo,
    
    // Pagination
    currentPage: pagination.currentPage,
    totalPages: pagination.totalPages,
    paginationInfo: pagination.paginationInfo,
    
    // Actions
    setSearchTerm,
    clearSearch,
    handleSort,
    resetSort,
    resetTable,
    
    // Pagination actions
    goToPage: pagination.goToPage,
    goToPreviousPage: pagination.goToPreviousPage,
    goToNextPage: pagination.goToNextPage,
    goToFirstPage: pagination.goToFirstPage,
    goToLastPage: pagination.goToLastPage,
    setCurrentPage: pagination.setCurrentPage,
  };
}

export default useAdminTable;
