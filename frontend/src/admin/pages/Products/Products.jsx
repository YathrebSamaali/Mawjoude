// src/admin/pages/Products/Products.jsx
import React, { useMemo, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle, Search,
  Package,
  Star, Archive, ShoppingBag, X,
  Copy, MoreVertical, RefreshCw, ChevronDown, Download,
  CheckCircle, Store
} from 'lucide-react';
import { useToast } from '../../../shared/contexts/ToastContext';
import AdminBadge from '../../components/shared/AdminBadge';
import AdminStockBadge from '../../components/shared/AdminStockBadge';
import { getBadgeDisplayText } from '../../../shared/config/badgeConfig';
import adminService from '../../../services/adminService';
import ProductForm from '../../components/products/ProductForm';
import ProductActions from './ProductsActions';
import ProductDetail from './ProductDetail';
import { downloadCsv, downloadExcel, downloadJson } from '../../utils/tableActions';
import { formatPrice } from '../../../shared/utils/formatters';
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminFilterButton from '../../components/shared/AdminFilterButton';
import AdminFilterPanel from '../../components/shared/AdminFilterPanel';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminActionButtons from '../../components/shared/AdminActionButtons';
import AdminPagination from '../../components/shared/AdminPagination';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminNotes from '../../components/shared/AdminNotes';
import AdminStatusSwitch from '../../components/shared/AdminStatusSwitch';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import useProducts from '../../hooks/products/useProducts';
import { useRefresh } from '../../contexts/RefreshContext';
import { useStatusToggle } from '../../hooks/shared/useStatusToggle';
import { clearCachedRequest } from '../../../shared/services/requestCache';
import './Products.css';
import '../../styles/admin-status-toggle.css';

export default function Products() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { refreshKey, triggerRefresh } = useRefresh();
  const { toggleProductStatus, isLoading: isStatusLoading } = useStatusToggle();
  
  const {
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
    pageSize,
    setPageSize,
    products,
    setProducts,
    categories,
    categoryTree,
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
  } = useProducts();

  // Refresh data when refreshKey changes (triggered by top bar refresh button)
  useEffect(() => {
    if (refreshKey > 0) {
      loadData({ force: true });
    }
  }, [refreshKey, loadData]);

  const [formError, setFormError] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const { toast } = useToast();
  const [actionProductId, setActionProductId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingProduct, setPendingProduct] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const resolveProductImageUrl = (product) => {
    if (product.image) {
      return product.image.startsWith('http://') || product.image.startsWith('https://') || product.image.startsWith('/')
        ? product.image
        : `/${product.image}`;
    }
    const urls = normalizeProductImageSources(product.images);
    return urls.length > 0 ? urls[0] : null;
  };

  // ===== COMPOSANTS UI =====
  const getStatusBadge = () => null;

  const getStockBadge = (product) => {
    return <AdminStockBadge stock={product.stock} stockStatus={product.stockStatus} minStock={10} />;
  };

  const getRatingStars = (rating) => (
    <div className="rating-stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={14} className={star <= rating ? 'star-filled' : 'star-empty'} />
      ))}
      <span className="rating-value">{rating}</span>
    </div>
  );

  const getBadgeDisplay = (product) => {
    const badge = product.badge?.toString().trim();
    
    if (!badge) {
      return <span className="badge badge-none">{t('products.none')}</span>;
    }

    // Handle percentage discount badges (e.g., "-20%", "-35%")
    if (badge.includes('%')) {
      return <span className="badge badge-promotion">{badge}</span>;
    }

    // Normalize badge text for comparison
    const normalizedBadge = badge.toLowerCase();

    // Badge configurations with colors matching requirements
    const badgeConfigs = {
      'promotion': { text: product.discountPercentage ? `-${product.discountPercentage}%` : '-', className: 'badge-promotion' },
      'promo': { text: product.discountPercentage ? `-${product.discountPercentage}%` : '-', className: 'badge-promotion' },
      'nouveau': { text: 'Nouveau', className: 'badge-nouveau' },
      'new': { text: 'Nouveau', className: 'badge-nouveau' },
      'populaire': { text: 'Populaire', className: 'badge-populaire' },
      'popular': { text: 'Populaire', className: 'badge-populaire' },
      'meilleure vente': { text: 'Meilleure vente', className: 'badge-meilleure-vente' },
      'bestseller': { text: 'Meilleure vente', className: 'badge-meilleure-vente' },
      'best seller': { text: 'Meilleure vente', className: 'badge-meilleure-vente' },
      'exclusif': { text: 'Exclusif', className: 'badge-exclusif' },
      'exclusivité': { text: 'Exclusif', className: 'badge-exclusif' },
      'exclusive': { text: 'Exclusif', className: 'badge-exclusif' },
      'édition limitée': { text: 'Édition limitée', className: 'badge-edition-limitee' },
      'nouvelle collection': { text: 'Nouvelle collection', className: 'badge-edition-limitee' },
      'limited edition': { text: 'Édition limitée', className: 'badge-edition-limitee' },
    };

    const normalizedText = badge.toLowerCase().trim();
    const displayText = getBadgeDisplayText(normalizedText);

    return (
      <AdminBadge badgeText={displayText} customColor={product.badgeColor}>
        {displayText}
      </AdminBadge>
    );
  };

  // ===== GESTION DU FORMULAIRE =====
  const closeProductModal = () => {
    setShowProductModal(false);
    setEditingProduct(null);
    setFormError('');
  };

  const handleProductSubmit = async (payload) => {
    try {
      setFormLoading(true);
      
      // Convert price to number for backend BigDecimal compatibility
      const priceValue = Number(payload.price);
      
      const productPayload = {
        name: payload.name?.toString().trim(),
        brand: payload.brand?.toString().trim() || '',
        description: payload.description || '',
        detailedDescription: payload.detailedDescription || '',
        price: priceValue,
        promotionPrice: payload.promotionPrice ? Number(payload.promotionPrice) : undefined,
        stock: Number(payload.stock) || 0,
        categoryId: (payload.categoryId && Number(payload.categoryId) > 0) ? Number(payload.categoryId) : undefined,
        sku: payload.sku?.toString().trim() || '',
        isAvailable: payload.status === 'Actif',
        tags: payload.tags ? payload.tags.split(',').map((tag) => tag.trim()).filter(Boolean) : undefined,
        badge: payload.badge?.toString().trim() || undefined,
        badgeColor: payload.badgeColor?.toString().trim() || undefined,
      };

      // Ensure backend-required fields like `slug` are present (generate from name)
      const slugify = (str) => {
        if (!str) return '';
        return str.toString()
          .normalize('NFKD')
          .replace(/\p{Diacritic}/gu, '')
          .replace(/[^a-zA-Z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .toLowerCase();
      };
      
      // Add timestamp to slug to ensure uniqueness
      const baseSlug = slugify(productPayload.name) || 'product';
      const timestamp = Date.now().toString(36);
      productPayload.slug = `${baseSlug}-${timestamp}`;
      
      // For new products, always auto-generate SKU to ensure uniqueness
      // Only use provided SKU if editing an existing product
      if (!editingProduct) {
        const baseSku = slugify(productPayload.name).toUpperCase() || 'PRODUCT';
        productPayload.sku = `SKU-${baseSku}-${timestamp}`;
      } else if (!productPayload.sku) {
        // When editing, only generate if SKU is empty
        const baseSku = slugify(productPayload.name).toUpperCase() || 'PRODUCT';
        productPayload.sku = `SKU-${baseSku}-${timestamp}`;
      }

      // Remove undefined fields to avoid validation errors
      Object.keys(productPayload).forEach(key => {
        if (productPayload[key] === undefined) {
          delete productPayload[key];
        }
      });

      // Debug: log the payload sent to the admin API
      console.debug('Submitting product payload to adminService.createProduct/updateProduct:', productPayload);

      // Client-side guard: ensure required fields are present after trimming
      if (!productPayload.name) {
        setFormError(t('products.errorName'));
        setFormLoading(false);
        return;
      }
      if (!productPayload.brand) {
        setFormError(t('products.errorBrand'));
        setFormLoading(false);
        return;
      }
      if (!productPayload.sku) {
        setFormError(t('products.errorSku'));
        setFormLoading(false);
        return;
      }

      let savedProduct = null;
      if (editingProduct) {
        savedProduct = await adminService.updateProduct(editingProduct.backendId, productPayload);
        clearCachedRequest('admin:products');
      } else {
        savedProduct = await adminService.createProduct(productPayload);
      }

      // Upload des images avec useProductImages
      const files = payload.imageFiles || (payload.imageFile ? [payload.imageFile] : []);
      const primaryIndex = payload.primaryImageIndex || 0;
      if (files.length && savedProduct?.id) {
        // Upload manuel temporaire - sera migré vers useProductImages
        for (let i = 0; i < files.length; i += 1) {
          const file = files[i];
          const isPrimary = i === primaryIndex;
          try {
            await adminService.uploadProductImage(savedProduct.id, file, isPrimary);
          } catch (upErr) {
            console.error('Erreur upload d\'image pour', file.name, upErr);
            // Don't fail the entire product creation if image upload fails
          }
        }
      }

      // Create promotion if promotion dates are provided
      if (payload.promotionStartDate && payload.promotionEndDate && payload.discountPercentage) {
        try {
          const toApiDateTime = (value) => {
            if (!value) return null;
            const date = value instanceof Date ? value : new Date(value);
            if (isNaN(date.getTime())) return value;
            const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
            return localDate.toISOString().slice(0, 19);
          };

          const promotionPayload = {
            productId: savedProduct.id,
            discountPercent: Number(payload.discountPercentage),
            discountAmount: undefined,
            description: `Promotion sur ${productPayload.name}`,
            startDate: toApiDateTime(payload.promotionStartDate),
            endDate: toApiDateTime(payload.promotionEndDate),
            active: true
          };

          await adminService.createPromotion(promotionPayload);
          console.log('Promotion créée automatiquement pour le produit:', savedProduct.id);
        } catch (promoErr) {
          console.error('Erreur création automatique de la promotion:', promoErr);
          // Don't fail the product creation if promotion creation fails
        }
      }

      await loadData({ force: true });
      closeProductModal();
      setFormError('');
      toast(editingProduct ? t('products.successUpdated') : t('products.successCreated'), 'success');
    } catch (err) {
      // Log full axios error payload if available to help debugging 400 responses
      console.error('Erreur sauvegarde produit:', err, err?.response?.data ?? err?.toJSON?.() ?? null);
      // Surface backend message when present for clearer UI feedback
      const serverMessage = err?.response?.data?.message || err?.message;
      setFormError(serverMessage || t('products.errorSave'));
    } finally {
      setFormLoading(false);
    }
  };

  // ===== ACTIONS SUR LES PRODUITS =====
  const handleViewProduct = (product) => {
    setSelectedProduct(product);
    setShowDetail(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowProductModal(true);
  };

  const handleDuplicateProduct = async (product) => {
    try {
      setFormLoading(true);
      const priceValue = typeof product.priceValue === 'number' ? String(product.priceValue) : 
                         typeof product.price === 'string' ? product.price : 
                         String(Number(product.priceValue ?? product.price ?? 0));
      
      const duplicatePayload = {
        name: `${product.name} (copie)`,
        description: product.description || '',
        price: priceValue,
        promotionPrice: product.promotionPrice ? Number(product.promotionPrice) : undefined,
        stock: Number(product.stock ?? 0),
        categoryId: product.categoryId,
        sku: `${product.sku || 'SKU'}-COPY`,
        isAvailable: true,
        badge: product.badge || undefined,
        badgeColor: product.badgeColor || undefined,
        tags: product.tags || undefined,
      };
      
      const slugify = (str) => {
        if (!str) return '';
        return str.toString()
          .normalize('NFKD')
          .replace(/\p{Diacritic}/gu, '')
          .replace(/[^a-zA-Z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .toLowerCase();
      };
      duplicatePayload.slug = slugify(duplicatePayload.name) || undefined;
      
      // Remove undefined fields
      Object.keys(duplicatePayload).forEach(key => {
        if (duplicatePayload[key] === undefined) {
          delete duplicatePayload[key];
        }
      });
      
      await adminService.createProduct(duplicatePayload);
      await loadData({ force: true });
      setFormError('');
      toast(t('products.successDuplicated'), 'success');
    } catch (err) {
      console.error('Erreur duplication produit:', err);
      const serverMessage = err?.response?.data?.message || err?.message;
      setFormError(serverMessage || t('products.errorDuplicate'));
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleStatus = async (product, shouldActivate) => {
    const onSuccess = (productId, nextAvailability) => {
      setProducts((prevProducts) =>
        prevProducts.map((item) => {
          const itemId = item.backendId ?? item.id;
          if (itemId !== productId) return item;
          const nextStatus = nextAvailability ? (item.stock === 0 ? 'Rupture de stock' : 'Actif') : 'Inactif';
          return { ...item, isAvailable: nextAvailability, status: nextStatus };
        })
      );
      loadData({ force: true });
    };

    await toggleProductStatus(product, shouldActivate, onSuccess);
  };

  const handleArchiveProduct = async (product) => {
    try {
      const priceValue = typeof product.priceValue === 'number' ? String(product.priceValue) : 
                         typeof product.price === 'string' ? product.price : 
                         String(Number(product.priceValue ?? product.price ?? 0));
      
      const updatePayload = {
        name: product.name,
        brand: product.brand,
        price: priceValue,
        promotionPrice: product.promotionPrice ? Number(product.promotionPrice) : undefined,
        stock: product.stock,
        categoryId: product.categoryId,
        sku: product.sku,
        isAvailable: false,
        badge: product.badge || undefined,
        badgeColor: product.badgeColor || undefined,
        tags: product.tags || undefined,
      };
      
      // Remove undefined fields
      Object.keys(updatePayload).forEach(key => {
        if (updatePayload[key] === undefined) {
          delete updatePayload[key];
        }
      });
      
      await adminService.updateProduct(product.backendId, updatePayload);
      await loadData({ force: true });
      setFormError('');
      toast(t('products.successArchived'), 'success');
    } catch (err) {
      console.error('Erreur archivage:', err);
      const serverMessage = err?.response?.data?.message || err?.message;
      setFormError(serverMessage || t('products.errorArchive'));
    }
  };

  const handleDelete = (product) => {
    setPendingProduct(product);
    setConfirmOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!pendingProduct) return;
    try {
      setConfirmLoading(true);
      await adminService.deleteProduct(pendingProduct.backendId);
      await loadData({ force: true });
      setFormError('');
      toast(t('products.successDeleted'), 'success');
    } catch (err) {
      console.error('Erreur suppression produit:', err);
      const serverMessage = err?.response?.data?.message || err?.message;
      setFormError(serverMessage || t('products.errorDelete'));
    } finally {
      setConfirmLoading(false);
      setConfirmOpen(false);
      setPendingProduct(null);
    }
  };

  const handleExport = (format) => {
    const rows = filteredProducts.map((product) => ({
      name: product.name,
      sku: product.sku,
      category: product.category,
      subcategory: product.subcategory,
      brand: product.brand,
      price: product.price,
      badge: product.badge || 'Aucun',
      stock: product.stock,
      status: product.status,
      created: product.created,
    }));

    const headers = [
      { key: 'name', label: t('products.name') },
      { key: 'sku', label: 'SKU' },
      { key: 'category', label: t('products.category') },
      { key: 'subcategory', label: t('products.subcategory') },
      { key: 'brand', label: t('products.brand') },
      { key: 'price', label: t('products.price') },
      { key: 'badge', label: t('products.badge') },
      { key: 'stock', label: t('products.stock') },
      { key: 'status', label: t('products.status') },
      { key: 'created', label: t('forms.createdAt') },
    ];

    if (format === 'csv') {
      downloadCsv('produits.csv', rows, headers);
    } else if (format === 'excel') {
      downloadExcel('produits.xls', rows, headers, 'Produits');
    } else if (format === 'json') {
      downloadJson('produits.json', rows);
    } else if (format === 'pdf') {
      console.log('PDF export not yet implemented');
    }
  };

  const refreshProducts = () => {
    toast(t('common.refresh'), 'success');
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  // ===== RENDU =====
  return (
    <div className="products-page">
      {/* ===== HEADER ===== */}
      <AdminHeader
        title={t('products.title')}
        description={t('products.description')}
        icon={ShoppingBag}
        actions={[
          {
            label: t('products.refresh'),
            icon: <RefreshCw size={16} />,
            onClick: refreshProducts,
            className: 'btn-export',
          },
          <AdminExportDropdown
            key="export"
            onExport={handleExport}
            formats={['csv', 'excel', 'json', 'pdf']}
          />,
          {
            label: 'Voir par vendeur',
            icon: <Store size={16} />,
            onClick: () => navigate('/admin/vendors/products'),
            className: 'btn-primary',
          },
        ]}
      />

      {/* Notes Section */}
      <AdminNotes
        warning={t('products.notesWarning')}
        variant="warning"
      />

      {/* ===== TOOLBAR ===== */}
      <AdminToolbar
        searchPlaceholder={t('products.searchPlaceholder')}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterButton={
          <AdminFilterButton
            activeFilterCount={
              (filterCategory !== 'all' ? 1 : 0) +
              (filterSubcategory !== 'all' ? 1 : 0) +
              (filterStatus !== 'all' ? 1 : 0) +
              (filterStock !== 'all' ? 1 : 0) +
              (filterBrand ? 1 : 0)
            }
            onClick={() => setShowFilterPanel(true)}
            isActive={
              filterCategory !== 'all' ||
              filterSubcategory !== 'all' ||
              filterStatus !== 'all' ||
              filterStock !== 'all' ||
              filterBrand
            }
          />
        }
        sortOptions={[
          { value: 'name', label: t('products.sortNameAsc') },
          { value: 'name_desc', label: t('products.sortNameDesc') },
          { value: 'price', label: t('products.sortPriceAsc') },
          { value: 'price_desc', label: t('products.sortPriceDesc') },
          { value: 'stock', label: t('products.sortStock') },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        rightContent={
          <div className="pagination-info">
            <span>{filteredProducts.length} {filteredProducts.length > 1 ? t('products.productCount_plural') : t('products.productCount')}</span>
          </div>
        }
      />

      <AdminFilterPanel
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        onApply={(values) => {
          if (values.category) setFilterCategory(values.category);
          if (values.subcategory) setFilterSubcategory(values.subcategory);
          if (values.status) setFilterStatus(values.status);
          if (values.stock) setFilterStock(values.stock);
          if (values.brand) setFilterBrand(values.brand);
        }}
        onReset={() => {
          setFilterCategory('all');
          setFilterSubcategory('all');
          setFilterStatus('all');
          setFilterStock('all');
          setFilterBrand('');
        }}
        filters={[
          {
            key: 'category',
            label: t('products.category'),
            type: 'select',
            options: categories.map(cat => ({ value: cat.backendId, label: cat.name })),
            placeholder: t('products.allCategories')
          },
          {
            key: 'subcategory',
            label: t('products.subcategory'),
            type: 'select',
            options: subcategoryOptions.map(sub => ({ value: sub.backendId, label: sub.name })),
            placeholder: t('products.allSubcategories')
          },
          {
            key: 'status',
            label: t('products.status'),
            type: 'select',
            options: [
              { value: 'all', label: t('products.allStatuses') },
              { value: 'Actif', label: t('products.active') },
              { value: 'Inactif', label: t('products.inactive') }
            ],
            placeholder: t('products.allStatuses')
          },
          {
            key: 'stock',
            label: t('products.stock'),
            type: 'select',
            options: [
              { value: 'all', label: t('products.allStocks') },
              { value: 'in_stock', label: t('products.inStock') },
              { value: 'low_stock', label: t('products.lowStock') },
              { value: 'over_stock', label: 'Surstock' },
              { value: 'out_of_stock', label: t('products.outOfStock') }
            ],
            placeholder: t('products.allStocks')
          },
          {
            key: 'brand',
            label: t('products.brand'),
            type: 'text',
            placeholder: t('products.searchBrand')
          }
        ]}
        title={t('products.filterProducts')}
      />

      {pageError && (
        <div className="auth-error" style={{ margin: '12px 0', padding: '12px 16px', borderRadius: '8px', background: '#fff5f5', border: '1px solid #fed7d7', color: '#c53030' }}>
          {pageError}
        </div>
      )}
      
      {formError && (
        <div className="form-error-banner" style={{ margin: '12px 0', padding: '12px 16px', borderRadius: '8px', background: '#fff5f5', border: '1px solid #fed7d7', color: '#c53030' }}>
          {formError}
        </div>
      )}

      <AdminConfirmDialog
        isOpen={confirmOpen}
        title={t('products.deleteConfirm')}
        message={`${t('products.deleteMessage')} ${pendingProduct?.name || ''} ?`}
        confirmText={t('products.deleteConfirmText')}
        cancelText={t('products.cancel')}
        variant="danger"
        onConfirm={confirmDeleteProduct}
        onCancel={() => { setConfirmOpen(false); setPendingProduct(null); }}
        loading={confirmLoading}
      />

      {loading && <AdminLoading message={t('products.loading')} />}

      {/* ===== TABLE ===== */}
      <div className="products-table-card">
        <div className="table-wrapper">
          {!loading && (
            <table className="products-table">
              <thead>
                <tr>
                  <th className="col-image">{t('products.image')}</th>
                  <th className="col-name">{t('products.name')}</th>
                  <th className="col-category">{t('products.category')}</th>
                  <th className="col-brand">{t('products.brand')}</th>
                  <th className="col-price">{t('products.price')}</th>
                  <th className="col-badge">{t('products.badge')}</th>
                  <th className="col-promo">{t('products.promoPrice')}</th>
                  <th className="col-stock">{t('products.stock')}</th>
                  <th className="col-status">{t('products.status')}</th>
                  <th className="col-actions actions-header">{t('products.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {pagination.items.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center" style={{ padding: '0' }}>
                      <AdminEmptyState 
                        icon="package"
                        title={t('products.noProducts')}
                        message={t('products.noProductsMessage')}
                      />
                    </td>
                  </tr>
                ) : (
                  pagination.items.map((product) => (
                    <React.Fragment key={product.backendId}>
                      <tr className="product-row">
                        <td className="col-image">
                          <div className="product-avatar">
                            {resolveProductImageUrl(product) ? (
                              <img
                                src={resolveProductImageUrl(product)}
                                alt={product.name}
                                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/placeholder.png'; }}
                              />
                            ) : (
                              <Package size={16} />
                            )}
                          </div>
                        </td>
                        <td className="col-name">
                          <div className="product-name-cell">
                            <p className="product-name" title={product.name}>{product.name}</p>
                            <span className="product-id" title={product.id}>{product.id}</span>
                          </div>
                        </td>
                        <td className="col-category"><span className="product-category">{product.category}</span></td>
                        <td className="col-brand">
                          <span className="product-text-truncate" title={product.brand || ''}>{product.brand}</span>
                        </td>
                        <td className="col-price"><span className="product-price">{product.price}</span></td>
                        <td className="col-badge">{getBadgeDisplay(product)}</td>
                        <td className="col-promo"><span className="product-promo-price">{product.promotionPrice || '_'}</span></td>
                        <td className="col-stock">{getStockBadge(product)}</td>
                        <td className="col-status">
                          <div className="admin-status-cell">
                            <AdminStatusSwitch
                              checked={Boolean(product.isAvailable)}
                              onChange={(checked) => handleToggleStatus(product, checked)}
                              loading={isStatusLoading(product.backendId ?? product.id)}
                              size="sm"
                              ariaLabel={`Activer ou désactiver ${product.name}`}
                            />
                            {getStatusBadge(product.status)}
                          </div>
                        </td>
                        <td className="col-actions">
                          <AdminActionButtons
                            onView={() => handleViewProduct(product)}
                            onEdit={() => handleEditProduct(product)}
                            onDelete={() => handleDelete(product)}
                            showToggleActive={true}
                            onToggleActive={() => handleToggleStatus(product, !product.isAvailable)}
                            isActive={Boolean(product.isAvailable)}
                            showDuplicate={true}
                            onDuplicate={() => handleDuplicateProduct(product)}
                            showArchive={true}
                            onArchive={() => handleArchiveProduct(product)}
                            isArchived={false}
                          />
                        </td>
                      </tr>
                      {actionProductId === product.backendId && (
                        <tr className="product-actions-panel-row" key={`${product.backendId}-actions`}>
                          <td colSpan="10">
                            <ProductActions
                              product={product}
                              onEdit={handleEditProduct}
                              onDelete={handleDelete}
                              onDuplicate={handleDuplicateProduct}
                              onView={handleViewProduct}
                              onArchive={handleArchiveProduct}
                              onToggleStatus={handleToggleStatus}
                            />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* ===== PAGINATION ===== */}
        {!loading && (
          <div className="custom-pagination">
            <div className="page-size-selector">
              <label htmlFor="page-size">{t('products.showing')}</label>
              <select
                id="page-size"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
              <span>{pageSize} {t('products.perPage')}</span>
            </div>
            {pagination.totalPages > 1 && (
              <AdminPagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={setCurrentPage}
                totalItems={filteredProducts.length}
                pageSize={pageSize}
                showInfo
              />
            )}
          </div>
        )}
    </div>

      {/* ===== MODAL PRODUIT ===== */}
      {showProductModal && (
        <div className="modal-backdrop" onClick={closeProductModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{editingProduct ? t('products.editProduct') : t('products.newProduct')}</h3>
                <p>{editingProduct ? t('products.description') : t('products.addProduct')}</p>
              </div>
              <button type="button" className="modal-close-btn" onClick={closeProductModal}>
                <X size={16} />
              </button>
            </div>
            <ProductForm 
              initialData={editingProduct} 
              categories={categoryTree}
              onSubmit={handleProductSubmit} 
              onCancel={closeProductModal} 
              loading={formLoading}
              error={formError}
            />
          </div>
        </div>
      )}

      {/* ===== DRAWER DÉTAIL PRODUIT ===== */}
      {showDetail && selectedProduct && (
        <>
          <div className="drawer-backdrop" onClick={() => setShowDetail(false)} />
          <aside className="subcategory-drawer product-detail-drawer" role="dialog" aria-label="Détails du produit">
            <div className="drawer-header">
              <div>
                <h3>Détails du produit</h3>
                <p>{selectedProduct.name}</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setShowDetail(false)} aria-label="Fermer le panneau">
                <X size={16} />
              </button>
            </div>
            <div className="product-detail-drawer-body">
              <ProductDetail product={selectedProduct} categoryTree={categoryTree} onClose={() => setShowDetail(false)} />
            </div>
          </aside>
        </>
      )}

      {/* ===== STYLES TABLEAU ===== */}
      <style>{`
        .discount-badge-simple {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          box-shadow: 0 2px 4px rgba(239, 68, 68, 0.2);
          display: inline-block;
        }

        .discount-percent {
          display: flex;
          align-items: center;
          gap: 2px;
        }

        .product-promo-price {
          color: #1a1a2e;
          font-size: 15px;
          font-weight: 600;
          display: inline-block;
        }

        .no-discount {
          color: #9ca3af;
          font-size: 14px;
          font-weight: 400;
        }

        /* Badge styles with colors - matching ProductCard exactly */
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          white-space: nowrap;
        }

        .badge-none {
          background: #9ca3af;
          color: white;
        }

        .badge-promotion {
          background: linear-gradient(to right, #ef4444 0%, #dc2626 100%);
          color: white;
          box-shadow: 0 2px 4px rgba(239, 68, 68, 0.2);
        }

        .badge-nouveau {
          background: linear-gradient(to right, #22c55e 0%, #16a34a 100%);
          color: white;
          box-shadow: 0 2px 4px rgba(34, 197, 94, 0.2);
        }

        .badge-populaire {
          background: linear-gradient(to right, #fb923c 0%, #f97316 100%);
          color: white;
          box-shadow: 0 2px 4px rgba(251, 146, 60, 0.2);
        }

        .badge-meilleure-vente {
          background: linear-gradient(to right, #3b82f6 0%, #2563eb 100%);
          color: white;
          box-shadow: 0 2px 4px rgba(59, 130, 246, 0.2);
        }

        .badge-exclusif {
          background: linear-gradient(to right, #1e3a8a 0%, #1e3a8a 100%);
          color: white;
          box-shadow: 0 2px 4px rgba(30, 64, 175, 0.2);
        }

        .badge-edition-limitee {
          background: linear-gradient(to right, #111827 0%, #111827 100%);
          color: white;
          box-shadow: 0 2px 4px rgba(55, 65, 81, 0.2);
        }

        .badge-default {
          background: #9ca3af;
          color: white;
        }
      `}</style>

      {/* ===== STYLES MODAUX ===== */}
      <style>{`
        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          animation: fadeIn 0.2s ease-out;
        }

        .modal-content {
          background: #fff;
          border-radius: 16px;
          max-width: 1200px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          padding: 24px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
        }

        .modal-content.detail-modal {
          max-width: 1000px;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid #e9ecef;
        }

        .modal-header h3 {
          font-size: 20px;
          font-weight: 700;
          color: #1a1a2e;
          margin: 0;
        }

        .modal-header p {
          font-size: 14px;
          color: #6c757d;
          margin: 4px 0 0 0;
        }

        .modal-close-btn {
          background: #ffd200;
          border: none;
          color: #1a1a2e;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 4px;
          transition: all 0.2s ease;
        }

        .modal-close-btn:hover {
          background: #e6bd00;
          color: #1a1a2e;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }

        @media (max-width: 768px) {
          .modal-content {
            padding: 16px;
            max-width: 100%;
          }
        }

        @media (min-width: 769px) and (max-width: 1024px) {
          .modal-content {
            max-width: 95%;
          }
        }
      `}</style>
    </div>
  );
}