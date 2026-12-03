import { useCallback, useEffect, useMemo, useState } from 'react';
import adminService from '../../../services/adminService';
import { mapUserToCustomer, normalizePhoneNumber } from '../../pages/Customers/customersMapper';
import { paginateItems } from '../../utils/tableActions';

const avatarColors = [
  '#2563eb', '#24eddc', '#fb0b0b', '#f47575', '#ffa845',
  '#46ffc4', '#bfbcf6', '#eb76c4', '#6af163', '#d3eb38',
  '#83e1f9', '#9333ea'
];

const getAvatarColor = (name) => {
  if (!name) return '#6c757d';
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarColors[Math.abs(hash) % avatarColors.length];
};

const lightenColor = (hex, percent) => {
  const normalized = hex.replace('#', '');
  const value = normalized.length === 3 ? normalized.split('').map((char) => char + char).join('') : normalized;
  const number = parseInt(value, 16);

  let red = (number >> 16) & 255;
  let green = (number >> 8) & 255;
  let blue = number & 255;

  const step = percent / 100;
  red = Math.round(red + (255 - red) * step);
  green = Math.round(green + (255 - green) * step);
  blue = Math.round(blue + (255 - blue) * step);

  return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
};

export function useCustomers() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('all');
  const [sortBy, setSortBy] = useState('joined_desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminService.getUsers(0, 100);
      const users = Array.isArray(response?.items) ? response.items : [];
      setCustomers(users.map(mapUserToCustomer));
    } catch (err) {
      console.error('Erreur chargement clients:', err);
      setError('Impossible de charger les clients depuis le backend');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const filteredCustomers = useMemo(() => {
    let filtered = [...customers];

    if (filterStatus !== 'all') {
      filtered = filtered.filter((customer) => customer.status === filterStatus);
    }

    if (filterDate !== 'all') {
      const now = new Date();
      switch (filterDate) {
        case 'today':
          filtered = filtered.filter((customer) => new Date(customer.joined).toDateString() === now.toDateString());
          break;
        case 'week':
        {
          const weekAgo = new Date(now);
          weekAgo.setDate(now.getDate() - 7);
          filtered = filtered.filter((customer) => new Date(customer.joined) >= weekAgo);
          break;
        }
        case 'month':
        {
          const monthAgo = new Date(now);
          monthAgo.setMonth(now.getMonth() - 1);
          filtered = filtered.filter((customer) => new Date(customer.joined) >= monthAgo);
          break;
        }
        default:
          break;
      }
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter((customer) =>
        customer.name?.toLowerCase().includes(term)
        || customer.email?.toLowerCase().includes(term)
        || customer.phone?.includes(term)
        || customer.address?.toLowerCase().includes(term)
        || customer.city?.toLowerCase().includes(term)
      );
    }

    const direction = sortBy.endsWith('desc') ? -1 : 1;
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name_asc':
        case 'name_desc':
          return direction * (a.name || '').localeCompare(b.name || '');
        case 'orders_asc':
        case 'orders_desc':
          return direction * ((Number(a.orders) || 0) - (Number(b.orders) || 0));
        case 'spent_asc':
        case 'spent_desc': {
          const aSpent = parseFloat(String(a.spent || '0').replace(/[^\d.-]/g, '')) || 0;
          const bSpent = parseFloat(String(b.spent || '0').replace(/[^\d.-]/g, '')) || 0;
          return direction * (aSpent - bSpent);
        }
        case 'joined_asc':
        case 'joined_desc':
        default: {
          const aDate = new Date(a.joined).getTime();
          const bDate = new Date(b.joined).getTime();
          return direction * (aDate - bDate);
        }
      }
    });

    return filtered;
  }, [customers, filterStatus, filterDate, sortBy, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterDate, sortBy, searchTerm, pageSize]);

  const pagination = useMemo(() => paginateItems(filteredCustomers, currentPage, pageSize), [filteredCustomers, currentPage, pageSize]);

  const toggleSelectCustomer = useCallback((id) => {
    setSelectedCustomers((prev) => (prev.includes(id) ? prev.filter((customerId) => customerId !== id) : [...prev, id]));
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectAll((prev) => !prev);
  }, []);

  useEffect(() => {
    if (selectAll) {
      setSelectedCustomers(pagination.items.map((customer) => customer.id));
    } else {
      setSelectedCustomers([]);
    }
  }, [selectAll, pagination.items]);

  const getAvatarStyle = useCallback((name) => {
    const baseColor = getAvatarColor(name);
    const highlightColor = lightenColor(baseColor, 18);
    return { background: `linear-gradient(135deg, ${baseColor} 0%, ${highlightColor} 100%)` };
  }, []);

  const getInitials = useCallback((name) => {
    if (!name) return '?';
    const parts = String(name).trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  }, []);

  return {
    filterStatus,
    setFilterStatus,
    filterDate,
    setFilterDate,
    sortBy,
    setSortBy,
    searchTerm,
    setSearchTerm,
    customers,
    setCustomers,
    loading,
    error,
    setError,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    selectedCustomers,
    setSelectedCustomers,
    selectAll,
    setSelectAll,
    showFilters,
    setShowFilters,
    feedback,
    setFeedback,
    filteredCustomers,
    pagination,
    loadCustomers,
    toggleSelectCustomer,
    toggleSelectAll,
    getAvatarStyle,
    getInitials,
    normalizePhoneNumber,
  };
}

export default useCustomers;
