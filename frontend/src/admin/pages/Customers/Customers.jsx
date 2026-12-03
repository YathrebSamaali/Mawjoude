// src/admin/pages/Customers/Customers.jsx
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Users, UserCheck, UserX, EyeOff, Eye,
  Mail, Download, Search,
  MoreVertical, UserPlus, Clock, X,
  Calendar, Phone, MapPin,
  ChevronLeft, ChevronRight, ChevronDown,
  RefreshCw, Lock, Trash2, CheckCircle2,
  User, CheckCircle, XCircle, DollarSign, ShoppingBag
} from 'lucide-react';
import { useToast } from '../../../shared/contexts/ToastContext';
import adminService from '../../../services/adminService';
import { mapUserToCustomer, mapCustomerToUser, normalizePhoneNumber } from './customersMapper';
import { exportToCSV, downloadExcel } from '../../utils/tableActions';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminFilterButton from '../../components/shared/AdminFilterButton';
import AdminFilterPanel from '../../components/shared/AdminFilterPanel';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminError from '../../components/shared/AdminError';
import AdminPagination from '../../components/shared/AdminPagination';
import AdminActionButtons from '../../components/shared/AdminActionButtons';
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminNotes from '../../components/shared/AdminNotes';
import AdminStatusSwitch from '../../components/shared/AdminStatusSwitch';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import useCustomers from '../../hooks/customers/useCustomers';
import { useStatusToggle } from '../../hooks/shared/useStatusToggle';
import './Customers.css';
import './customer-drawer-styles.css';
import '../../styles/admin-status-toggle.css';

export default function Customers() {
  const { t } = useTranslation();
  const { toggleUserStatus, isLoading: isStatusLoading } = useStatusToggle();
  
  const {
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
  } = useCustomers();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, customer: null, isBulk: false });
  const [showPassword, setShowPassword] = useState(false);
  const [currentCreateStep, setCurrentCreateStep] = useState(1);
  const { toast } = useToast();
  const [createErrors, setCreateErrors] = useState({});
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const customerWizardSteps = [
    { number: 1, title: t('customers.step1') },
    { number: 2, title: t('customers.step2') },
  ];

  const [customerForm, setCustomerForm] = useState({
    name: '',
    email: '',
    password: '',
    phoneNumber: '',
    address: '',
    city: '',
    zipCode: '',
  });

  // ===== CHARGEMENT =====
  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  useEffect(() => {
    if (!feedback.message) return undefined;



    return undefined;
  }, [feedback.message, feedback.type]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterDate, sortBy, searchTerm, pageSize, setCurrentPage]);

  // ===== COMPOSANTS UI =====
  const getStatusBadge = () => null;

  const handlePhoneChange = (value) => {
    setCustomerForm(prev => ({ ...prev, phoneNumber: normalizePhoneNumber(value) }));
  };

  const validateCustomerStep = (stepNumber, mode = 'create') => {
    const nextErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!customerForm.name.trim()) {
      nextErrors.name = t('customers.errorNameRequired');
    }

    if (!customerForm.email.trim()) {
      nextErrors.email = t('customers.errorEmailRequired');
    } else if (!emailPattern.test(customerForm.email.trim())) {
      nextErrors.email = t('customers.errorEmailInvalid');
    }

    if (mode === 'create' && !customerForm.password.trim()) {
      nextErrors.password = t('customers.errorPasswordRequired');
    }

    if (stepNumber === 2) {
      const normalizedPhone = normalizePhoneNumber(customerForm.phoneNumber);
      if (customerForm.phoneNumber && normalizedPhone.length !== 8) {
        nextErrors.phoneNumber = t('customers.errorPhoneInvalid');
      }
    }

    setCreateErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleCustomerNextStep = (mode = 'create') => {
    if (validateCustomerStep(currentCreateStep, mode)) {
      setCurrentCreateStep(prev => Math.min(prev + 1, customerWizardSteps.length));
    }
  };

  const handleCustomerStepClick = (stepNumber, mode = 'create') => {
    const isSameOrEarlierStep = stepNumber <= currentCreateStep;
    if (isSameOrEarlierStep || validateCustomerStep(currentCreateStep, mode)) {
      setCurrentCreateStep(stepNumber);
    }
  };

  const toggleFilters = () => {
    setShowFilters((prev) => !prev);
  };

  // ===== ACTIONS =====
  const handleViewCustomer = (customer) => {
    setSelectedCustomer(customer);
    setShowDetailModal(true);
  };

  const handleActivate = async (customer) => {
    try {
      await adminService.activateUser(customer.id);
      await loadCustomers();
      setError('');
      toast(t('customers.successActivated'), 'success');
    } catch (err) {
      console.error('Erreur activation client:', err);
      setError(t('customers.errorActivate'));
    }
  };

  const handleDeactivate = async (customer) => {
    try {
      await adminService.deactivateUser(customer.id);
      await loadCustomers();
      setError('');
      toast(t('customers.successDeactivated'), 'success');
    } catch (err) {
      console.error('Erreur désactivation client:', err);
      setError(t('customers.errorDeactivate'));
    }
  };

  const handleToggleStatus = async (customer, shouldActivate) => {
    // Optimistic update
    setCustomers((prev) =>
      prev.map((item) =>
        item.id === customer.id
          ? { ...item, status: shouldActivate ? 'Actif' : 'Inactif' }
          : item
      )
    );

    const onSuccess = (userId, isActive) => {
      setCustomers((prev) =>
        prev.map((item) =>
          item.id === userId
            ? { ...item, status: isActive ? 'Actif' : 'Inactif' }
            : item
        )
      );
    };

    const result = await toggleUserStatus(customer, shouldActivate, onSuccess);
    
    if (!result.success) {
      // Revert on error
      setCustomers((prev) =>
        prev.map((item) =>
          item.id === customer.id
            ? { ...item, status: customer.status }
            : item
        )
      );
    } else {
      await loadCustomers();
    }
  };

  const handleDelete = (customer) => {
    setConfirmDelete({ open: true, customer, isBulk: false });
  };

  const handleBulkDelete = () => {
    setConfirmDelete({ open: true, customer: null, isBulk: true });
  };

  const confirmDeletion = async () => {
    try {
      if (confirmDelete.isBulk) {
        await Promise.all(selectedCustomers.map(id => adminService.deleteUser(id)));
        await loadCustomers();
        setSelectedCustomers([]);
        setSelectAll(false);
        setError('');
        toast(t('customers.successBulkDeleted'), 'success');
      } else if (confirmDelete.customer) {
        await adminService.deleteUser(confirmDelete.customer.id);
        await loadCustomers();
        setError('');
        toast(t('customers.successDeleted'), 'success');
      }
    } catch (err) {
      console.error('Erreur suppression client:', err);
      setError(t('customers.errorDelete'));
      toast(t('customers.errorDelete'), 'error');
    } finally {
      setConfirmDelete({ open: false, customer: null, isBulk: false });
    }
  };

  const handleBulkActivate = async () => {
    try {
      await Promise.all(selectedCustomers.map(id => adminService.activateUser(id)));
      await loadCustomers();
      setSelectedCustomers([]);
      setSelectAll(false);
      setError('');
      toast(t('customers.successBulkActivated'), 'success');
    } catch (err) {
      console.error('Erreur activation en masse:', err);
      setError(t('customers.errorBulkActivate'));
    }
  };

  const handleCreateCustomer = async (event) => {
    event.preventDefault();

    if (!validateCustomerStep(2, 'create')) {
      toast(t('customers.errorValidation'), 'error');
      setError(t('customers.errorValidation'));
      return;
    }

    const normalizedPhone = normalizePhoneNumber(customerForm.phoneNumber);
    if (customerForm.phoneNumber && normalizedPhone.length !== 8) {
      const message = t('customers.errorPhoneInvalid');
      toast(message, 'error');
      setError(message);
      return;
    }

    const payload = {
      name: customerForm.name.trim(),
      email: customerForm.email.trim(),
      password: customerForm.password.trim(),
      phoneNumber: normalizedPhone,
      address: customerForm.address.trim(),
      city: customerForm.city.trim(),
      zipCode: customerForm.zipCode.trim(),
    };

    try {
      await adminService.createUser(payload);

      await loadCustomers();
      setError('');
      toast(t('customers.successCreated'), 'success');
      setShowCreateModal(false);
      resetCustomerForm();
      setCurrentPage(1);
    } catch (err) {
      console.error('Erreur création client:', err);
      const backendMessage = err?.message || t('customers.errorCreate');
      toast(backendMessage || t('customers.errorCreateFailed'), 'error');
      setError(backendMessage);
    }
  };

  const openCreateModal = () => {
    resetCustomerForm();
    setCurrentCreateStep(1);
    setCreateErrors({});
    setShowCreateModal(true);
  };

  const resetCustomerForm = () => {
    setCustomerForm({
      name: '',
      email: '',
      password: '',
      phoneNumber: '',
      address: '',
      city: '',
      zipCode: '',
    });
  };

  const refreshCustomers = () => {
    toast(t('common.refresh'), 'success');
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const handleExport = (format) => {
    const rows = filteredCustomers.map((customer) => ({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      zipCode: customer.zipCode,
      orders: customer.orders,
      spent: customer.spent,
      status: customer.status,
      joined: customer.joined,
    }));

    const headers = [
      { key: 'name', label: t('customers.name') },
      { key: 'email', label: t('customers.email') },
      { key: 'phone', label: t('customers.phone') },
      { key: 'address', label: t('customers.address') },
      { key: 'city', label: t('customers.city') },
      { key: 'zipCode', label: t('customers.zipCode') },
      { key: 'orders', label: t('customers.orders') },
      { key: 'spent', label: t('customers.spent') },
      { key: 'status', label: t('customers.status') },
      { key: 'joined', label: t('customers.joined') },
    ];

    if (format === 'csv') {
      exportToCSV(rows, 'clients', headers);
      toast(t('common.export'), 'success');
    } else if (format === 'excel') {
      downloadExcel('clients', rows, headers, 'Clients');
      toast(t('common.export'), 'success');
    } else if (format === 'json') {
      const { downloadJson } = require('../../utils/tableActions');
      downloadJson('clients.json', rows);
      toast(t('common.export'), 'success');
    } else if (format === 'pdf') {
      const content = `
        <html>
          <head><meta charset="utf-8" /><title>Clients</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #1a1a2e; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border: 1px solid #e9ecef; padding: 8px; text-align: left; font-size: 12px; }
            th { background: #f8f9fa; }
          </style>
          </head>
          <body>
            <h2>${t('customers.title')}</h2>
            <table>
              <thead><tr>${headers.map((header) => `<th>${header.label}</th>`).join('')}</tr></thead>
              <tbody>${rows.map((row) => `<tr>${headers.map((header) => `<td>${row[header.key] ?? ''}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
          </body>
        </html>
      `;
      const printWindow = window.open('', '_blank', 'width=900,height=700');
      if (printWindow) {
        printWindow.document.write(content);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => printWindow.print(), 250);
      }
      setFeedback({ type: 'success', message: t('customers.pdfPrint') });
    }
  };

  return (
    <div className="customers-page">
      {/* ===== HEADER ===== */}
      <AdminHeader
        title={t('customers.title')}
        description={t('customers.description')}
        icon={Users}
        actions={[
          {
            label: t('customers.refresh'),
            icon: <RefreshCw size={16} />,
            onClick: refreshCustomers,
            className: 'btn-export',
          },
          <AdminExportDropdown
            key="export"
            onExport={handleExport}
            formats={['csv', 'excel', 'json', 'pdf']}
          />,
        ]}
      />

      {feedback.message && (
        <div className={`feedback-banner ${feedback.type}`}>
          {feedback.message}
        </div>
      )}

      {/* Notes Section */}
      <AdminNotes
        warning={t('customers.notesWarning')}
        variant="warning"
      />

      <AdminConfirmDialog
        isOpen={confirmDelete.open}
        title={confirmDelete.isBulk ? t('customers.deleteBulkTitle') : t('customers.deleteTitle')}
        message={confirmDelete.isBulk
          ? t('customers.deleteBulkMessage')
          : `${t('customers.deleteMessage')} ${confirmDelete.customer?.name || ''} ?`}
        confirmText={t('customers.deleteConfirm')}
        cancelText={t('customers.cancel')}
        variant="danger"
        onConfirm={confirmDeletion}
        onCancel={() => setConfirmDelete({ open: false, customer: null, isBulk: false })}
      />

      {/* ===== TOOLBAR ===== */}
      <AdminToolbar
        searchPlaceholder={t('customers.searchPlaceholder')}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterButton={
          <AdminFilterButton
            activeFilterCount={
              (filterStatus !== 'all' ? 1 : 0) +
              (filterDate !== 'all' ? 1 : 0)
            }
            onClick={() => setShowFilterPanel(true)}
            isActive={filterStatus !== 'all' || filterDate !== 'all'}
          />
        }
        sortOptions={[
          { value: 'joined_desc', label: t('customers.sortRecent') },
          { value: 'joined_asc', label: t('customers.sortOld') },
          { value: 'name_asc', label: t('customers.sortNameAsc') },
          { value: 'name_desc', label: t('customers.sortNameDesc') },
          { value: 'orders_desc', label: t('customers.sortMostOrders') },
          { value: 'orders_asc', label: t('customers.sortLeastOrders') },
          { value: 'spent_desc', label: t('customers.sortMostSpent') },
          { value: 'spent_asc', label: t('customers.sortLeastSpent') },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        rightContent={
          <div className="pagination-info">
            <span>{filteredCustomers.length} {filteredCustomers.length > 1 ? t('customers.customerCount_plural') : t('customers.customerCount')}</span>
          </div>
        }
      />

      <AdminFilterPanel
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        onApply={(values) => {
          if (values.status) setFilterStatus(values.status);
          if (values.date) setFilterDate(values.date);
        }}
        onReset={() => {
          setFilterStatus('all');
          setFilterDate('all');
        }}
        filters={[
          {
            key: 'status',
            label: t('customers.status'),
            type: 'select',
            options: [
              { value: 'all', label: t('customers.allStatuses') },
              { value: 'active', label: t('customers.active') },
              { value: 'inactive', label: t('customers.inactive') }
            ],
            placeholder: t('customers.allStatuses')
          },
          {
            key: 'date',
            label: t('customers.joinDate'),
            type: 'select',
            options: [
              { value: 'all', label: t('customers.allDates') },
              { value: 'today', label: t('customers.today') },
              { value: 'week', label: t('customers.thisWeek') },
              { value: 'month', label: t('customers.thisMonth') },
              { value: 'year', label: t('customers.thisYear') }
            ],
            placeholder: t('customers.allDates')
          }
        ]}
        title={t('customers.filterCustomers')}
      />

      {/* ===== BULK ACTIONS ===== */}
      {selectedCustomers.length > 0 && (
        <div className="bulk-actions">
          <span>{selectedCustomers.length} {selectedCustomers.length > 1 ? t('customers.selected_plural') : t('customers.selected')}</span>
          <div className="bulk-actions-buttons">
            <button className="bulk-btn success" onClick={handleBulkActivate}>
              <UserCheck size={16} />
              {t('customers.activate')}
            </button>
            <button className="bulk-btn danger" onClick={handleBulkDelete}>
              <Trash2 size={16} />
              {t('customers.delete')}
            </button>
          </div>
        </div>
      )}

      {/* ===== TABLE ===== */}
      <div className="customers-table-card">
        <div className="table-wrapper">
          {loading ? (
            <AdminLoading message={t('customers.loading')} />
          ) : (
            <table className="customers-table">
              <thead>
                <tr>
                  <th className="checkbox-col">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th>{t('customers.customer')}</th>
                  <th>{t('customers.email')}</th>
                  <th>{t('customers.phone')}</th>
                  <th>{t('customers.address')}</th>
                  <th>{t('customers.orders')}</th>
                  <th>{t('customers.spent')}</th>
                  <th>{t('customers.status')}</th>
                  <th className="actions-header">{t('customers.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {pagination.items.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center" style={{ padding: '0' }}>
                      <AdminEmptyState 
                        icon="users"
                        title={t('customers.noCustomers')}
                        message={t('customers.noCustomersMessage')}
                      />
                    </td>
                  </tr>
                ) : (
                  pagination.items.map((customer) => (
                  <tr key={customer.id} className="customer-row">
                    <td className="checkbox-col">
                      <input
                        type="checkbox"
                        checked={selectedCustomers.includes(customer.id)}
                        onChange={() => toggleSelectCustomer(customer.id)}
                      />
                    </td>
                    <td>
                      <div className="customer-info">
                        <div className="customer-avatar" style={getAvatarStyle(customer.name)}>
                          {customer.profileImage && (
                            <img
                              src={customer.profileImage}
                              alt={customer.name}
                              className="customer-avatar-image"
                              onError={(event) => { event.currentTarget.style.display = 'none'; }}
                            />
                          )}
                          {getInitials(customer.name)}
                        </div>
                        <p className="customer-name">{customer.name}</p>
                      </div>
                    </td>
                    <td>
                      <div className="customer-email-cell">
                        <span>{customer.email}</span>
                        <span className="customer-joined">
                          <Clock size={12} />
                          Inscrit le {customer.joined}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="customer-phone-cell">{customer.phone}</span>
                    </td>
                    <td>
                      <div className="customer-address-cell">
                        <span className="address-line">{customer.address}</span>
                        {customer.city && (
                          <span className="city-line">
                            <MapPin size={12} />
                            {customer.city}
                            {customer.zipCode && `, ${customer.zipCode}`}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="customer-orders">{customer.orders}</span>
                    </td>
                    <td>
                      <span className="customer-spent">{customer.spent}</span>
                    </td>
                    <td>
                      <div className="admin-status-cell">
                        <AdminStatusSwitch
                          checked={customer.status === 'Actif'}
                          onChange={(checked) => handleToggleStatus(customer, checked)}
                          loading={isStatusLoading(customer.id)}
                          size="sm"
                          ariaLabel={`Activer ou désactiver ${customer.name}`}
                        />
                      </div>
                    </td>
                    <td>
                      <AdminActionButtons
                        onView={() => handleViewCustomer(customer)}
                        onDelete={() => handleDelete(customer)}
                        size="sm"
                        showToggleActive={true}
                        onToggleActive={() => handleToggleStatus(customer, customer.status !== 'Actif')}
                        isActive={customer.status === 'Actif'}
                      />
                    </td>
                  </tr>
                ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* ===== PAGINATION ===== */}
        {pagination.items.length > 0 && (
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
                totalItems={filteredCustomers.length}
                pageSize={pageSize}
                showInfo
              />
            )}
          </div>
        )}
      </div>

      {/* ===== MODAL CRÉATION ===== */}
      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Nouveau client</h3>
                <p>Créer un compte client</p>
              </div>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form className="modal-form customer-wizard-form" onSubmit={handleCreateCustomer}>
              <div className="wizard-stepper-block">
                <div className="wizard-topbar">
                  <div>
                    <p className="wizard-badge">Administration • Nouveau client</p>
                    <h3 className="wizard-title">Créer un client en {customerWizardSteps.length} étapes</h3>
                  </div>
                  <div className="wizard-progress-meta">Étape {currentCreateStep} sur {customerWizardSteps.length}</div>
                </div>

                <div className="wizard-progress-bar" aria-hidden="true">
                  <div className="wizard-progress-fill" style={{ width: `${Math.round((currentCreateStep / customerWizardSteps.length) * 100)}%` }} />
                </div>

                <div className="wizard-stepper-row" role="list" aria-label="Étapes du formulaire">
                  {customerWizardSteps.map((step) => {
                    const isActive = currentCreateStep === step.number;
                    const isComplete = currentCreateStep > step.number;
                    return (
                      <button
                        key={step.number}
                        type="button"
                        className={`wizard-step ${isActive ? 'active' : ''} ${isComplete ? 'complete' : ''}`.trim()}
                        onClick={() => handleCustomerStepClick(step.number, 'create')}
                      >
                        <span className="wizard-step-number">
                          {isComplete ? <span className="wizard-step-icon"><CheckCircle2 size={14} /></span> : step.number}
                        </span>
                        <span>{step.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="wizard-content">
                <div className="wizard-step-layout">
                  {currentCreateStep === 1 && (
                    <div className="form-section-container">
                      <div className="section-header">
                        <h3>
                          <Users size={18} className="section-icon" />
                          <span className="section-title">Informations de base</span>
                        </h3>
                      </div>
                      <div className="customer-form-grid">
                        <div className="customer-form-group">
                          <label>Nom complet <span className="required">*</span></label>
                          <input
                            type="text"
                            name="name"
                            value={customerForm.name}
                            onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                            placeholder="Karim Trabelsi"
                            className={createErrors.name ? 'error' : ''}
                          />
                          {createErrors.name && <span className="field-error">{createErrors.name}</span>}
                        </div>
                        <div className="customer-form-group">
                          <label>Email <span className="required">*</span></label>
                          <div className="input-wrapper">
                            <Mail size={18} className="input-icon" />
                            <input
                              type="email"
                              name="email"
                              value={customerForm.email}
                              onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                              placeholder="karim.trabelsi@gmail.com"
                              className={createErrors.email ? 'error' : ''}
                            />
                          </div>
                          {createErrors.email && <span className="field-error">{createErrors.email}</span>}
                        </div>
                        <div className="customer-form-group">
                          <label>Mot de passe <span className="required">*</span></label>
                          <div className="input-wrapper">
                            <Lock size={18} className="input-icon" />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              name="password"
                              value={customerForm.password}
                              onChange={(e) => setCustomerForm({ ...customerForm, password: e.target.value })}
                              placeholder="••••••••"
                              className={createErrors.password ? 'error' : ''}
                            />
                            <button
                              type="button"
                              className="password-toggle"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                          {createErrors.password && <span className="field-error">{createErrors.password}</span>}
                        </div>
                      </div>
                    </div>
                  )}

                  {currentCreateStep === 2 && (
                    <div className="form-section-container">
                      <div className="section-header">
                        <h3>
                          <MapPin size={18} className="section-icon" />
                          <span className="section-title">Adresse et coordonnées</span>
                        </h3>
                      </div>
                      <div className="customer-form-grid">
                        <div className="customer-form-group">
                          <label>Téléphone</label>
                          <div className="input-wrapper">
                            <Phone size={18} className="input-icon" />
                            <input
                              type="text"
                              name="phoneNumber"
                              value={customerForm.phoneNumber}
                              onChange={(e) => handlePhoneChange(e.target.value)}
                              placeholder="99234567"
                              inputMode="numeric"
                              maxLength={8}
                              className={createErrors.phoneNumber ? 'error' : ''}
                            />
                          </div>
                          {createErrors.phoneNumber && <span className="field-error">{createErrors.phoneNumber}</span>}
                        </div>
                        <div className="customer-form-group">
                          <label>Ville</label>
                          <input
                            type="text"
                            name="city"
                            value={customerForm.city}
                            onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
                            placeholder="Tunis"
                          />
                        </div>
                        <div className="customer-form-group">
                          <label>Code postal</label>
                          <input
                            type="text"
                            name="zipCode"
                            value={customerForm.zipCode}
                            onChange={(e) => setCustomerForm({ ...customerForm, zipCode: e.target.value })}
                            placeholder="7500"
                          />
                        </div>
                        <div className="customer-form-group full-width">
                          <label>Adresse</label>
                          <textarea
                            name="address"
                            value={customerForm.address}
                            onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
                            rows="3"
                            placeholder="15 Rue de la Libertés"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="wizard-actions">
                  <div className="wizard-navigation">
                    <button type="button" className="btn-secondary" onClick={() => setCurrentCreateStep(prev => Math.max(prev - 1, 1))} disabled={currentCreateStep === 1}>
                      <ChevronLeft size={16} />
                      Retour
                    </button>
                    {currentCreateStep < customerWizardSteps.length ? (
                      <button type="button" className="btn-primary" onClick={() => handleCustomerNextStep('create')}>
                        Suivant
                        <ChevronRight size={16} />
                      </button>
                    ) : (
                      <button type="submit" className="btn-primary">
                        Créer le client
                      </button>
                    )}
                  </div>
                  <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>
                    Annuler
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL DÉTAIL ===== */}
      {/* ===== DRAWER DÉTAIL CLIENT ===== */}
      {showDetailModal && selectedCustomer && (
        <>
          <div className="drawer-backdrop" onClick={() => setShowDetailModal(false)} />
          <aside className="subcategory-drawer customer-detail-drawer" role="dialog" aria-label="Détails du client">
            <div className="drawer-header">
              <div>
                <h3>Détails du client</h3>
                <p>{selectedCustomer.name}</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setShowDetailModal(false)} aria-label="Fermer le panneau">
                <X size={16} />
              </button>
            </div>

            <div className="customer-detail-drawer-body">
              {/* Hero Section with Avatar and Status */}
              <section className="drawer-surface">
                <div className="drawer-card-header">
                  <div className="customer-detail-avatar" style={getAvatarStyle(selectedCustomer.name)}>
                    {selectedCustomer.profileImage && (
                      <img
                        src={selectedCustomer.profileImage}
                        alt={selectedCustomer.name}
                        className="customer-avatar-image"
                        onError={(event) => { event.currentTarget.style.display = 'none'; }}
                      />
                    )}
                    {getInitials(selectedCustomer.name)}
                  </div>
                  <div>
                    <span className="eyebrow">Profil Client</span>
                    <h4>{selectedCustomer.name}</h4>
                  </div>
                  <div className="drawer-status-stack">
                    {getStatusBadge(selectedCustomer.status)}
                  </div>
                </div>
              </section>

              {/* Key Metrics */}
              <section className="drawer-surface">
                <div className="drawer-grid metrics-grid">
                  <div className="drawer-section-card metric-card">
                    <div className="metric-icon">
                      <ShoppingBag size={18} />
                    </div>
                    <div className="metric-content">
                      <span className="metric-label">Commandes</span>
                      <span className="metric-value">{selectedCustomer.orders}</span>
                    </div>
                  </div>

                  <div className="drawer-section-card metric-card">
                    <div className="metric-icon">
                      <DollarSign size={18} />
                    </div>
                    <div className="metric-content">
                      <span className="metric-label">Dépenses</span>
                      <span className="metric-value">{selectedCustomer.spent}</span>
                    </div>
                  </div>

                  <div className="drawer-section-card metric-card">
                    <div className="metric-icon">
                      <Calendar size={18} />
                    </div>
                    <div className="metric-content">
                      <span className="metric-label">Membre depuis</span>
                      <span className="metric-value">{selectedCustomer.joined}</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Personal Information */}
              <section className="drawer-surface">
                <div className="drawer-grid">
                  <div className="drawer-section-card full-width">
                    <div className="section-title">
                      <User size={16} />
                      <span>Informations Personnelles</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row">
                        <span className="label">Nom complet</span>
                        <strong>{selectedCustomer.name}</strong>
                      </div>
                      <div className="detail-row">
                        <span className="label">Profil ID</span>
                        <strong className="id-value">{selectedCustomer.id}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Contact Details */}
              <section className="drawer-surface">
                <div className="drawer-grid">
                  <div className="drawer-section-card full-width">
                    <div className="section-title">
                      <Mail size={16} />
                      <span>Coordonnées</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row">
                        <span className="label">Email</span>
                        <a href={`mailto:${selectedCustomer.email}`} className="detail-link">
                          {selectedCustomer.email}
                        </a>
                      </div>
                      <div className="detail-row">
                        <span className="label">Téléphone</span>
                        <strong>{selectedCustomer.phone || '—'}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Account Information */}
              <section className="drawer-surface">
                <div className="drawer-grid">
                  <div className="drawer-section-card full-width">
                    <div className="section-title">
                      <User size={16} />
                      <span>Informations du Compte</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row">
                        <span className="label">Statut</span>
                        <span className={`account-status ${selectedCustomer.status === 'Actif' ? 'active' : 'inactive'}`}>
                          {selectedCustomer.status === 'Actif' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                          {selectedCustomer.status}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Type de membre</span>
                        <strong>Standard</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Address */}
              {(selectedCustomer.address || selectedCustomer.city) && (
                <section className="drawer-surface">
                  <div className="drawer-grid">
                    <div className="drawer-section-card full-width">
                      <div className="section-title">
                        <MapPin size={16} />
                        <span>Adresse</span>
                      </div>
                      <div className="detail-list">
                        <div className="detail-row full-width-row">
                          <span className="label">Adresse complète</span>
                          <div className="address-block">
                            <strong>{selectedCustomer.address || 'Non renseignée'}</strong>
                            {selectedCustomer.city && (
                              <span className="address-detail">
                                {selectedCustomer.city}{selectedCustomer.zipCode ? `, ${selectedCustomer.zipCode}` : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Order Summary */}
              <section className="drawer-surface">
                <div className="drawer-grid">
                  <div className="drawer-section-card full-width">
                    <div className="section-title">
                      <ShoppingBag size={16} />
                      <span>Résumé des Commandes</span>
                    </div>
                    <div className="summary-grid">
                      <div className="summary-item">
                        <span className="summary-label">Nombre de commandes</span>
                        <span className="summary-value">{selectedCustomer.orders}</span>
                      </div>
                      <div className="summary-item">
                        <span className="summary-label">Total dépensé</span>
                        <span className="summary-value highlight">{selectedCustomer.spent}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Activity */}
              <section className="drawer-surface">
                <div className="drawer-grid">
                  <div className="drawer-section-card full-width">
                    <div className="section-title">
                      <Clock size={16} />
                      <span>Activité</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row">
                        <span className="label">Date d'inscription</span>
                        <strong>{selectedCustomer.joined}</strong>
                      </div>
                      <div className="detail-row">
                        <span className="label">Dernière visite</span>
                        <strong>{selectedCustomer.joined}</strong>
                      </div>
                      <div className="detail-row">
                        <span className="label">Compte créé</span>
                        <strong>{selectedCustomer.joined}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}