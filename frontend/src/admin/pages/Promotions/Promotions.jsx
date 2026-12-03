// src/admin/pages/Promotions/Promotions.jsx
import React, { useEffect, useState } from 'react';
import { 
  Gift, Plus, Search,
  Download, Calendar, Clock, Tag,
  CheckCircle, XCircle, Copy, Percent, DollarSign,
  RefreshCw, X
} from 'lucide-react';
import { useToast } from '../../../shared/contexts/ToastContext';
import adminService from '../../../services/adminService';
import { downloadCsv } from '../../utils/tableActions';
import AdminPagination from '../../components/shared/AdminPagination';
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminFilterButton from '../../components/shared/AdminFilterButton';
import AdminFilterPanel from '../../components/shared/AdminFilterPanel';
import AdminActionButtons from '../../components/shared/AdminActionButtons';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminStatusSwitch from '../../components/shared/AdminStatusSwitch';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import './Promotions.css';
import '../../styles/admin-status-toggle.css';
import usePromotions from '../../hooks/promotions/usePromotions';
import { useStatusToggle } from '../../hooks/shared/useStatusToggle';

export default function Promotions() {
  const { toggleStatus, isLoading: isStatusLoading } = useStatusToggle();
  
  const {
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
    pageSize,
    setPageSize,
    loadPromotions,
    toInputDateTime,
    toApiDateTime,
    products,
    productsLoading,
    loadProducts,
  } = usePromotions();

  // ===== ÉTATS =====
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create', 'edit', 'view'
  const [editingPromotion, setEditingPromotion] = useState(null);
  const [formError, setFormError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingPromotion, setPendingPromotion] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const { toast } = useToast();
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const refreshPromotions = () => {
    toast('Liste des promotions rafraîchie avec succès', 'success');
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  // Formulaire
  const [formData, setFormData] = useState({
    productId: '',
    discountType: 'percentage',
    discountValue: '',
    description: '',
    startDate: '',
    endDate: '',
    active: true
  });

  useEffect(() => {
    loadPromotions();
  }, [loadPromotions]);

  // ============================================
  // FORMULAIRE
  // ============================================
  const getInitialFormData = (promotion = null) => {
    const raw = promotion?._raw || {};
    const isFixed = raw?.discountAmount != null && raw?.discountAmount !== '';

    return {
      productId: raw?.productId ?? promotion?.productId ?? '',
      discountType: isFixed ? 'fixed' : 'percentage',
      discountValue: isFixed ? raw.discountAmount : raw.discountPercent,
      description: raw?.description ?? promotion?.description ?? '',
      startDate: toInputDateTime(raw?.startDate),
      endDate: toInputDateTime(raw?.endDate),
      active: raw?.active !== undefined ? raw.active : true
    };
  };

  // ============================================
  // MODAL
  // ============================================
  const openCreateModal = () => {
    setModalMode('create');
    setEditingPromotion(null);
    setFormError('');
    setFormData(getInitialFormData());
    setSelectedProduct(null);
    setProductSearchTerm('');
    setShowModal(true);
  };

  const openEditModal = (promotion) => {
    setModalMode('edit');
    setEditingPromotion(promotion);
    setFormError('');
    setFormData(getInitialFormData(promotion));
    // Find and set the selected product
    const product = products.find(p => p.id === promotion.productId);
    setSelectedProduct(product || null);
    setShowModal(true);
  };

  const openViewModal = (promotion) => {
    setModalMode('view');
    setEditingPromotion(promotion);
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingPromotion(null);
    setModalMode('create');
    setFormError('');
    setFormData(getInitialFormData());
    setSelectedProduct(null);
    setProductSearchTerm('');
  };

  // ============================================
  // CRUD
  // ============================================
  const handleSave = async () => {
    setLoading(true);
    setError(null);
    setFormError('');

    try {
      const productId = selectedProduct ? selectedProduct.id : Number(formData.productId);
      const startDate = toApiDateTime(formData.startDate);
      const endDate = toApiDateTime(formData.endDate);

      // Validation
      if (!productId || productId <= 0) {
        setFormError('Veuillez sélectionner un produit valide.');
        setLoading(false);
        return;
      }

      if (!startDate || !endDate) {
        setFormError('Les dates de début et de fin sont obligatoires.');
        setLoading(false);
        return;
      }

      if (new Date(endDate) <= new Date(startDate)) {
        setFormError('La date de fin doit être postérieure à la date de début.');
        setLoading(false);
        return;
      }

      const isPercentage = formData.discountType === 'percentage';
      const discountValue = Number(formData.discountValue);

      if (!formData.discountValue || isNaN(discountValue) || discountValue <= 0) {
        setFormError('La valeur de réduction doit être supérieure à 0.');
        setLoading(false);
        return;
      }

      if (isPercentage && discountValue > 100) {
        setFormError('Le pourcentage ne peut pas dépasser 100%.');
        setLoading(false);
        return;
      }

      // Construction du payload
      const payload = {
        productId,
        discountPercent: isPercentage ? discountValue : undefined,
        discountAmount: isPercentage ? undefined : discountValue,
        description: formData.description?.trim() || `Promotion sur le produit #${productId}`,
        startDate,
        endDate,
        active: formData.active
      };

      // Sauvegarde
      if (modalMode === 'edit' && editingPromotion) {
        await adminService.updatePromotion(editingPromotion.id, payload);
        toast('Promotion mise à jour avec succès', 'success');
      } else {
        await adminService.createPromotion(payload);
        toast('Promotion créée avec succès', 'success');
      }

      await loadPromotions();
      setTimeout(closeModal, 1000);
    } catch (err) {
      console.error('Erreur sauvegarde:', err);
      setFormError(err.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (promotion) => {
    setPendingPromotion(promotion);
    setConfirmOpen(true);
  };

  const confirmDeletePromotion = async () => {
    if (!pendingPromotion) return;

    setConfirmLoading(true);
    try {
      await adminService.deletePromotion(pendingPromotion.id);
      await loadPromotions();
      toast('Promotion supprimée avec succès', 'success');
    } catch (err) {
      console.error('Erreur suppression:', err);
      setError('Impossible de supprimer la promotion');
      toast('Échec de la suppression de la promotion', 'error');
    } finally {
      setConfirmLoading(false);
      setConfirmOpen(false);
      setPendingPromotion(null);
    }
  };

  const handleDuplicate = async (promotion) => {
    setLoading(true);
    try {
      const raw = promotion._raw || {};
      const payload = {
        productId: raw.productId,
        discountPercent: raw.discountPercent,
        discountAmount: raw.discountAmount,
        description: `${raw.description || 'Copie de promotion'}`,
        startDate: raw.startDate,
        endDate: raw.endDate,
        active: true
      };
      await adminService.createPromotion(payload);
      await loadPromotions();
      toast('Promotion dupliquée avec succès', 'success');
    } catch (err) {
      console.error('Erreur duplication:', err);
      setError('Impossible de dupliquer la promotion');
      toast('Échec de la duplication de la promotion', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (promotion, shouldActivate) => {
    // Optimistic update
    setPromotions((prev) =>
      prev.map((item) =>
        item.id === promotion.id
          ? { ...item, active: shouldActivate, status: shouldActivate ? 'Actif' : 'Inactif' }
          : item
      )
    );

    const onSuccess = (promotionId, isActive) => {
      setPromotions((prev) =>
        prev.map((item) =>
          item.id === promotionId
            ? { ...item, active: isActive, status: isActive ? 'Actif' : 'Inactif' }
            : item
        )
      );
    };

    const result = await toggleStatus(promotion, shouldActivate, 'promotion', onSuccess);
    
    if (!result.success) {
      // Revert on error
      setPromotions((prev) =>
        prev.map((item) =>
          item.id === promotion.id
            ? { ...item, active: promotion.active, status: promotion.status }
            : item
        )
      );
    } else {
      await loadPromotions();
    }
  };

  // ============================================
  // EXPORT
  // ============================================
  const handleExport = (format) => {
    if (!promotions.length) return;
    const exportData = promotions.map(p => ({
      'ID Produit': p.productId,
      'Type': p.type === 'percentage' ? 'Pourcentage' : 'Fixe',
      'Valeur': p.value,
      'Début': p.startDate,
      'Fin': p.endDate,
      'Statut': p.status,
      'Description': p.description
    }));

    const headers = [
      { key: 'ID Produit', label: 'ID Produit' },
      { key: 'Type', label: 'Type' },
      { key: 'Valeur', label: 'Valeur' },
      { key: 'Début', label: 'Début' },
      { key: 'Fin', label: 'Fin' },
      { key: 'Statut', label: 'Statut' },
      { key: 'Description', label: 'Description' }
    ];

    if (format === 'csv') {
      downloadCsv(exportData, 'promotions_export.csv', headers);
    } else if (format === 'excel') {
      const { downloadExcel } = require('../../utils/tableActions');
      downloadExcel('promotions.xls', exportData, headers, 'Promotions');
    } else if (format === 'json') {
      const { downloadJson } = require('../../utils/tableActions');
      downloadJson('promotions.json', exportData);
    } else if (format === 'pdf') {
      console.log('PDF export not yet implemented');
    }
  };

  // ============================================
  // RENDU DES BADGES
  // ============================================
  const getStatusBadge = (status) => {
    const configs = {
      'Actif': { className: 'status-active', icon: <CheckCircle size={12} /> },
      'Planifié': { className: 'status-planned', icon: <Clock size={12} /> },
      'Expiré': { className: 'status-expired', icon: <XCircle size={12} /> },
      'Inactif': { className: 'status-inactive', icon: <XCircle size={12} /> },
    };
    const config = configs[status] || configs['Inactif'];
    return (
      <span className={`promotion-status ${config.className}`}>
        {config.icon}
        {status}
      </span>
    );
  };

  const getTypeBadge = (type) => {
    if (type === 'percentage') {
      return <span className="type-badge percentage">% Pourcentage</span>;
    }
    return <span className="type-badge fixed">💰 Fixe</span>;
  };

  const getDaysLeft = (endDate) => {
    if (!endDate || endDate === '—') return '—';
    const now = new Date();
    const parts = endDate.split('/');
    const end = new Date(parts[2], parts[1] - 1, parts[0]);
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    if (diff < 0) return 'Expiré';
    if (diff === 0) return 'Dernier jour !';
    return `${diff}j`;
  };

  // ============================================
  // FILTRES & PAGINATION
  // ============================================
  // filteredPromotions est déjà fourni par usePromotions

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus, filterType]);

  // ============================================
  // RENDU
  // ============================================
  return (
    <div className="promotions-page">
      <AdminHeader
        title="Promotions"
        description="Gérez les offres spéciales sur vos produits"
        icon={Gift}
        actions={[
          {
            label: 'Actualiser',
            icon: <RefreshCw size={16} />,
            onClick: refreshPromotions,
            className: 'btn-export',
          },
          <AdminExportDropdown
            key="export"
            onExport={handleExport}
            formats={['csv', 'excel', 'json', 'pdf']}
          />,
          {
            label: 'Nouvelle promotion',
            icon: <Plus size={16} />,
            onClick: openCreateModal,
            className: 'btn-primary',
          },
        ]}
      />

      {/* ===== TOOLBAR ===== */}
      <AdminToolbar
        searchPlaceholder="Rechercher une promotion..."
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterButton={
          <AdminFilterButton
            activeFilterCount={
              (filterStatus !== 'all' ? 1 : 0) +
              (filterType !== 'all' ? 1 : 0)
            }
            onClick={() => setShowFilterPanel(true)}
            isActive={filterStatus !== 'all' || filterType !== 'all'}
          />
        }
        sortOptions={[
          { value: 'name', label: 'Nom (A-Z)' },
          { value: 'name_desc', label: 'Nom (Z-A)' },
          { value: 'discount', label: 'Réduction (croissant)' },
          { value: 'discount_desc', label: 'Réduction (décroissant)' },
          { value: 'start_date', label: 'Date de début' },
          { value: 'end_date', label: 'Date de fin' },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        rightContent={
          <div className="pagination-info">
            <span>{filteredPromotions.length}</span>
            <span>promotions</span>
          </div>
        }
      />

      <AdminFilterPanel
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        onApply={(values) => {
          if (values.status) setFilterStatus(values.status);
          if (values.type) setFilterType(values.type);
        }}
        onReset={() => {
          setFilterStatus('all');
          setFilterType('all');
        }}
        filters={[
          {
            key: 'status',
            label: 'Statut',
            type: 'select',
            options: [
              { value: 'all', label: 'Tous les statuts' },
              { value: 'active', label: 'Actives' },
              { value: 'scheduled', label: 'Planifiées' },
              { value: 'expired', label: 'Expirées' }
            ],
            placeholder: 'Tous les statuts'
          },
          {
            key: 'type',
            label: 'Type',
            type: 'select',
            options: [
              { value: 'all', label: 'Tous les types' },
              { value: 'percentage', label: 'Pourcentage' },
              { value: 'fixed', label: 'Montant fixe' },
              { value: 'bogo', label: 'Buy One Get One' }
            ],
            placeholder: 'Tous les types'
          }
        ]}
        title="Filtrer les promotions"
      />


      {/* MESSAGES */}
      {error && (
        <div className="error-message">
          <XCircle size={18} />
          {error}
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <AdminConfirmDialog
        isOpen={confirmOpen}
        title="Supprimer la promotion"
        message={`Êtes-vous sûr de vouloir supprimer la promotion "${pendingPromotion?.description || 'cette promotion'}" ?`}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
        onConfirm={confirmDeletePromotion}
        onCancel={() => {
          setConfirmOpen(false);
          setPendingPromotion(null);
        }}
        loading={confirmLoading}
      />

      {/* TABLE */}
      <div className="promotions-table-card">
    

        {/* TABLEAU */}
        <div className="table-wrapper">
          <table className="promotions-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Type</th>
                <th>Réduction</th>
                <th>Période</th>
                <th>Statut</th>
                <th className="actions-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center" style={{ padding: '40px' }}>
                    <div className="loading-spinner">⏳ Chargement...</div>
                  </td>
                </tr>
              ) : pagination.items.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center" style={{ padding: '0' }}>
                    <AdminEmptyState 
                      icon="gift"
                      title="Aucune promotion"
                      message="Créez votre première promotion en cliquant sur 'Nouvelle promotion'"
                    />
                  </td>
                </tr>
              ) : (
                pagination.items.map((promo) => (
                  <tr key={promo.id} className="promotion-row">
                    <td>
                      <div className="promotion-cell">
                        <div className="promotion-icon">
                          <img src={promo.image} alt={promo.productName} />
                        </div>
                        <div className="promotion-info">
                          <p className="promotion-name">{promo.productName}</p>
                          <span className="promotion-id">ID Produit: {promo.productId}</span>
                          {promo.description && (
                            <span className="promotion-description">{promo.description}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{getTypeBadge(promo.type)}</td>
                    <td>
                      <span className="promotion-discount">{promo.value}</span>
                    </td>
                    <td>
                      <div className="promotion-period">
                        <span className="period-date">{promo.startDate}</span>
                        <span className="period-separator">→</span>
                        <span className="period-date">{promo.endDate}</span>
                        <span className="period-days">{getDaysLeft(promo.endDate)}</span>
                      </div>
                    </td>
                    <td>
                      <div className="admin-status-cell">
                        <AdminStatusSwitch
                          checked={promo.active}
                          onChange={(checked) => handleToggleStatus(promo, checked)}
                          loading={isStatusLoading(promo.id)}
                          size="sm"
                          ariaLabel={`Activer ou désactiver ${promo.productName}`}
                        />
                      </div>
                    </td>
                    <td>
                      <AdminActionButtons
                        onView={() => openViewModal(promo)}
                        onEdit={() => openEditModal(promo)}
                        onDelete={() => handleDelete(promo)}
                        size="sm"
                        showDuplicate={true}
                        onDuplicate={() => handleDuplicate(promo)}
                        showToggleActive={true}
                        onToggleActive={() => handleToggleStatus(promo, !promo.active)}
                        isActive={promo.active}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {!loading && (
          <div className="custom-pagination">
            <div className="page-size-selector">
              <label htmlFor="page-size">Afficher</label>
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
              <span>{pageSize} / page</span>
            </div>
            {pagination.totalPages > 1 && (
              <AdminPagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={setCurrentPage}
                totalItems={filteredPromotions.length}
                pageSize={pageSize}
                showInfo
              />
            )}
          </div>
        )}
      </div>

      {/* ============================================
          MODAL
          ============================================ */}
      {showModal && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-card modal-card-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>
                  {modalMode === 'view' ? 'Détails de la promotion' : 
                   modalMode === 'edit' ? 'Modifier la promotion' : 
                   'Nouvelle promotion'}
                </h3>
                <p className="modal-subtitle">
                  {modalMode === 'view' ? 'Visualisation de la promotion' : 
                   'Définissez la réduction et la période de validité'}
                </p>
              </div>
              <button className="modal-close" onClick={closeModal}>
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              {modalMode === 'view' ? (
                <div className="promotion-details">
                  <div className="detail-row">
                    <span className="detail-label">Produit</span>
                    <span className="detail-value">{editingPromotion?.productName}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">ID Produit</span>
                    <span className="detail-value">{editingPromotion?.productId}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Type</span>
                    <span className="detail-value">{editingPromotion?.type === 'percentage' ? 'Pourcentage' : 'Fixe'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Réduction</span>
                    <span className="detail-value">{editingPromotion?.value}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Période</span>
                    <span className="detail-value">{editingPromotion?.startDate} → {editingPromotion?.endDate}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Statut</span>
                    <span className="detail-value">{getStatusBadge(editingPromotion?.status)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Description</span>
                    <span className="detail-value">{editingPromotion?.description || '—'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Données brutes</span>
                    <pre className="promotion-json">{JSON.stringify(editingPromotion?._raw, null, 2)}</pre>
                  </div>
                </div>
              ) : (
                <form className="promotion-form" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                  {formError && <div className="form-error">{formError}</div>}

                  <div className="form-grid">
                    <div className="form-group full-width">
                      <label className="form-label">Produit *</label>
                      <div className="product-selector">
                        {selectedProduct ? (
                          <div className="selected-product-display">
                            <div className="selected-product-info">
                              <span className="selected-product-name">{selectedProduct.name}</span>
                              <span className="selected-product-sku">SKU: {selectedProduct.sku}</span>
                              <span className="selected-product-price">{selectedProduct.price} TND</span>
                            </div>
                            <button
                              type="button"
                              className="btn-clear-product"
                              onClick={() => {
                                setSelectedProduct(null);
                                setFormData({ ...formData, productId: '' });
                              }}
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <>
                            <input
                              className="form-input"
                              type="text"
                              value={productSearchTerm}
                              onChange={(e) => setProductSearchTerm(e.target.value)}
                              placeholder="Rechercher un produit..."
                              autoComplete="off"
                            />
                            {productSearchTerm && (
                              <div className="product-dropdown">
                                {productsLoading ? (
                                  <div className="dropdown-loading">Chargement...</div>
                                ) : products.filter(p => 
                                  p.name.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
                                  p.sku.toLowerCase().includes(productSearchTerm.toLowerCase())
                                ).length === 0 ? (
                                  <div className="dropdown-empty">Aucun produit trouvé</div>
                                ) : (
                                  products
                                    .filter(p => 
                                      p.name.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
                                      p.sku.toLowerCase().includes(productSearchTerm.toLowerCase())
                                    )
                                    .slice(0, 10)
                                    .map(product => (
                                      <div
                                        key={product.id}
                                        className="product-dropdown-item"
                                        onClick={() => {
                                          setSelectedProduct(product);
                                          setFormData({ ...formData, productId: product.id });
                                          setProductSearchTerm('');
                                        }}
                                      >
                                        <div className="dropdown-product-info">
                                          <span className="dropdown-product-name">{product.name}</span>
                                          <span className="dropdown-product-sku">{product.sku}</span>
                                          <span className="dropdown-product-price">{product.price} TND</span>
                                        </div>
                                      </div>
                                    ))
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Statut</label>
                      <select
                        className="form-select"
                        value={formData.active ? 'Actif' : 'Inactif'}
                        onChange={(e) => setFormData({ ...formData, active: e.target.value === 'Actif' })}
                      >
                        <option value="Actif">Actif</option>
                        <option value="Inactif">Inactif</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Type de réduction *</label>
                      <select
                        className="form-select"
                        value={formData.discountType}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          discountType: e.target.value,
                          discountValue: ''
                        })}
                      >
                        <option value="percentage">Pourcentage (%)</option>
                        <option value="fixed">Montant fixe (TND)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {formData.discountType === 'percentage' ? 'Pourcentage (%) *' : 'Montant (TND) *'}
                      </label>
                      <input
                        className="form-input"
                        type="number"
                        min="0"
                        step={formData.discountType === 'percentage' ? '1' : '0.01'}
                        max={formData.discountType === 'percentage' ? '100' : undefined}
                        value={formData.discountValue}
                        onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                        placeholder={formData.discountType === 'percentage' ? 'Ex: 20' : 'Ex: 15.00'}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Date de début *</label>
                      <input
                        className="form-input"
                        type="datetime-local"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Date de fin *</label>
                      <input
                        className="form-input"
                        type="datetime-local"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group full-width">
                      <label className="form-label">Description</label>
                      <textarea
                        className="form-textarea"
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Description de la promotion..."
                      />
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button type="button" className="btn-secondary" onClick={closeModal}>Annuler</button>
                    <button type="submit" className="btn-primary" disabled={loading}>
                      {loading ? '⏳ Sauvegarde...' : modalMode === 'edit' ? 'Enregistrer' : 'Créer la promotion'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}