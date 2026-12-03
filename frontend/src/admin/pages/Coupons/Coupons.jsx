// src/admin/pages/Coupons/Coupons.jsx
import React, { useEffect, useState } from 'react';
import {
  Ticket, Plus, Search,
  Download, CheckCircle, XCircle, Tag,
  Copy, Percent, DollarSign, Users, Calendar,
  RefreshCw, X, ArrowLeft, ChevronRight, CheckCircle2, Info,
  Clock3, ShieldCheck, CircleDollarSign, BarChart3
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
import AdminStatusSwitch from '../../components/shared/AdminStatusSwitch';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import { formatPrice } from '../../../shared/utils/formatters';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminNotes from '../../components/shared/AdminNotes';
import './Coupons.css';
import '../../styles/admin-status-toggle.css';
import useCoupons from '../../hooks/coupons/useCoupons';
import { useStatusToggle } from '../../hooks/shared/useStatusToggle';

export default function Coupons() {
  const { toggleCouponStatus, isLoading: isStatusLoading } = useStatusToggle();
  
  const {
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    filterStatus,
    setFilterStatus,
    coupons,
    setCoupons,
    loading,
    error,
    setError,
    filteredCoupons,
    pagination,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    loadCoupons,
  } = useCoupons();

  // ===== ÉTATS =====
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create', 'edit'
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [viewingCoupon, setViewingCoupon] = useState(null);
  const [formError, setFormError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingCoupon, setPendingCoupon] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [sortBy, setSortBy] = useState('code');
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const { toast } = useToast();

  const refreshCoupons = () => {
    toast('Liste des coupons rafraîchie avec succès', 'success');
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const couponSteps = [
    { number: 1, title: 'Informations générales', description: 'Code et remise' },
    { number: 2, title: 'Conditions', description: 'Seuil et limites' },
  ];

  // Formulaire
  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percentage',
    value: '',
    minOrder: '',
    maxDiscount: '',
    usageLimit: '',
    startDate: '',
    endDate: '',
    description: '',
    active: true
  });

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  // ============================================
  // FORMULAIRE
  // ============================================
  const getInitialFormData = (coupon = null) => {
    return {
      code: coupon?.code || '',
      type: coupon?.type || 'percentage',
      value: coupon?.value || '',
      minOrder: coupon?.minOrder || '',
      maxDiscount: coupon?.maxDiscount || '',
      usageLimit: coupon?.usageLimit || '',
      startDate: coupon?.startDateRaw || '',
      endDate: coupon?.endDateRaw || '',
      description: coupon?.description || '',
      active: coupon?.active !== undefined ? coupon.active : true
    };
  };

  // ============================================
  // MODAL
  // ============================================
  const openCreateModal = () => {
    setModalMode('create');
    setEditingCoupon(null);
    setFormError('');
    setErrors({});
    setCurrentStep(1);
    setCouponForm(getInitialFormData());
    setShowModal(true);
  };

  const openEditModal = (coupon) => {
    setModalMode('edit');
    setEditingCoupon(coupon);
    setFormError('');
    setErrors({});
    setCurrentStep(1);
    setCouponForm(getInitialFormData(coupon));
    setShowModal(true);
  };

  const openViewDrawer = (coupon) => {
    setViewingCoupon(coupon);
    setFormError('');
  };

  const closeViewDrawer = () => {
    setViewingCoupon(null);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCoupon(null);
    setModalMode('create');
    setFormError('');
    setErrors({});
    setCurrentStep(1);
    setCouponForm(getInitialFormData());
  };

  const validateStep = (step) => {
    const nextErrors = {};

    if (step === 1) {
      if (!couponForm.code?.trim()) {
        nextErrors.code = 'Veuillez renseigner un code promo.';
      } else if (couponForm.code.trim().length < 3) {
        nextErrors.code = 'Le code doit contenir au moins 3 caractères.';
      }

      const value = Number(couponForm.value);
      if (!couponForm.value || Number.isNaN(value) || value <= 0) {
        nextErrors.value = 'La valeur du coupon doit être supérieure à 0.';
      } else if (couponForm.type === 'percentage' && value > 100) {
        nextErrors.value = 'Le pourcentage ne peut pas dépasser 100%.';
      }
    }

    if (step === 2) {
      if (couponForm.minOrder !== '' && (Number.isNaN(Number(couponForm.minOrder)) || Number(couponForm.minOrder) < 0)) {
        nextErrors.minOrder = 'Le minimum de commande ne peut pas être négatif.';
      }

      if (couponForm.maxDiscount !== '' && (Number.isNaN(Number(couponForm.maxDiscount)) || Number(couponForm.maxDiscount) < 0)) {
        nextErrors.maxDiscount = 'La réduction maximale ne peut pas être négative.';
      }

      if (couponForm.usageLimit !== '' && (Number.isNaN(Number(couponForm.usageLimit)) || Number(couponForm.usageLimit) < 1)) {
        nextErrors.usageLimit = 'La limite d’utilisations doit être supérieure à 0.';
      }
    }

    setErrors((prev) => ({ ...prev, ...nextErrors }));
    return Object.keys(nextErrors).length === 0;
  };

  const goToNextStep = () => {
    if (!validateStep(currentStep)) {
      return;
    }
    setCurrentStep((prev) => Math.min(prev + 1, couponSteps.length));
  };

  const goToPreviousStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const updateCouponField = (field, value) => {
    setCouponForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleFormKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const normalizeDateTimeInput = (value) => {
    if (!value) return null;
    return value.length === 16 ? `${value}:00` : value;
  };

  const handleSubmitClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleSave();
  };

  // ============================================
  // CRUD
  // ============================================
  const handleSave = async () => {
    setFormLoading(true);
    setFormError('');

    try {
      const isStepOneValid = validateStep(1);
      if (!isStepOneValid) {
        setCurrentStep(1);
        setFormLoading(false);
        return;
      }

      const isStepTwoValid = validateStep(2);
      if (!isStepTwoValid) {
        setCurrentStep(2);
        setFormLoading(false);
        return;
      }

      const value = Number(couponForm.value);

      // Construction du payload
      const payload = {
        code: couponForm.code.toUpperCase().trim(),
        type: couponForm.type,
        value: value,
        minOrder: couponForm.minOrder ? Number(couponForm.minOrder) : null,
        maxDiscount: couponForm.maxDiscount ? Number(couponForm.maxDiscount) : null,
        usageLimit: couponForm.usageLimit ? Number(couponForm.usageLimit) : null,
        startDate: normalizeDateTimeInput(couponForm.startDate),
        endDate: normalizeDateTimeInput(couponForm.endDate),
        description: couponForm.description?.trim() || '',
        active: couponForm.active
      };

      // Sauvegarde
      if (modalMode === 'edit' && editingCoupon) {
        await adminService.updateCoupon(editingCoupon.id, payload);
        toast('Coupon mis à jour avec succès', 'success');
      } else {
        await adminService.createCoupon(payload);
        toast('Coupon créé avec succès', 'success');
      }

      await loadCoupons();
      setTimeout(closeModal, 1000);
    } catch (err) {
      console.error('Erreur sauvegarde:', err);
      setFormError(err.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = (coupon) => {
    setPendingCoupon(coupon);
    setConfirmOpen(true);
  };

  const confirmDeleteCoupon = async () => {
    if (!pendingCoupon) return;

    setConfirmLoading(true);
    try {
      await adminService.deleteCoupon(pendingCoupon.id);
      await loadCoupons();
      toast('Coupon supprimé avec succès', 'success');
    } catch (err) {
      console.error('Erreur suppression:', err);
      setError('Impossible de supprimer le coupon');
      toast('Échec de la suppression du coupon', 'error');
    } finally {
      setConfirmLoading(false);
      setConfirmOpen(false);
      setPendingCoupon(null);
    }
  };

  const handleDuplicate = async (coupon) => {
    setFormLoading(true);
    try {
      const payload = {
        code: `${coupon.code}_COPY`,
        type: coupon.type,
        value: coupon.value,
        minOrder: coupon.minOrder || null,
        maxDiscount: coupon.maxDiscount || null,
        usageLimit: coupon.usageLimit || null,
        description: `Copie de ${coupon.code}`,
        active: true
      };
      await adminService.createCoupon(payload);
      await loadCoupons();
      toast('Coupon dupliqué avec succès', 'success');
    } catch (err) {
      console.error('Erreur duplication:', err);
      setFormError('Impossible de dupliquer le coupon');
      toast('Échec de la duplication du coupon', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleStatus = async (coupon, shouldActivate) => {
    // Optimistic update
    setCoupons((prev) =>
      prev.map((item) =>
        item.id === coupon.id
          ? { ...item, active: shouldActivate, status: shouldActivate ? 'Actif' : 'Inactif' }
          : item
      )
    );

    const onSuccess = (couponId, isActive) => {
      setCoupons((prev) =>
        prev.map((item) =>
          item.id === couponId
            ? { ...item, active: isActive, status: isActive ? 'Actif' : 'Inactif' }
            : item
        )
      );
    };

    const result = await toggleCouponStatus(coupon, shouldActivate, onSuccess);
    
    if (!result.success) {
      // Revert on error
      setCoupons((prev) =>
        prev.map((item) =>
          item.id === coupon.id
            ? { ...item, active: coupon.active, status: coupon.status }
            : item
        )
      );
    } else {
      await loadCoupons();
    }
  };

  // ============================================
  // EXPORT
  // ============================================
  const handleExport = (format) => {
    if (!coupons.length) return;
    const exportData = coupons.map(c => ({
      'Code': c.code,
      'Type': c.type === 'percentage' ? 'Pourcentage' : 'Fixe',
      'Valeur': c.displayValue,
      'Min. commande': c.minOrder > 0 ? formatPrice(c.minOrder, 'TND') : '—',
      'Utilisations': `${c.usedCount}/${c.usageLimit || '∞'}`,
      'Statut': c.status,
      'Début': c.startDate,
      'Fin': c.endDate,
      'Description': c.description
    }));

    const headers = [
      { key: 'Code', label: 'Code' },
      { key: 'Type', label: 'Type' },
      { key: 'Valeur', label: 'Valeur' },
      { key: 'Min. commande', label: 'Min. commande' },
      { key: 'Utilisations', label: 'Utilisations' },
      { key: 'Statut', label: 'Statut' },
      { key: 'Début', label: 'Début' },
      { key: 'Fin', label: 'Fin' },
      { key: 'Description', label: 'Description' }
    ];

    if (format === 'csv') {
      downloadCsv('coupons.csv', exportData, headers);
    } else if (format === 'excel') {
      const { downloadExcel } = require('../../utils/tableActions');
      downloadExcel('coupons.xls', exportData, headers, 'Coupons');
    } else if (format === 'json') {
      const { downloadJson } = require('../../utils/tableActions');
      downloadJson('coupons.json', exportData);
    } else if (format === 'pdf') {
      console.log('PDF export not yet implemented');
    }
  };

  // ============================================
  // RENDU DES BADGES
  // ============================================
  const getStatusBadge = (active) => (
    <span className={`coupon-status-pill ${active ? 'active' : 'inactive'}`}>
      {active ? 'Actif' : 'Inactif'}
    </span>
  );

  const getTypeBadge = (type) => {
    if (type === 'percentage') {
      return <span className="type-badge percentage"><Percent size={12} /> Pourcentage</span>;
    }
    return <span className="type-badge fixed"><DollarSign size={12} /> Fixe</span>;
  };

  const getUsageProgress = (used, limit) => {
    if (!limit) return 0;
    return Math.min((used / limit) * 100, 100);
  };

  const getUsageCaption = (coupon) => {
    if (!coupon?.usageLimit) {
      return 'Aucune limite d’utilisation définie';
    }
    return `${coupon.usedCount} utilisation(s) sur ${coupon.usageLimit}`;
  };

  const getEligibilityText = (coupon) => {
    if (coupon?.minOrder > 0) {
      return `Commande minimale de ${formatPrice(coupon.minOrder, 'TND')}`;
    }
    return 'Applicable à toutes les commandes';
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterStatus, setCurrentPage]);

  // ============================================
  // RENDU
  // ============================================
  return (
    <div className="coupons-page">
      <AdminHeader
        title="Coupons"
        description="Gérez les codes promo applicables au panier"
        icon={Ticket}
        actions={[
          {
            label: 'Actualiser',
            icon: <RefreshCw size={16} />,
            onClick: refreshCoupons,
            className: 'btn-export',
          },
          <AdminExportDropdown
            key="export"
            onExport={handleExport}
            formats={['csv', 'excel', 'json', 'pdf']}
          />,
          {
            label: 'Nouveau coupon',
            icon: <Plus size={16} />,
            onClick: openCreateModal,
            className: 'btn-primary',
          },
        ]}
      />

      {/* Notes Section */}
      <AdminNotes
        warning="Vérifiez les dates de début et de fin ainsi que les limites d'utilisation avant d'activer un coupon."
        variant="warning"
      />

      {/* ===== TOOLBAR ===== */}
      <AdminToolbar
        searchPlaceholder="Rechercher un coupon..."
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
          { value: 'code', label: 'Code (A-Z)' },
          { value: 'code_desc', label: 'Code (Z-A)' },
          { value: 'discount', label: 'Réduction (croissant)' },
          { value: 'discount_desc', label: 'Réduction (décroissant)' },
          { value: 'expiry', label: 'Date d\'expiration' },
          { value: 'usage', label: 'Utilisation' },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        rightContent={
          <div className="pagination-info">
            <span>{filteredCoupons.length} coupons</span>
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
              { value: 'active', label: 'Actifs' },
              { value: 'inactive', label: 'Inactifs' },
              { value: 'expired', label: 'Expirés' }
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
              { value: 'fixed', label: 'Montant fixe' }
            ],
            placeholder: 'Tous les types'
          }
        ]}
        title="Filtrer les coupons"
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
        title="Supprimer le coupon"
        message={`Êtes-vous sûr de vouloir supprimer le coupon "${pendingCoupon?.code || 'ce coupon'}" ?`}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
        onConfirm={confirmDeleteCoupon}
        onCancel={() => {
          setConfirmOpen(false);
          setPendingCoupon(null);
        }}
        loading={confirmLoading}
      />

      {/* TABLE */}
      <div className="coupons-table-card">
       

        {/* TABLEAU */}
        <div className="table-wrapper">
          <table className="coupons-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Type</th>
                <th>Valeur</th>
                <th>Min. commande</th>
                <th>Utilisation</th>
                <th>Période</th>
                <th>Statut</th>
                <th className="actions-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center" style={{ padding: '40px' }}>
                    <div className="loading-spinner">⏳ Chargement...</div>
                  </td>
                </tr>
              ) : pagination.items.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center" style={{ padding: '0' }}>
                    <AdminEmptyState 
                      icon="ticket"
                      title="Aucun coupon"
                      message="Créez votre premier coupon en cliquant sur 'Nouveau coupon'"
                    />
                  </td>
                </tr>
              ) : (
                pagination.items.map((coupon) => (
                  <tr key={coupon.id} className="coupon-row">
                    <td>
                      <div className="coupon-cell">
                        <div className="coupon-info">
                          <p className="coupon-code">{coupon.code}</p>
                          {coupon.description && (
                            <span className="coupon-description">{coupon.description}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{getTypeBadge(coupon.type)}</td>
                    <td>
                      <span className="coupon-value">{coupon.displayValue}</span>
                      {coupon.maxDiscount > 0 && (
                        <span className="coupon-max">Max: {formatPrice(coupon.maxDiscount, 'TND')}</span>
                      )}
                    </td>
                    <td>{coupon.minOrder > 0 ? formatPrice(coupon.minOrder, 'TND') : '—'}</td>
                    <td>
                      <div className="usage-info">
                        <span className="usage-count">
                          <Users size={12} />
                          {coupon.usedCount} / {coupon.usageLimit || '∞'}
                        </span>
                        <div className="usage-bar">
                          <div 
                            className={`usage-bar-fill ${getUsageProgress(coupon.usedCount, coupon.usageLimit) > 80 ? 'high' : ''}`}
                            style={{ width: `${getUsageProgress(coupon.usedCount, coupon.usageLimit)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="period-info">
                        <Calendar size={12} />
                        <span className="period-date">{coupon.startDate}</span>
                        <span className="period-separator">→</span>
                        <span className="period-date">{coupon.endDate}</span>
                      </div>
                    </td>
                    <td>
                      <div className="admin-status-cell">
                        <AdminStatusSwitch
                          checked={coupon.active}
                          onChange={(checked) => handleToggleStatus(coupon, checked)}
                          loading={isStatusLoading(coupon.id)}
                          size="sm"
                          ariaLabel={`Activer ou désactiver ${coupon.code}`}
                        />
                      </div>
                    </td>
                    <td>
                      <AdminActionButtons
                        onView={() => openViewDrawer(coupon)}
                        onEdit={() => openEditModal(coupon)}
                        onDelete={() => handleDelete(coupon)}
                        size="sm"
                        showDuplicate={true}
                        onDuplicate={() => handleDuplicate(coupon)}
                        showToggleActive={true}
                        onToggleActive={() => handleToggleStatus(coupon, !coupon.active)}
                        isActive={coupon.active}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ===== PAGINATION ===== */}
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
                totalItems={filteredCoupons.length}
                pageSize={pageSize}
                showInfo
              />
            )}
          </div>
        )}
      </div>

      {viewingCoupon && (
        <>
          <div className="drawer-backdrop" onClick={closeViewDrawer} />
          <aside className="subcategory-drawer coupon-detail-drawer" role="dialog" aria-label="Détails du coupon">
            <div className="drawer-header">
              <div>
                <h3>Détails du coupon</h3>
                <p>{viewingCoupon.code}</p>
              </div>
              <button type="button" className="icon-btn" onClick={closeViewDrawer} aria-label="Fermer le panneau">
                <X size={16} />
              </button>
            </div>

            <div className="coupon-detail-drawer-body">
              <div className="coupon-detail-shell">
                <section className="coupon-detail-panel">
                  <div className="coupon-detail-panel-head">
                    <div className="coupon-detail-identity">
                      <span className="coupon-detail-code">{viewingCoupon.code}</span>
                      <div className="coupon-detail-badges">
                        {getTypeBadge(viewingCoupon.type)}
                        {getStatusBadge(viewingCoupon.active)}
                      </div>
                    </div>
                    <div className="coupon-detail-summary">
                      <span className="coupon-summary-label">Remise</span>
                      <strong>{viewingCoupon.displayValue}</strong>
                    </div>
                  </div>
                </section>

                <section className="coupon-detail-panel">
                  <div className="coupon-section-header">
                    <div className="coupon-section-header-title">
                      <Tag size={18} />
                      <span>Informations générales</span>
                    </div>
                  </div>
                  <div className="coupon-info-grid">
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Code promo</span>
                      <span className="coupon-info-value coupon-code-display">{viewingCoupon.code}</span>
                    </div>
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Description</span>
                      <span className="coupon-info-value">{viewingCoupon.description || 'Aucune description fournie.'}</span>
                    </div>
                  </div>
                </section>

                <section className="coupon-detail-panel">
                  <div className="coupon-section-header">
                    <div className="coupon-section-header-title">
                      <CircleDollarSign size={18} />
                      <span>Détails de la remise</span>
                    </div>
                  </div>
                  <div className="coupon-info-grid">
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Type</span>
                      <span className="coupon-info-value">{viewingCoupon.type === 'percentage' ? 'Pourcentage' : 'Montant fixe'}</span>
                    </div>
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Valeur</span>
                      <span className="coupon-info-value">{viewingCoupon.displayValue}</span>
                    </div>
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Minimum de commande</span>
                      <span className="coupon-info-value">{viewingCoupon.minOrder > 0 ? formatPrice(viewingCoupon.minOrder, 'TND') : 'Aucun'}</span>
                    </div>
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Réduction maximale</span>
                      <span className="coupon-info-value">{viewingCoupon.maxDiscount > 0 ? formatPrice(viewingCoupon.maxDiscount, 'TND') : 'Aucune'}</span>
                    </div>
                  </div>
                </section>

                <section className="coupon-detail-panel">
                  <div className="coupon-section-header">
                    <div className="coupon-section-header-title">
                      <Clock3 size={18} />
                      <span>Période de validité</span>
                    </div>
                  </div>
                  <div className="coupon-info-grid">
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Début</span>
                      <span className="coupon-info-value">{viewingCoupon.startDate}</span>
                    </div>
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Fin</span>
                      <span className="coupon-info-value">{viewingCoupon.endDate}</span>
                    </div>
                  </div>
                </section>

                <section className="coupon-detail-panel">
                  <div className="coupon-section-header">
                    <div className="coupon-section-header-title">
                      <Users size={18} />
                      <span>Limites d’utilisation</span>
                    </div>
                  </div>
                  <div className="coupon-info-grid">
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Utilisations</span>
                      <span className="coupon-info-value">{getUsageCaption(viewingCoupon)}</span>
                    </div>
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Progression</span>
                      <span className="coupon-info-value">{viewingCoupon.usageLimit ? `${getUsageProgress(viewingCoupon.usedCount, viewingCoupon.usageLimit).toFixed(0)}%` : 'Illimité'}</span>
                    </div>
                  </div>
                </section>

                <section className="coupon-detail-panel">
                  <div className="coupon-section-header">
                    <div className="coupon-section-header-title">
                      <ShieldCheck size={18} />
                      <span>Éligibilité</span>
                    </div>
                  </div>
                  <div className="coupon-info-grid">
                    <div className="coupon-info-tile full-width">
                      <span className="coupon-info-label">Règle d’accès</span>
                      <span className="coupon-info-value">{getEligibilityText(viewingCoupon)}</span>
                    </div>
                  </div>
                </section>

                <section className="coupon-detail-panel">
                  <div className="coupon-section-header">
                    <div className="coupon-section-header-title">
                      <BarChart3 size={18} />
                      <span>Statistiques</span>
                    </div>
                  </div>
                  <div className="coupon-info-grid">
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Utilisations effectuées</span>
                      <span className="coupon-info-value">{viewingCoupon.usedCount}</span>
                    </div>
                    <div className="coupon-info-tile">
                      <span className="coupon-info-label">Date de création</span>
                      <span className="coupon-info-value">{viewingCoupon.createdAt}</span>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </aside>
        </>
      )}

      {/* ============================================
          MODAL
          ============================================ */}
      {showModal && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-card modal-card-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>
                  {modalMode === 'edit' ? 'Modifier le coupon' : 'Nouveau coupon'}
                </h3>
                <p className="modal-subtitle">
                  Définissez les conditions du coupon
                </p>
              </div>
              <button className="modal-close" onClick={closeModal}>
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              <form className="coupon-wizard-form" onSubmit={(e) => e.preventDefault()} onKeyDown={handleFormKeyDown}>
                  {formError && <div className="form-error">{formError}</div>}

                  <div className="wizard-stepper-block">
                    <div className="wizard-topbar">
                      <div>
                        <p className="wizard-badge">Administration • Nouveau coupon</p>
                        <h3 className="wizard-title">Créer un coupon en {couponSteps.length} étapes</h3>
                      </div>
                      <div className="wizard-progress-meta">Étape {currentStep}/{couponSteps.length}</div>
                    </div>
                    <div className="wizard-progress-bar">
                      <div className="wizard-progress-fill" style={{ width: `${(currentStep / couponSteps.length) * 100}%` }} />
                    </div>
                    <div className="wizard-stepper-row">
                      {couponSteps.map((step) => {
                        const isActive = currentStep === step.number;
                        const isComplete = currentStep > step.number;
                        return (
                          <button
                            key={step.number}
                            type="button"
                            className={`wizard-step ${isActive ? 'active' : ''} ${isComplete ? 'complete' : ''}`}
                            onClick={() => {
                              if (step.number < currentStep) {
                                setCurrentStep(step.number);
                              }
                            }}
                          >
                            <span className="wizard-step-number">
                              {isComplete ? <CheckCircle2 size={14} /> : step.number}
                            </span>
                            <span>
                              <strong>{step.title}</strong>
                              <small>{step.description}</small>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="wizard-content">
                    {currentStep === 1 && (
                      <div className="wizard-step-layout">
                        <div className="section-header">
                          <h3>
                            <Tag size={18} className="section-icon" />
                            <span className="section-title">Informations générales</span>
                          </h3>
                        </div>
                        <div className="wizard-card-grid">
                          <div className="wizard-inline-row">
                            <div className="form-group wizard-inline-field">
                              <label className="form-label">Code promo <span className="required">*</span></label>
                              <input
                                className={`form-input ${errors.code ? 'error' : ''}`}
                                value={couponForm.code}
                                required
                                onChange={(e) => updateCouponField('code', e.target.value.toUpperCase())}
                                placeholder="Ex: WELCOME10"
                              />
                              {errors.code && <span className="error-text">{errors.code}</span>}
                            </div>

                            <div className="form-group wizard-inline-field">
                              <label className="form-label">Type de remise</label>
                              <select
                                className="form-select"
                                value={couponForm.type}
                                onChange={(e) => {
                                  updateCouponField('type', e.target.value);
                                  updateCouponField('value', '');
                                }}
                              >
                                <option value="percentage">Pourcentage (%)</option>
                                <option value="fixed">Montant fixe (TND)</option>
                              </select>
                            </div>

                            <div className="form-group wizard-inline-field">
                              <label className="form-label">
                                {couponForm.type === 'percentage' ? 'Pourcentage (%)' : 'Montant (TND)'} <span className="required">*</span>
                              </label>
                              <input
                                className={`form-input ${errors.value ? 'error' : ''}`}
                                type="number"
                                required
                                min="0"
                                step={couponForm.type === 'percentage' ? '1' : '0.01'}
                                max={couponForm.type === 'percentage' ? '100' : undefined}
                                value={couponForm.value}
                                onChange={(e) => updateCouponField('value', e.target.value)}
                                placeholder={couponForm.type === 'percentage' ? 'Ex: 10' : 'Ex: 20.00'}
                              />
                              {errors.value && <span className="error-text">{errors.value}</span>}
                            </div>
                          </div>

                          <div className="form-group wizard-full-width">
                            <label className="form-label">Description</label>
                            <input
                              className="form-input"
                              value={couponForm.description}
                              onChange={(e) => updateCouponField('description', e.target.value)}
                              placeholder="Décrivez la promotion"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="wizard-step-layout">
                        <div className="section-header">
                          <h3>
                            <Info size={18} className="section-icon" />
                            <span className="section-title">Conditions</span>
                          </h3>
                        </div>
                        <div className="wizard-card-grid">
                          <div className="wizard-inline-row">
                            <div className="form-group wizard-inline-field">
                              <label className="form-label">Minimum de commande</label>
                              <input
                                className={`form-input ${errors.minOrder ? 'error' : ''}`}
                                type="number"
                                min="0"
                                step="0.01"
                                value={couponForm.minOrder}
                                onChange={(e) => updateCouponField('minOrder', e.target.value)}
                                placeholder="Laisser vide si aucun minimum"
                              />
                              {errors.minOrder && <span className="error-text">{errors.minOrder}</span>}
                            </div>

                            <div className="form-group wizard-inline-field">
                              <label className="form-label">Réduction maximale</label>
                              <input
                                className={`form-input ${errors.maxDiscount ? 'error' : ''}`}
                                type="number"
                                min="0"
                                step="0.01"
                                value={couponForm.maxDiscount}
                                onChange={(e) => updateCouponField('maxDiscount', e.target.value)}
                                placeholder="Laisser vide si aucune limite"
                              />
                              {errors.maxDiscount && <span className="error-text">{errors.maxDiscount}</span>}
                            </div>

                            <div className="form-group wizard-inline-field">
                              <label className="form-label">Limite d’utilisations</label>
                              <input
                                className={`form-input ${errors.usageLimit ? 'error' : ''}`}
                                type="number"
                                min="1"
                                value={couponForm.usageLimit}
                                onChange={(e) => updateCouponField('usageLimit', e.target.value)}
                                placeholder="Laisser vide si illimité"
                              />
                              {errors.usageLimit && <span className="error-text">{errors.usageLimit}</span>}
                            </div>
                          </div>

                          <div className="wizard-inline-row">
                            <div className="form-group wizard-inline-field">
                              <label className="form-label">Disponibilité</label>
                              <div className="wizard-checkbox-row">
                                <AdminStatusSwitch
                                  checked={couponForm.active}
                                  onChange={(checked) => updateCouponField('active', checked)}
                                  ariaLabel="Activer immédiatement ce coupon"
                                  size="sm"
                                />
                              </div>
                            </div>

                            <div className="form-group wizard-inline-field">
                              <label className="form-label">Date de début</label>
                              <input
                                className="form-input"
                                type="date"
                                value={couponForm.startDate}
                                onChange={(e) => updateCouponField('startDate', e.target.value)}
                              />
                            </div>

                            <div className="form-group wizard-inline-field">
                              <label className="form-label">Date de fin</label>
                              <input
                                className="form-input"
                                type="date"
                                value={couponForm.endDate}
                                onChange={(e) => updateCouponField('endDate', e.target.value)}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                  <div className="wizard-actions">
                    <div className="wizard-navigation">
                      {currentStep > 1 && (
                        <button type="button" className="btn-secondary" onClick={goToPreviousStep}>
                          <ArrowLeft size={16} /> Retour
                        </button>
                      )}
                      <button type="button" className="btn-secondary" onClick={closeModal}>Annuler</button>
                    </div>
                    <div className="wizard-final-actions">
                      {currentStep < couponSteps.length ? (
                        <button type="button" className="btn-primary" onClick={goToNextStep}>
                          Suivant <ChevronRight size={16} />
                        </button>
                      ) : (
                        <button type="button" className="btn-primary" disabled={formLoading} onClick={handleSubmitClick}>
                          {formLoading ? '⏳ Sauvegarde...' : modalMode === 'edit' ? 'Enregistrer' : 'Créer le coupon'}
                        </button>
                      )}
                    </div>
                  </div>
                </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}