import { useCallback, useEffect, useMemo, useState } from 'react';
import adminService from '../../../services/adminService';
import { formatPrice } from '../../../shared/utils/formatters';
import { formatDate } from '../../../shared/utils/dateUtils';
import { paginateItems } from '../../utils/tableActions';

const statusMap = {
  PENDING: 'En attente',
  PROCESSING: 'En préparation',
  SHIPPED: 'Expédiée',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
};

export function useOrders() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [dateRangeStart, setDateRangeStart] = useState('');
  const [dateRangeEnd, setDateRangeEnd] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [archivedCurrentPage, setArchivedCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [showFilters, setShowFilters] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminService.getOrders(0, 100);
      const items = Array.isArray(response?.items) ? response.items : [];

      const mappedOrders = items.map((order) => {
        const statusLabel = statusMap[order.status?.toUpperCase()] || 'En attente';
        return {
          backendId: order.id,
          id: `ORD-${order.id}`,
          customer: order.userName || order.customerName || 'Client inconnu',
          email: order.userEmail || order.email || '-',
          phone: order.phone || order.userPhone || '-',
          address: order.address || order.shippingAddress || '-',
          total: formatPrice(order.total ?? 0),
          status: statusLabel,
          statusKey: order.status?.toUpperCase() || 'PENDING',
          date: order.createdAt ? formatDate(order.createdAt, 'yyyy-MM-dd') : '--',
          items: Array.isArray(order.items) ? order.items.reduce((sum, item) => sum + (item.quantity || 0), 0) : 0,
          payment: order.paymentMethod || 'Carte bancaire',
          paymentStatus: order.paymentStatus || 'Payé',
          tracking: order.trackingNumber || order.tracking || '-',
          raw: order,
        };
      });

      setOrders(mappedOrders);
      setError('');
    } catch (err) {
      console.error('Erreur chargement commandes:', err);
      setError('Impossible de charger les commandes depuis le backend');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const stats = useMemo(() => [
    { title: 'En attente', value: String(orders.filter((order) => order.status === 'En attente').length), icon: null, color: 'blue', subtitle: 'À traiter' },
    { title: 'En préparation', value: String(orders.filter((order) => order.status === 'En préparation').length), icon: null, color: 'purple', subtitle: 'En cours' },
    { title: 'Expédiées', value: String(orders.filter((order) => order.status === 'Expédiée').length), icon: null, color: 'emerald', subtitle: 'En livraison' },
    { title: 'Total', value: String(orders.length), icon: null, color: 'gold', trend: 12.5, subtitle: 'Commandes chargées' },
  ], [orders]);

  const filteredOrders = useMemo(() => {
    let result = orders.filter((order) => {
      const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase())
        || order.customer.toLowerCase().includes(searchTerm.toLowerCase())
        || order.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
      const matchesPayment = filterPayment === 'all' || order.payment === filterPayment;
      
      // Date range filtering
      let matchesDateRange = true;
      if (dateRangeStart && order.raw?.createdAt) {
        const orderDate = new Date(order.raw.createdAt);
        const startDate = new Date(dateRangeStart);
        matchesDateRange = matchesDateRange && orderDate >= startDate;
      }
      if (dateRangeEnd && order.raw?.createdAt) {
        const orderDate = new Date(order.raw.createdAt);
        const endDate = new Date(dateRangeEnd);
        endDate.setHours(23, 59, 59, 999); // Include end date
        matchesDateRange = matchesDateRange && orderDate <= endDate;
      }
      
      return matchesSearch && matchesStatus && matchesPayment && matchesDateRange;
    });

    // Apply sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.raw?.createdAt) - new Date(a.raw?.createdAt);
        case 'date_desc':
          return new Date(a.raw?.createdAt) - new Date(b.raw?.createdAt);
        case 'amount':
          return (a.raw?.total || 0) - (b.raw?.total || 0);
        case 'amount_desc':
          return (b.raw?.total || 0) - (a.raw?.total || 0);
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return 0;
      }
    });

    return result;
  }, [orders, searchTerm, filterStatus, filterPayment, sortBy, dateRangeStart, dateRangeEnd]);

  useEffect(() => {
    setCurrentPage(1);
    setArchivedCurrentPage(1);
  }, [filterStatus, filterPayment, searchTerm, pageSize, sortBy, dateRangeStart, dateRangeEnd]);

  const pagination = useMemo(() => paginateItems(filteredOrders, currentPage, pageSize), [filteredOrders, currentPage, pageSize]);

  // Separate pagination for archived orders
  const activeOrders = useMemo(() => filteredOrders.filter(order => 
    order.status !== 'Livrée' && order.status !== 'Annulée'
  ), [filteredOrders]);

  const archivedOrders = useMemo(() => filteredOrders.filter(order => 
    order.status === 'Livrée' || order.status === 'Annulée'
  ), [filteredOrders]);

  const activePagination = useMemo(() => paginateItems(activeOrders, currentPage, pageSize), [activeOrders, currentPage, pageSize]);
  const archivedPagination = useMemo(() => paginateItems(archivedOrders, archivedCurrentPage, pageSize), [archivedOrders, archivedCurrentPage, pageSize]);

  // Archive-specific statistics
  const archiveStats = useMemo(() => [
    { title: 'Livrées', value: String(archivedOrders.filter((order) => order.status === 'Livrée').length), icon: null, color: 'emerald', subtitle: 'Commandes livrées' },
    { title: 'Annulées', value: String(archivedOrders.filter((order) => order.status === 'Annulée').length), icon: null, color: 'red', subtitle: 'Commandes annulées' },
    { title: 'Total Archives', value: String(archivedOrders.length), icon: null, color: 'gold', subtitle: 'Commandes archivées' },
  ], [archivedOrders]);

  const toggleFilters = useCallback(() => setShowFilters((prev) => !prev), []);

  return {
    filterStatus,
    setFilterStatus,
    filterPayment,
    setFilterPayment,
    searchTerm,
    setSearchTerm,
    sortBy,
    setSortBy,
    dateRangeStart,
    setDateRangeStart,
    dateRangeEnd,
    setDateRangeEnd,
    orders,
    setOrders,
    loading,
    error,
    setError,
    currentPage,
    setCurrentPage,
    archivedCurrentPage,
    setArchivedCurrentPage,
    pageSize,
    setPageSize,
    stats,
    archiveStats,
    filteredOrders,
    activeOrders,
    archivedOrders,
    pagination,
    activePagination,
    archivedPagination,
    showFilters,
    toggleFilters,
    loadOrders,
  };
}

export default useOrders;
