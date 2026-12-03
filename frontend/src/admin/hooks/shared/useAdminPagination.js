// src/admin/hooks/useAdminPagination.js
import { useState, useMemo, useCallback } from 'react';

export function useAdminPagination({
  items = [],
  itemsPerPage = 5,
  initialPage = 1
} = {}) {
  const [currentPage, setCurrentPage] = useState(initialPage);

  // Calculer le nombre total de pages
  const totalPages = useMemo(() => {
    return Math.ceil(items.length / itemsPerPage) || 1;
  }, [items.length, itemsPerPage]);

  // Calculer les indices de la page courante
  const { startIndex, endIndex } = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = Math.min(start + itemsPerPage, items.length);
    return { startIndex: start, endIndex: end };
  }, [currentPage, itemsPerPage, items.length]);

  // Obtenir les éléments de la page courante
  const currentPageItems = useMemo(() => {
    return items.slice(startIndex, endIndex);
  }, [items, startIndex, endIndex]);

  // Navigation vers une page spécifique
  const goToPage = useCallback((page) => {
    const pageNumber = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(pageNumber);
  }, [totalPages]);

  // Aller à la page précédente
  const goToPreviousPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  }, []);

  // Aller à la page suivante
  const goToNextPage = useCallback(() => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  }, [totalPages]);

  // Aller à la première page
  const goToFirstPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  // Aller à la dernière page
  const goToLastPage = useCallback(() => {
    setCurrentPage(totalPages);
  }, [totalPages]);

  // Réinitialiser à la première page
  const resetPagination = useCallback(() => {
    setCurrentPage(1);
  }, []);

  // Obtenir les informations de pagination
  const paginationInfo = useMemo(() => {
    return {
      currentPage,
      totalPages,
      itemsPerPage,
      totalItems: items.length,
      startIndex,
      endIndex,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    };
  }, [currentPage, totalPages, itemsPerPage, items.length, startIndex, endIndex]);

  return {
    // État
    currentPage,
    currentPageItems,
    totalPages,
    
    // Navigation
    goToPage,
    goToPreviousPage,
    goToNextPage,
    goToFirstPage,
    goToLastPage,
    resetPagination,
    
    // Informations
    paginationInfo,
    
    // Setter
    setCurrentPage,
  };
}

export default useAdminPagination;
