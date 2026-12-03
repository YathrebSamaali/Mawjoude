// src/admin/pages/Shops/Shops.jsx
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Store, Plus, Search, Filter, MapPin, Star, Users, Package, MoreVertical, Edit, Trash2, Eye, Check, X, Shield, RefreshCw } from 'lucide-react';
import { adminService } from '../../../services/adminService';
import AdminPagination from '../../components/shared/AdminPagination';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminError from '../../components/shared/AdminError';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminNotes from '../../components/shared/AdminNotes';
import AdminActionButtons from '../../components/shared/AdminActionButtons';
import { ShopDrawer } from '../../components/shared/AdminDrawer';
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import '../../components/shared/AdminDrawer.css';
import './Shops.css';

export default function Shops() {
  const { t } = useTranslation();
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [totalShops, setTotalShops] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedShop, setSelectedShop] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingShop, setPendingShop] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  useEffect(() => {
    loadShops();
  }, [currentPage, pageSize, statusFilter, sortBy, sortOrder]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const loadShops = async () => {
    try {
      setLoading(true);
      setError('');
      
      let response;
      if (statusFilter === 'ALL') {
        response = await adminService.getVendors(currentPage - 1, pageSize, sortBy, sortOrder);
      } else if (statusFilter === 'PENDING') {
        response = await adminService.getPendingVendors(currentPage - 1, pageSize, sortBy, sortOrder);
      } else {
        response = await adminService.getVendorsByStatus(statusFilter, currentPage - 1, pageSize, sortBy, sortOrder);
      }
      
      setShops(response.items || []);
      setTotalPages(response.totalPages || 0);
      setTotalShops(response.total || 0);
    } catch (err) {
      setError(err.message || 'Erreur de chargement des boutiques');
      setShops([]);
    } finally {
      setLoading(false);
    }
  };

  const refreshShops = () => {
    loadShops();
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleStatusFilterChange = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleDelete = (shop) => {
    setPendingShop(shop);
    setConfirmOpen(true);
  };

  const confirmDeleteShop = async () => {
    if (!pendingShop) return;
    try {
      setConfirmLoading(true);
      await adminService.deleteVendor(pendingShop.id);
      setShops(shops.filter(shop => shop.id !== pendingShop.id));
      setTotalShops(prev => prev - 1);
      setError('');
    } catch (err) {
      setError(err.message || 'Erreur de suppression');
    } finally {
      setConfirmLoading(false);
      setConfirmOpen(false);
      setPendingShop(null);
    }
  };

  const handleApprove = async (id) => {
    try {
      await adminService.approveVendor(id);
      loadShops();
    } catch (err) {
      setError(err.message || 'Erreur d\'approbation');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Raison du rejet (optionnel):');
    try {
      await adminService.rejectVendor(id, reason);
      loadShops();
    } catch (err) {
      setError(err.message || 'Erreur de rejet');
    }
  };

  const handleSuspend = async (id) => {
    const reason = prompt('Raison de la suspension (optionnel):');
    try {
      await adminService.suspendVendor(id, reason);
      loadShops();
    } catch (err) {
      setError(err.message || 'Erreur de suspension');
    }
  };

  const handleReactivate = async (id) => {
    try {
      await adminService.reactivateVendor(id);
      loadShops();
    } catch (err) {
      setError(err.message || 'Erreur de réactivation');
    }
  };

  const handleViewShop = (shop) => {
    setSelectedShop(shop);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedShop(null);
  };

  const filteredShops = shops.filter(shop => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      shop.businessName?.toLowerCase().includes(query) ||
      shop.email?.toLowerCase().includes(query) ||
      shop.storeCity?.toLowerCase().includes(query) ||
      shop.contactName?.toLowerCase().includes(query)
    );
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return { bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981' };
      case 'PENDING': return { bg: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' };
      case 'SUSPENDED': return { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' };
      case 'REJECTED': return { bg: 'rgba(107, 114, 128, 0.1)', color: '#6b7280' };
      default: return { bg: 'rgba(107, 114, 128, 0.1)', color: '#6b7280' };
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'APPROVED': return 'ACTIF';
      case 'PENDING': return 'EN ATTENTE';
      case 'SUSPENDED': return 'SUSPENDU';
      case 'REJECTED': return 'REJETÉ';
      default: return status;
    }
  };

  const pagination = {
    currentPage,
    totalPages,
    items: filteredShops,
    totalItems: totalShops
  };

  return (
    <div className="shops-page">
      <AdminHeader
        title="Boutiques"
        description="Gestion des boutiques vendeurs"
        icon={Store}
        actions={[
          {
            label: 'Actualiser',
            icon: <RefreshCw size={16} />,
            onClick: refreshShops,
            className: 'btn-export',
          },
          {
            label: 'Nouvelle Boutique',
            icon: <Plus size={16} />,
            onClick: () => {},
            className: 'btn-primary',
          },
        ]}
      />

      <AdminNotes
        warning="Gérez les boutiques vendeurs et leurs statuts"
        variant="warning"
      />

      {error && <AdminError message={error} onRetry={loadShops} />}

      <AdminToolbar
        searchPlaceholder="Rechercher une boutique..."
        searchTerm={searchQuery}
        onSearchChange={setSearchQuery}
        rightContent={
          <div className="toolbar-right">
            <div className="sort-selector">
              <label>Trier par:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="createdAt">Date d'inscription</option>
                <option value="businessName">Nom de la boutique</option>
                <option value="totalSales">Ventes</option>
                <option value="totalRevenue">Chiffre d'affaires</option>
              </select>
              <button
                className="sort-order-btn"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>
            <div className="pagination-info">
              <span>{totalShops} {totalShops > 1 ? 'boutiques' : 'boutique'}</span>
            </div>
          </div>
        }
      />

      <div className="toolbar-filters">
        <button
          className={`filter-chip ${statusFilter === 'ALL' ? 'active' : ''}`}
          onClick={() => handleStatusFilterChange('ALL')}
        >
          Toutes
        </button>
        <button
          className={`filter-chip ${statusFilter === 'PENDING' ? 'active' : ''}`}
          onClick={() => handleStatusFilterChange('PENDING')}
        >
          En attente
        </button>
        <button
          className={`filter-chip ${statusFilter === 'APPROVED' ? 'active' : ''}`}
          onClick={() => handleStatusFilterChange('APPROVED')}
        >
          Actives
        </button>
        <button
          className={`filter-chip ${statusFilter === 'SUSPENDED' ? 'active' : ''}`}
          onClick={() => handleStatusFilterChange('SUSPENDED')}
        >
          Suspendues
        </button>
        <button
          className={`filter-chip ${statusFilter === 'REJECTED' ? 'active' : ''}`}
          onClick={() => handleStatusFilterChange('REJECTED')}
        >
          Rejetées
        </button>
      </div>

      <div className="admin-table-card">
        {loading ? (
          <AdminLoading message="Chargement des boutiques..." />
        ) : (
          <>
            <div className="shops-grid">
              {pagination.items.length === 0 ? (
                <AdminEmptyState 
                  icon="store"
                  title="Aucune boutique"
                  message="Aucune boutique trouvée"
                />
              ) : (
                pagination.items.map((shop) => {
                  const statusStyle = getStatusColor(shop.status);
                  const statusLabel = getStatusLabel(shop.status);
                  return (
                    <div key={shop.id} className="shop-card">
                      <div className="shop-card-header">
                        <div className="shop-icon">
                          {shop.logoUrl ? (
                            <img src={shop.logoUrl} alt={shop.businessName} />
                          ) : (
                            <Store size={24} />
                          )}
                        </div>
                        <div className="shop-status" style={{ background: statusStyle.bg, color: statusStyle.color }}>
                          {statusLabel}
                        </div>
                      </div>
                      <div className="shop-card-body">
                        <h3>{shop.businessName || shop.contactName}</h3>
                        <p className="shop-owner">{shop.contactName || `${shop.firstName} ${shop.lastName}`}</p>
                        <p className="shop-email">{shop.email}</p>
                        
                        {shop.phone && (
                          <p className="shop-phone">
                            <span>📞 {shop.phone}</span>
                          </p>
                        )}
                        
                        <div className="shop-location">
                          <MapPin size={14} />
                          <span>{shop.storeCity || shop.city || 'Non spécifié'}</span>
                        </div>
                        
                        {shop.createdAt && (
                          <p className="shop-date">
                            <span>Inscrit le {new Date(shop.createdAt).toLocaleDateString('fr-FR')}</span>
                          </p>
                        )}
                        
                        <div className="shop-stats">
                          <div className="shop-stat">
                            <Star size={14} style={{ color: 'var(--color-rating)' }} />
                            <span>{shop.totalSales || 0} ventes</span>
                          </div>
                          <div className="shop-stat">
                            <Package size={14} />
                            <span>{shop.productCount || 0} produits</span>
                          </div>
                          <div className="shop-stat">
                            <span style={{ color: '#10b981', fontWeight: 600 }}>
                              {shop.totalRevenue ? `${shop.totalRevenue.toFixed(2)}€` : '0€'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="shop-card-footer">
                        <button 
                          className="shop-action-btn view"
                          onClick={() => handleViewShop(shop)}
                        >
                          <Eye size={16} />
                          Voir
                        </button>
                        {shop.status === 'PENDING' && (
                          <>
                            <button 
                              className="shop-action-btn approve"
                              onClick={() => handleApprove(shop.id)}
                            >
                              <Check size={16} />
                              Approuver
                            </button>
                            <button 
                              className="shop-action-btn reject"
                              onClick={() => handleReject(shop.id)}
                            >
                              <X size={16} />
                              Rejeter
                            </button>
                          </>
                        )}
                        {shop.status === 'APPROVED' && (
                          <button 
                            className="shop-action-btn suspend"
                            onClick={() => handleSuspend(shop.id)}
                          >
                            <Shield size={16} />
                            Suspendre
                          </button>
                        )}
                        {shop.status === 'SUSPENDED' && (
                          <button 
                            className="shop-action-btn reactivate"
                            onClick={() => handleReactivate(shop.id)}
                          >
                            <RefreshCw size={16} />
                            Réactiver
                          </button>
                        )}
                        <button 
                          className="shop-action-btn delete"
                          onClick={() => handleDelete(shop)}
                        >
                          <Trash2 size={16} />
                          Supprimer
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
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
                    totalItems={pagination.totalItems}
                    pageSize={pageSize}
                    showInfo
                  />
                )}
              </div>
            )}
          </>
        )}
      </div>

      <AdminConfirmDialog
        isOpen={confirmOpen}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer la boutique ${pendingShop?.businessName || ''} ?`}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
        onConfirm={confirmDeleteShop}
        onCancel={() => { setConfirmOpen(false); setPendingShop(null); }}
        loading={confirmLoading}
      />

      {/* ===== SHOP DRAWER ===== */}
      <ShopDrawer
        shop={selectedShop}
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
      />
    </div>
  );
}
