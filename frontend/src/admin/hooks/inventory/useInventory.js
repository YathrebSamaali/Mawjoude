import { useCallback, useEffect, useMemo, useState } from 'react';
import adminService from '../../../services/adminService';
import { formatCurrency, getInventoryStatus } from '../../utils/adminFormatters';
import { paginateItems } from '../../utils/tableActions';

export function useInventory() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const loadInventory = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminService.getProducts(0, 100);
      const items = (response?.items || []).map((product) => ({
        id: product.id,
        product: product.name,
        category: product.category || 'Autres',
        quantity: product.stock ?? 0,
        stockStatus: product.stockStatus || null,
        minStock: 5,
        maxStock: Math.max(product.stock ?? 0, 20),
        status: getInventoryStatus(product.stock ?? 0, 5, Math.max(product.stock ?? 0, 20)),
        location: 'Entrepôt principal',
        lastUpdated: product.updatedAt ? new Date(product.updatedAt).toLocaleDateString('fr-FR') : '—',
        value: formatCurrency((product.price ?? 0) * Math.max(product.stock ?? 0, 1)),
        active: product.status === 'ACTIVE' || product.status === 'active',
        imageUrl: product.imageUrl || product.image || (product.images && product.images.length > 0 ? product.images[0] : null),
        raw: product,
      }));
      setInventory(items);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const filteredItems = useMemo(() => inventory.filter((item) => {
    const matchesSearch = String(item.product).toLowerCase().includes(searchTerm.toLowerCase())
      || String(item.id).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  }), [inventory, searchTerm, filterStatus, filterCategory]);

  const categories = useMemo(() => ['Toutes', ...(new Set(inventory.map((item) => item.category)))], [inventory]);
  const pagination = useMemo(() => paginateItems(filteredItems, currentPage, pageSize), [filteredItems, currentPage, pageSize]);

  return {
    filterStatus,
    setFilterStatus,
    filterCategory,
    setFilterCategory,
    searchTerm,
    setSearchTerm,
    viewMode,
    setViewMode,
    inventory,
    setInventory,
    loading,
    filteredItems,
    categories,
    pagination,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    loadInventory,
  };
}

export default useInventory;
