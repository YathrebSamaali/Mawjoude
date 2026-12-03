import { useCallback, useEffect, useMemo, useState } from 'react';
import adminService from '../../../services/adminService';
import { formatPrice } from '../../../shared/utils/formatters';
import { paginateItems } from '../../utils/tableActions';

const mapPromotionToDisplay = (promo) => {
  const isPercentage = promo?.discountPercent !== null && promo?.discountPercent !== undefined;
  const discountValue = isPercentage
    ? `${promo.discountPercent}%`
    : promo?.discountAmount ? formatPrice(promo.discountAmount) : '—';

  let status = 'Actif';
  if (!promo.active) {
    status = 'Inactif';
  } else if (promo.endDate && new Date(promo.endDate) < new Date()) {
    status = 'Expiré';
  } else if (promo.startDate && new Date(promo.startDate) > new Date()) {
    status = 'Planifié';
  }

  return {
    id: promo.id,
    _raw: promo,
    productId: promo.productId,
    productName: promo.productName || `Produit #${promo.productId}`,
    code: `PROMO-${promo.productId}`,
    type: isPercentage ? 'percentage' : 'fixed',
    value: discountValue,
    discountPercent: promo.discountPercent,
    discountAmount: promo.discountAmount,
    description: promo.description || '',
    startDate: promo.startDate ? new Date(promo.startDate).toLocaleDateString('fr-FR') : '—',
    endDate: promo.endDate ? new Date(promo.endDate).toLocaleDateString('fr-FR') : '—',
    startDateRaw: promo.startDate,
    endDateRaw: promo.endDate,
    status,
    active: promo.active,
    image: '/assets/images/img2.jpg'
  };
};

const toInputDateTime = (value) => {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60000);
  return localDate.toISOString().slice(0, 16);
};

const toApiDateTime = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return value;
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 19);
};

export function usePromotions() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);

  const loadPromotions = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await adminService.getPromotions();
      const rawItems = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
      setPromotions(rawItems.map(mapPromotionToDisplay));
    } catch (err) {
      console.error('Erreur chargement promotions:', err);
      setPromotions([]);
      setError(err.message || 'Impossible de charger les promotions. Vérifiez que le backend est démarré.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const data = await adminService.getProducts(0, 1000);
      const rawItems = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
      setProducts(rawItems);
    } catch (err) {
      console.error('Erreur chargement produits:', err);
      setProducts([]);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPromotions();
    loadProducts();
  }, [loadPromotions, loadProducts]);

  const filteredPromotions = useMemo(() => promotions.filter((promotion) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = promotion.productName.toLowerCase().includes(term) || promotion.description.toLowerCase().includes(term);
    const matchesStatus = filterStatus === 'all' || promotion.status === filterStatus;
    const matchesType = filterType === 'all' || promotion.type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  }), [promotions, searchTerm, filterStatus, filterType]);

  const pagination = useMemo(() => paginateItems(filteredPromotions, currentPage, 10), [filteredPromotions, currentPage]);

  return {
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    filterType,
    setFilterType,
    promotions,
    setPromotions,
    loading,
    setLoading,
    error,
    setError,
    filteredPromotions,
    pagination,
    currentPage,
    setCurrentPage,
    loadPromotions,
    toInputDateTime,
    toApiDateTime,
    products,
    productsLoading,
    loadProducts,
  };
}

export default usePromotions;
