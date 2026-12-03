import { useCallback, useEffect, useMemo, useState } from 'react';
import adminService from '../../../services/adminService';
import { paginateItems } from '../../utils/tableActions';

export function useReviews() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [showFilters, setShowFilters] = useState(false);

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminService.getReviews(0, 100, { status: '' });
      const items = (response?.items || []).map((review) => ({
        id: review.id,
        product: review.productName || review.product?.name || 'Produit',
        author: review.userName || review.userEmail || review.user?.name || 'Client',
        rating: review.rating ?? 0,
        comment: review.comment || review.content || 'Aucun commentaire',
        date: review.createdAt ? new Date(review.createdAt).toLocaleDateString('fr-FR') : '—',
        status: review.approved ? 'Approuvé' : review.reported ? 'Signalé' : 'En attente',
        helpful: review.helpful ?? review.likes ?? 0,
        avatar: (review.userName || review.userEmail || review.user?.name || 'C').charAt(0).toUpperCase(),
        raw: review,
      }));
      setReviews(items);
    } catch (error) {
      console.error(error);
      setFeedback({ type: 'error', message: 'Impossible de charger les avis.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (!feedback.message) return undefined;
    const timer = window.setTimeout(() => {
      setFeedback({ type: '', message: '' });
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [feedback.message]);

  const filteredReviews = useMemo(() => reviews.filter((review) => {
    const matchesSearch = review.product.toLowerCase().includes(searchTerm.toLowerCase())
      || review.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || review.status === filterStatus;
    const matchesRating = filterRating === 'all' || review.rating === parseInt(filterRating, 10);
    return matchesSearch && matchesStatus && matchesRating;
  }), [reviews, filterStatus, filterRating, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterRating, searchTerm, pageSize]);

  const pagination = useMemo(() => paginateItems(filteredReviews, currentPage, pageSize), [filteredReviews, currentPage, pageSize]);

  const toggleFilters = useCallback(() => setShowFilters((prev) => !prev), []);

  return {
    filterStatus,
    setFilterStatus,
    filterRating,
    setFilterRating,
    searchTerm,
    setSearchTerm,
    reviews,
    setReviews,
    loading,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    feedback,
    setFeedback,
    showFilters,
    toggleFilters,
    filteredReviews,
    pagination,
    loadReviews,
  };
}

export default useReviews;
