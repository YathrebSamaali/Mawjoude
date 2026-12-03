import { useCallback, useEffect, useMemo, useState } from 'react';
import adminService from '../../../services/adminService';
import realApiService from '../../../services/realApiService';
import { formatPrice } from '../../../shared/utils/formatters';
import { formatDate } from '../../../shared/utils/dateUtils';
import ERR from '../../../shared/constants/errorMessages';
import { getCachedRequest } from '../../../shared/services/requestCache';
import { sortByKey, paginateItems } from '../../utils/tableActions';

const normalizeProductImageSources = (images) => {
  if (!Array.isArray(images)) return [];
  return images
    .map((img) => {
      if (!img) return null;
      if (typeof img === 'string') return img;
      return img.imageUrl || img.url || img.image || null;
    })
    .filter(Boolean)
    .map((url) => (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/') ? url : `/${url}`));
};

export function useProducts() {
  const [hasLoadedInitialData, setHasLoadedInitialData] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterSubcategory, setFilterSubcategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterStock, setFilterStock] = useState('all');
  const [filterBrand, setFilterBrand] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [pageSize, setPageSize] = useState(5);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryTree, setCategoryTree] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const loadData = useCallback(async ({ force = false } = {}) => {
    if (!force && hasLoadedInitialData && products.length > 0 && categoryTree.length > 0) {
      return;
    }

    try {
      setLoading(true);
      const [productsRes, categoriesRes] = await Promise.all([
        getCachedRequest('admin:products', () => adminService.getProducts(0, 100), { force }),
        getCachedRequest('admin:categories-tree', () => realApiService.getCategoryTree(), { force }),
      ]);

      const productList = Array.isArray(productsRes?.items) ? productsRes.items : [];
      const categoryTreeData = Array.isArray(categoriesRes) ? categoriesRes : (Array.isArray(categoriesRes?.items) ? categoriesRes.items : []);
      const categoryList = Array.isArray(categoryTreeData) ? categoryTreeData : [];

      const mappedProducts = productList.map((product) => {
        const isAvailable = product.available ?? product.isAvailable ?? false;
        const priceValue = Number(product.price ?? product.priceValue ?? 0);
        const promotionPriceValue = product.promotionPrice ? Number(product.promotionPrice) : null;
        return {
          id: product.id,
          backendId: product.id,
          name: product.name,
          sku: product.sku || '—',
          stock: product.stock ?? 0,
          stockStatus: product.stockStatus || null,
          priceValue,
          price: formatPrice(priceValue),
          promotionPriceValue,
          promotionPrice: promotionPriceValue ? formatPrice(promotionPriceValue) : null,
          discountPercentage: product.discountPercentage || null,
          category: product.category?.name || product.category || 'Sans catégorie',
          categoryId: product.categoryId ?? product.category?.id,
          subcategory: product.subcategory || product.subCategory || product.subcategoryName || '—',
          brand: product.brand || '—',
          status: isAvailable ? (product.stock === 0 ? 'Rupture de stock' : 'Actif') : 'Inactif',
          isAvailable,
          rating: product.ratingAvg || 0,
          sales: product.ratingCount || 0,
          created: product.createdAt ? formatDate(product.createdAt, 'dd/MM/yyyy') : '--',
          createdDate: product.createdAt ? new Date(product.createdAt) : null,
          description: product.description || '',
          detailedDescription: product.detailedDescription || '',
          images: normalizeProductImageSources(product.images),
          tags: product.tags || [],
          badge: product.badge || null,
          badgeColor: product.badgeColor || null,
        };
      });

      setProducts(mappedProducts);
      setCategoryTree(categoryList);
      setCategoryOptions(categoryList);
      setCategories(['Sans catégorie', ...new Set(categoryList.map((category) => category.name).filter(Boolean))]);
      setPageError('');
      setHasLoadedInitialData(true);
    } catch (err) {
      console.error('Erreur chargement produits:', err);
      setPageError(ERR.PRODUCTS_LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, [categoryTree.length, hasLoadedInitialData, products.length]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredProducts = useMemo(() => products.filter((p) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(searchLower)
      || p.sku.toLowerCase().includes(searchLower)
      || p.id.toString().toLowerCase().includes(searchLower);
    const matchesCategory = filterCategory === 'all' || p.category === filterCategory;
    const matchesSubcategory = filterSubcategory === 'all' || p.subcategory === filterSubcategory;
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchesStock = filterStock === 'all'
      || (filterStock === 'inStock' && p.stock > 0)
      || (filterStock === 'outOfStock' && p.stock === 0);
    const matchesBrand = !filterBrand || p.brand?.toLowerCase().includes(filterBrand.toLowerCase());
    return matchesSearch && matchesCategory && matchesSubcategory && matchesStatus && matchesStock && matchesBrand;
  }), [products, filterCategory, filterSubcategory, filterStatus, filterStock, filterBrand, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterCategory, filterSubcategory, filterStatus, filterStock, filterBrand, searchTerm]);

  const sortedProducts = useMemo(() => {
    if (!['name', 'priceValue', 'stock'].includes(sortBy)) {
      return filteredProducts;
    }
    return sortByKey(filteredProducts, sortBy, sortOrder);
  }, [filteredProducts, sortBy, sortOrder]);

  const subcategoryOptions = useMemo(() => {
    if (filterCategory === 'all') {
      return [...new Set(products.map((item) => item.subcategory).filter(Boolean))];
    }

    const selectedCategory = categoryTree.find((category) => category.name === filterCategory);
    if (!selectedCategory) {
      return [];
    }

    return [...new Set((selectedCategory.subCategories || []).map((sub) => sub.name).filter(Boolean))];
  }, [filterCategory, categoryTree, products]);

  useEffect(() => {
    if (filterCategory !== 'all' && filterSubcategory !== 'all' && !subcategoryOptions.includes(filterSubcategory)) {
      setFilterSubcategory('all');
    }
  }, [filterCategory, filterSubcategory, subcategoryOptions]);

  const pagination = useMemo(() => paginateItems(sortedProducts, currentPage, pageSize), [sortedProducts, currentPage, pageSize]);

  const toggleFilters = useCallback(() => setShowFilters((prev) => !prev), []);

  return {
    hasLoadedInitialData,
    filterCategory,
    setFilterCategory,
    filterSubcategory,
    setFilterSubcategory,
    filterStatus,
    setFilterStatus,
    filterStock,
    setFilterStock,
    filterBrand,
    setFilterBrand,
    searchTerm,
    setSearchTerm,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    pageSize,
    setPageSize,
    products,
    setProducts,
    categories,
    categoryTree,
    categoryOptions,
    loading,
    pageError,
    currentPage,
    setCurrentPage,
    filteredProducts,
    sortedProducts,
    subcategoryOptions,
    pagination,
    showFilters,
    toggleFilters,
    loadData,
    normalizeProductImageSources,
  };
}

export default useProducts;
