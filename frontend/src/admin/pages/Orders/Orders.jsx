// src/admin/pages/Orders/Orders.jsx
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Clock, Package, RefreshCw, CheckCircle, XCircle,
  Download, ShoppingBag, Truck,
  Calendar, Search, User, CreditCard,
  MapPin, Phone, Mail, MoreVertical,
  Printer, Send, X, Archive, RotateCcw,
  Ban
} from 'lucide-react';
import { useToast } from '../../../shared/contexts/ToastContext';
import adminService from '../../../services/adminService';
import { downloadCsv } from '../../utils/tableActions';
import AdminStats from '../../components/shared/AdminStats';
import AdminCard from '../../components/shared/AdminCard';
import OrderFilters from './OrdersFilters';
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import AdminButton from '../../components/shared/AdminButton';
import AdminInput from '../../components/shared/AdminInput';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminFilterButton from '../../components/shared/AdminFilterButton';
import AdminFilterPanel from '../../components/shared/AdminFilterPanel';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminError from '../../components/shared/AdminError';
import AdminPagination from '../../components/shared/AdminPagination';
import AdminActionButtons from '../../components/shared/AdminActionButtons';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminNotes from '../../components/shared/AdminNotes';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import useOrders from '../../hooks/orders/useOrders';
import { getAvatarStyle, getInitials } from '../../utils/avatarUtils';
import { formatPrice } from '../../../shared/utils/formatters';
import './Orders.css';

export default function Orders() {
  const { t } = useTranslation();
  const {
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
  } = useOrders();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [pendingAction, setPendingAction] = useState(null); // 'cancel' or 'restore'
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const { toast } = useToast();

  const getAddressLine = (address) => {
    if (!address) return '—';
    if (typeof address === 'string') return address;
    const street = address.street || '—';
    const city = address.city || '';
    const postalCode = address.postalCode || '';
    const country = address.country || '';
    return [street, `${postalCode} ${city}`.trim(), country].filter(Boolean).join(', ');
  };

  const getArchiveStatIcon = (title) => {
    switch (title) {
      case 'Livrées':
        return <CheckCircle size={24} />;
      case 'Annulées':
        return <Ban size={24} />;
      case 'Total Archives':
        return <Archive size={24} />;
      default:
        return <Package size={24} />;
    }
  };

  const getOrderItems = () => {
    if (!selectedOrder?.raw?.items) return [];
    return selectedOrder.raw.items;
  };

  // ===== COMPOSANTS UI =====
  const getStatusBadge = (status) => {
    const configs = {
      'En attente': { className: 'status-pending', icon: <Clock size={12} /> },
      'En préparation': { className: 'status-preparing', icon: <Package size={12} /> },
      'Expédiée': { className: 'status-shipped', icon: <Truck size={12} /> },
      'Livrée': { className: 'status-delivered', icon: <CheckCircle size={12} /> },
      'Annulée': { className: 'status-cancelled', icon: <XCircle size={12} /> },
    };
    const config = configs[status] || configs['En attente'];
    return (
      <span className={`status-badge ${config.className}`}>
        {config.icon}
        {status}
      </span>
    );
  };

  const getPaymentStatusBadge = (status) => {
    const configs = {
      'Payée': { className: 'payment-paid', icon: <CheckCircle size={12} /> },
      'En attente': { className: 'payment-pending', icon: <Clock size={12} /> },
      'Échouée': { className: 'payment-failed', icon: <XCircle size={12} /> },
      'Remboursé': { className: 'payment-refunded', icon: <RefreshCw size={12} /> },
    };
    const config = configs[status] || configs['En attente'];
    return (
      <span className={`payment-badge ${config.className}`}>
        {config.icon}
        {status}
      </span>
    );
  };

  const refreshOrders = () => {
    toast(t('common.refresh'), 'success');
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  // ===== ACTIONS SUR LES COMMANDES =====
  const handleViewOrder = (order) => {
    setSelectedOrder(order);
  };

  const handleStatusChange = async (order, nextStatus) => {
    try {
      await adminService.updateOrderStatus(order.backendId, nextStatus);
      await loadOrders();
      setError('');
    } catch (err) {
      console.error('Erreur mise à jour commande:', err);
      setError(t('orders.errorUpdateStatus'));
    }
  };

  const handleCancel = (order) => {
    setPendingOrder(order);
    setPendingAction('cancel');
    setConfirmOpen(true);
  };

  const handleRestore = (order) => {
    setPendingOrder(order);
    setPendingAction('restore');
    setConfirmOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!pendingOrder || !pendingAction) return;
    try {
      setConfirmLoading(true);
      
      if (pendingAction === 'cancel') {
        await adminService.cancelOrder(pendingOrder.backendId);
        toast(t('orders.successCancelled'), 'success');
      } else if (pendingAction === 'restore') {
        await adminService.updateOrderStatus(pendingOrder.backendId, 'En attente');
        toast(t('orders.successRestored'), 'success');
      }
      
      await loadOrders();
      setError('');
    } catch (err) {
      console.error('Erreur action commande:', err);
      setError(pendingAction === 'cancel' ? t('orders.errorCancel') : t('orders.errorRestore'));
    } finally {
      setConfirmLoading(false);
      setConfirmOpen(false);
      setPendingOrder(null);
      setPendingAction(null);
    }
  };



  const handleExport = (format) => {
    const data = orders.map((order) => ({
      id: order.id,
      customer: order.customer,
      total: order.total,
      status: order.status,
      payment: order.payment,
      date: order.date,
    }));

    const headers = [
      { key: 'id', label: t('orders.order') },
      { key: 'customer', label: t('orders.customer') },
      { key: 'total', label: t('orders.total') },
      { key: 'status', label: t('orders.status') },
      { key: 'payment', label: t('orders.payment') },
      { key: 'date', label: t('orders.date') },
    ];

    if (format === 'csv') {
      downloadCsv('commandes.csv', data, headers);
    } else if (format === 'excel') {
      const { downloadExcel } = require('../../utils/tableActions');
      downloadExcel('commandes.xls', data, headers, 'Commandes');
    } else if (format === 'json') {
      const { downloadJson } = require('../../utils/tableActions');
      downloadJson('commandes.json', data);
    } else if (format === 'pdf') {
      console.log('PDF export not yet implemented');
    }
    toast(t('common.export'), 'success');
  };

  // ===== RENDU =====
  return (
    <div className="orders-page">
      {/* ===== HEADER ===== */}
      <AdminHeader
        title={t('orders.title')}
        description={t('orders.description')}
        icon={ShoppingBag}
        actions={[
          {
            label: t('orders.refresh'),
            icon: <RefreshCw size={16} />,
            onClick: refreshOrders,
            className: 'btn-export',
          },
          <AdminExportDropdown
            key="export"
            onExport={handleExport}
            formats={['csv', 'excel', 'json', 'pdf']}
          />,
          {
            label: showArchived ? t('orders.activeOrders') : t('orders.archivedOrders'),
            icon: <Archive size={16} />,
            onClick: () => setShowArchived(!showArchived),
            className: 'btn-archive'
          }
        ]}
      />

      {/* Notes Section */}
      {showArchived && (
        <>
          <div className="archive-stats-horizontal">
            {archiveStats.map((stat, index) => (
              <div key={index} className="archive-stat-card">
                <div className={`archive-stat-icon ${stat.color}`}>
                  {getArchiveStatIcon(stat.title)}
                </div>
                <div className="archive-stat-content">
                  <p className="archive-stat-value">{stat.value}</p>
                  <p className="archive-stat-label">{stat.title}</p>
                  <p className="archive-stat-subtitle">{stat.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
          <AdminNotes
            warning={t('orders.archiveNote')}
            variant="info"
          />
        </>
      )}
      {!showArchived && (
        <AdminNotes
          warning={t('orders.notesWarning')}
          variant="warning"
        />
      )}

      {/* Toolbar */}
      <AdminToolbar
        searchPlaceholder={t('orders.searchPlaceholder')}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterButton={
          <AdminFilterButton
            activeFilterCount={
              (filterStatus !== 'all' ? 1 : 0) +
              (filterPayment !== 'all' ? 1 : 0)
            }
            onClick={() => setShowFilterPanel(true)}
            isActive={filterStatus !== 'all' || filterPayment !== 'all'}
          />
        }
        sortOptions={[
          { value: 'date', label: t('orders.sortDateRecent') },
          { value: 'date_desc', label: t('orders.sortDateOld') },
          { value: 'amount', label: t('orders.sortAmountAsc') },
          { value: 'amount_desc', label: t('orders.sortAmountDesc') },
          { value: 'status', label: t('orders.sortStatus') },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        rightContent={
          <div className="pagination-info">
            <span>{showArchived ? archivedOrders.length : activeOrders.length} {showArchived ? (archivedOrders.length > 1 ? t('orders.orderCount_plural') : t('orders.orderCount')) : (activeOrders.length > 1 ? t('orders.orderCount_plural') : t('orders.orderCount'))}</span>
          </div>
        }
      />

      <AdminFilterPanel
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        onApply={(values) => {
          setFilterStatus(values.status || 'all');
          setFilterPayment(values.payment || 'all');
          setDateRangeStart(values.dateRange_start || '');
          setDateRangeEnd(values.dateRange_end || '');
        }}
        onReset={() => {
          setFilterStatus('all');
          setFilterPayment('all');
          setDateRangeStart('');
          setDateRangeEnd('');
        }}
        filters={[
          {
            key: 'status',
            label: t('orders.status'),
            type: 'select',
            options: [
              { value: 'all', label: t('orders.allStatuses') },
              { value: 'En attente', label: t('orders.pending') },
              { value: 'En préparation', label: t('orders.preparing') },
              { value: 'Expédiée', label: t('orders.shipped') },
              { value: 'Livrée', label: t('orders.delivered') },
              { value: 'Annulée', label: t('orders.cancelled') }
            ],
            placeholder: t('orders.allStatuses')
          },
          {
            key: 'payment',
            label: t('orders.payment'),
            type: 'select',
            options: [
              { value: 'all', label: t('orders.allPayments') },
              { value: 'Payée', label: t('orders.paid') },
              { value: 'En attente', label: t('orders.pending') },
              { value: 'Échouée', label: t('orders.failed') },
              { value: 'Remboursée', label: t('orders.refunded') }
            ],
            placeholder: t('orders.allPayments')
          },
          {
            key: 'dateRange',
            label: t('orders.dateRange'),
            type: 'dateRange',
            startPlaceholder: t('orders.startDate'),
            endPlaceholder: t('orders.endDate')
          }
        ]}
        title={t('orders.filterOrders')}
      />

      {/* ===== TABLE ===== */}
      <div className="orders-table-card">
        {/* Error */}
        {error && <AdminError message={error} onRetry={loadOrders} />}

        {/* Table */}
        <div className="table-wrapper">
          {loading ? (
            <AdminLoading message={t('orders.loading')} />
          ) : (
            <>
              {!showArchived && (
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>{t('orders.order')}</th>
                      <th>{t('orders.customer')}</th>
                      <th>{t('orders.total')}</th>
                      <th>{t('orders.status')}</th>
                      <th>{t('orders.payment')}</th>
                      <th>{t('orders.date')}</th>
                      <th className="actions-header">{t('orders.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activePagination.items.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center" style={{ padding: '0' }}>
                          <AdminEmptyState 
                            icon="package"
                            title={t('orders.noOrders')}
                            message={t('orders.noOrdersMessage')}
                          />
                        </td>
                      </tr>
                    ) : (
                      activePagination.items.map((order) => (
                        <React.Fragment key={order.backendId}>
                          <tr className="order-row">
                            <td>
                              <div className="order-id-cell">
                                <span className="order-id">{order.id}</span>
                                <span className="order-items">{order.items} {t('orders.items')}</span>
                              </div>
                            </td>
                            <td>
                              <div className="customer-info">
                                <p className="customer-name">{order.customer}</p>
                                <span className="customer-email">{order.email}</span>
                              </div>
                            </td>
                            <td>
                              <span className="order-total">{order.total}</span>
                            </td>
                            <td>{getStatusBadge(order.status)}</td>
                            <td>{getPaymentStatusBadge(order.paymentStatus)}</td>
                            <td>
                              <span className="order-date">{order.date}</span>
                            </td>
                            <td>
                              <AdminActionButtons
                                onView={() => handleViewOrder(order)}
                                onEdit={() => {
                                  const nextStatus = order.statusKey === 'PENDING' ? 'PROCESSING' : 
                                                    order.statusKey === 'PROCESSING' ? 'SHIPPED' : 
                                                    order.statusKey === 'SHIPPED' ? 'DELIVERED' : 'PENDING';
                                  handleStatusChange(order, nextStatus);
                                }}
                                onDelete={() => handleCancel(order)}
                                editTooltip={t('orders.editStatus')}
                                deleteTooltip={t('orders.cancelText')}
                                size="sm"
                                showPrint={true}
                                onPrint={() => window.print()}
                              />
                            </td>
                          </tr>
                        </React.Fragment>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {showArchived && (
                <table className="orders-table orders-table-archived">
                  <thead>
                    <tr>
                      <th>{t('orders.order')}</th>
                      <th>{t('orders.customer')}</th>
                      <th>{t('orders.total')}</th>
                      <th>{t('orders.status')}</th>
                      <th>{t('orders.payment')}</th>
                      <th>{t('orders.date')}</th>
                      <th className="actions-header">{t('orders.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {archivedPagination.items.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center" style={{ padding: '0' }}>
                          <AdminEmptyState 
                            icon="archive"
                            title={t('orders.noArchivedOrders')}
                            message={t('orders.noArchivedOrdersMessage')}
                          />
                        </td>
                      </tr>
                    ) : (
                      archivedPagination.items.map((order) => (
                        <React.Fragment key={order.backendId}>
                          <tr className="order-row">
                            <td>
                              <div className="order-id-cell">
                                <span className="order-id">{order.id}</span>
                                <span className="order-items">{order.items} {t('orders.items')}</span>
                              </div>
                            </td>
                            <td>
                              <div className="customer-info">
                                <p className="customer-name">{order.customer}</p>
                                <span className="customer-email">{order.email}</span>
                              </div>
                            </td>
                            <td>
                              <span className="order-total">{order.total}</span>
                            </td>
                            <td>{getStatusBadge(order.status)}</td>
                            <td>{getPaymentStatusBadge(order.paymentStatus)}</td>
                            <td>
                              <span className="order-date">{order.date}</span>
                            </td>
                            <td>
                              <AdminActionButtons
                                onView={() => handleViewOrder(order)}
                                showEdit={false}
                                showDelete={false}
                                showPrint={true}
                                onPrint={() => window.print()}
                                showRestore={true}
                                onRestore={() => handleRestore(order)}
                                size="sm"
                              />
                            </td>
                          </tr>
                        </React.Fragment>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>

        {/* ===== PAGINATION ===== */}
        {!loading && (
          <div className="custom-pagination">
            <div className="page-size-selector">
              <label htmlFor="page-size">{t('categories.showing')}</label>
              <select
                id="page-size"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                  setArchivedCurrentPage(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
              <span>{pageSize} / page</span>
            </div>
            {showArchived ? (
              archivedPagination.totalPages > 1 && (
                <AdminPagination
                  currentPage={archivedPagination.currentPage}
                  totalPages={archivedPagination.totalPages}
                  onPageChange={setArchivedCurrentPage}
                  totalItems={archivedOrders.length}
                  pageSize={pageSize}
                  showInfo
                />
              )
            ) : (
              activePagination.totalPages > 1 && (
                <AdminPagination
                  currentPage={activePagination.currentPage}
                  totalPages={activePagination.totalPages}
                  onPageChange={setCurrentPage}
                  totalItems={activeOrders.length}
                  pageSize={pageSize}
                  showInfo
                />
              )
            )}
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <AdminConfirmDialog
        isOpen={confirmOpen}
        onClose={() => {
          setConfirmOpen(false);
          setPendingOrder(null);
          setPendingAction(null);
        }}
        onConfirm={handleConfirmAction}
        loading={confirmLoading}
        title={pendingAction === 'restore' ? t('orders.restoreConfirmTitle') : t('orders.cancelConfirmTitle')}
        message={pendingAction === 'restore' 
          ? t('orders.restoreConfirmMessage', { orderId: pendingOrder?.id })
          : t('orders.cancelConfirmMessage', { orderId: pendingOrder?.id })
        }
        confirmText={pendingAction === 'restore' ? t('orders.restore') : t('orders.cancelText')}
        cancelText={t('common.cancel')}
        variant={pendingAction === 'restore' ? 'success' : 'danger'}
      />

      {selectedOrder && (
        <>
          <div className="drawer-backdrop" onClick={() => setSelectedOrder(null)} />
          <aside className="subcategory-drawer order-detail-drawer" role="dialog" aria-label="Détails de la commande">
            <div className="drawer-header">
              <div>
                <h3>Informations de la commande</h3>
                <p>{selectedOrder.id} • {selectedOrder.customer}</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setSelectedOrder(null)} aria-label="Fermer le panneau">
                <X size={16} />
              </button>
            </div>

            <div className="order-detail-drawer-body">
              <section className="drawer-surface">
                <div className="drawer-card-header">
                  <div>
                    <span className="eyebrow">Order Information</span>
                    <h4>{selectedOrder.id}</h4>
                  </div>
                  <div className="drawer-status-stack">
                    {getStatusBadge(selectedOrder.status)}
                    {getPaymentStatusBadge(selectedOrder.paymentStatus)}
                  </div>
                </div>

                <div className="drawer-grid">
                  <div className="drawer-section-card">
                    <div className="section-title">
                      <User size={16} />
                      <span>Informations client</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row"><span>Nom</span><strong>{selectedOrder.customer}</strong></div>
                      <div className="detail-row"><span>Email</span><strong>{selectedOrder.email}</strong></div>
                      <div className="detail-row"><span>Téléphone</span><strong>{selectedOrder.phone || '—'}</strong></div>
                    </div>
                  </div>

                  <div className="drawer-section-card">
                    <div className="section-title">
                      <MapPin size={16} />
                      <span>Adresse de livraison</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row"><span>Adresse</span><strong>{getAddressLine(selectedOrder.address)}</strong></div>
                      <div className="detail-row"><span>Suivi</span><strong>{selectedOrder.tracking || '—'}</strong></div>
                      <div className="detail-row"><span>Date</span><strong>{selectedOrder.date}</strong></div>
                    </div>
                  </div>

                  <div className="drawer-section-card">
                    <div className="section-title">
                      <CreditCard size={16} />
                      <span>Paiement</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row"><span>Méthode</span><strong>{selectedOrder.payment}</strong></div>
                      <div className="detail-row"><span>Statut</span><strong>{selectedOrder.paymentStatus || '—'}</strong></div>
                      <div className="detail-row"><span>Livraison</span><strong>{selectedOrder.raw?.deliveryMethod || 'Standard'}</strong></div>
                    </div>
                  </div>

                  <div className="drawer-section-card full-width">
                    <div className="section-title">
                      <Package size={16} />
                      <span>Articles commandés</span>
                    </div>
                    <div className="order-items-list">
                      {getOrderItems().length > 0 ? (
                        getOrderItems().map((item, index) => (
                          <div className="order-item-row" key={`${item.productId || item.id || index}-${index}`}>
                            <div>
                              <strong>{item.productName || `Article ${index + 1}`}</strong>
                              <span>{item.quantity || 0} x {item.unitPrice ? formatPrice(item.unitPrice, 'TND') : '—'}</span>
                            </div>
                            <span className="order-item-total">{item.subtotal ? formatPrice(item.subtotal, 'TND') : '—'}</span>
                          </div>
                        ))
                      ) : (
                        <div style={{ color: '#6c757d', fontSize: '14px', textAlign: 'center', padding: '20px' }}>
                          Aucun article détaillé disponible
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="drawer-section-card">
                    <div className="section-title">
                      <ShoppingBag size={16} />
                      <span>Résumé</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row"><span>Articles</span><strong>{selectedOrder.items}</strong></div>
                      <div className="detail-row"><span>Total</span><strong>{selectedOrder.total}</strong></div>
                      <div className="detail-row"><span>Statut</span><strong>{selectedOrder.status}</strong></div>
                    </div>
                  </div>

                  <div className="drawer-section-card">
                    <div className="section-title">
                      <Truck size={16} />
                      <span>Status</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row"><span>Commande</span><strong>{selectedOrder.status}</strong></div>
                      <div className="detail-row"><span>Paiement</span><strong>{selectedOrder.paymentStatus || '—'}</strong></div>
                      <div className="detail-row"><span>Livraison</span><strong>{selectedOrder.tracking || '—'}</strong></div>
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