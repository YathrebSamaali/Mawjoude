// src/admin/pages/Vendors/VendorManagement.jsx
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Store, Search, Edit, Eye, CheckCircle, AlertCircle, Trash2, RefreshCw, Ban, Package } from 'lucide-react';
import { adminService } from '../../../services/adminService';
import { exportToCSV, downloadExcel } from '../../utils/tableActions';
import AdminPagination from '../../components/shared/AdminPagination';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminError from '../../components/shared/AdminError';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminActionButtons from '../../components/shared/AdminActionButtons';
import AdminNotes from '../../components/shared/AdminNotes';
import AdminFilterButton from '../../components/shared/AdminFilterButton';
import AdminFilterPanel from '../../components/shared/AdminFilterPanel';
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import { useToast } from '../../../shared/contexts/ToastContext';
import './VendorManagement.css';

export default function VendorManagement() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [totalVendors, setTotalVendors] = useState(0);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingVendor, setPendingVendor] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  useEffect(() => {
    loadVendors();
  }, [currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const loadVendors = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await adminService.getVendors(currentPage - 1, pageSize, 'createdAt', 'desc');
      
      const mappedVendors = (response.items || []).map(vendor => ({
        id: vendor.id,
        businessName: vendor.businessName || vendor.contactName || 'Entreprise sans nom',
        email: vendor.email || '—',
        phone: vendor.phoneNumber || vendor.storePhone || '—',
        location: vendor.storeCity || vendor.city || '—',
        status: vendor.status || 'PENDING',
        productsCount: vendor.productsCount || 0,
        totalSales: vendor.totalSales || 0,
        totalRevenue: vendor.totalRevenue || 0,
        rating: vendor.rating || 0,
        joinedDate: vendor.createdAt || new Date().toISOString(),
        logoUrl: vendor.logoUrl || null,
        contactName: vendor.contactName || `${vendor.firstName} ${vendor.lastName}`.trim(),
        commissionRate: vendor.commissionRate || 0,
        isActive: vendor.isActive !== undefined ? vendor.isActive : true,
        isVerified: vendor.isVerified !== undefined ? vendor.isVerified : false
      }));
      
      setVendors(mappedVendors);
      setTotalPages(response.totalPages || 0);
      setTotalVendors(response.total || 0);
    } catch (err) {
      setError(err.message || 'Erreur de chargement des vendeurs');
      setVendors([]);
    } finally {
      setLoading(false);
    }
  };

  const refreshVendors = () => {
    loadVendors();
  };

  const handleExport = (format) => {
    const rows = filteredVendors.map((vendor) => ({
      businessName: vendor.businessName,
      contactName: vendor.contactName,
      email: vendor.email,
      phone: vendor.phone,
      location: vendor.location,
      status: vendor.status,
      productsCount: vendor.productsCount,
      totalSales: vendor.totalSales,
      joinedDate: new Date(vendor.joinedDate).toLocaleDateString('fr-FR'),
    }));

    const headers = [
      { key: 'businessName', label: 'Boutique' },
      { key: 'contactName', label: 'Vendeur' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Téléphone' },
      { key: 'location', label: 'Ville' },
      { key: 'status', label: 'Statut' },
      { key: 'productsCount', label: 'Produits' },
      { key: 'totalSales', label: 'Ventes totales' },
      { key: 'joinedDate', label: 'Date de création' },
    ];

    if (format === 'csv') {
      exportToCSV(rows, 'vendeurs', headers);
      toast('Export réussi', 'success');
    } else if (format === 'excel') {
      downloadExcel('vendeurs', rows, headers, 'Vendeurs');
      toast('Export réussi', 'success');
    } else if (format === 'json') {
      const { downloadJson } = require('../../utils/tableActions');
      downloadJson('vendeurs.json', rows);
      toast('Export réussi', 'success');
    } else if (format === 'pdf') {
      const content = `
        <html>
          <head><meta charset="utf-8" /><title>Vendeurs</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #1a1a2e; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border: 1px solid #e9ecef; padding: 8px; text-align: left; font-size: 12px; }
            th { background: #f8f9fa; }
          </style>
          </head>
          <body>
            <h2>Gestion des boutiques</h2>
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
      toast('Export PDF prêt', 'success');
    }
  };


  const handleSuspend = async (id) => {
    const reason = prompt('Raison de la suspension (optionnel):');
    try {
      await adminService.suspendVendor(id, reason);
      await loadVendors();
      setError('');
    } catch (err) {
      setError(err.message || 'Erreur de suspension');
    }
  };

  const handleReactivate = async (id) => {
    try {
      await adminService.reactivateVendor(id);
      await loadVendors();
      setError('');
    } catch (err) {
      setError(err.message || 'Erreur de réactivation');
    }
  };

  const handleDelete = (vendor) => {
    setPendingVendor(vendor);
    setConfirmOpen(true);
  };

  const confirmDeleteVendor = async () => {
    if (!pendingVendor) return;
    try {
      setConfirmLoading(true);
      await adminService.deleteVendor(pendingVendor.id);
      await loadVendors();
      setError('');
    } catch (err) {
      setError(err.message || 'Erreur de suppression');
    } finally {
      setConfirmLoading(false);
      setConfirmOpen(false);
      setPendingVendor(null);
    }
  };

  const filteredVendors = vendors.filter(vendor => {
    // Filter by status
    if (filterStatus !== 'all' && vendor.status !== filterStatus) {
      return false;
    }
    
    // Filter by search query
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return vendor.businessName.toLowerCase().includes(query) ||
           vendor.email.toLowerCase().includes(query) ||
           vendor.contactName.toLowerCase().includes(query) ||
           vendor.location.toLowerCase().includes(query) ||
           vendor.phone.toLowerCase().includes(query);
  });

  const getStatusConfig = (status) => {
    switch (status) {
      case 'APPROVED':
        return { icon: <CheckCircle size={14} />, color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', label: 'Approuvé' };
      case 'SUSPENDED':
        return { icon: <AlertCircle size={14} />, color: '#6366f1', bg: 'rgba(99, 102, 241, 0.1)', label: 'Suspendu' };
      default:
        return { icon: <AlertCircle size={14} />, color: '#6b7280', bg: 'rgba(107, 114, 128, 0.1)', label: status };
    }
  };

  const pagination = {
    currentPage,
    totalPages,
    items: filteredVendors,
    totalItems: filteredVendors.length
  };

  return (
    <div className="vendor-management-page">
      <AdminHeader
        title="Gestion des boutiques"
        description="Gestion des boutiques approuvées"
        icon={Store}
        actions={[
          {
            label: 'Actualiser',
            icon: <RefreshCw size={16} />,
            onClick: refreshVendors,
            className: 'btn-export',
          },
          <AdminExportDropdown
            key="export"
            onExport={handleExport}
            formats={['csv', 'excel', 'json', 'pdf']}
          />,
        ]}
      />

      <AdminNotes
        warning="Gérez les boutiques approuvées et leurs activités"
        variant="warning"
      />

      {error && <AdminError message={error} onRetry={loadVendors} />}

      <AdminToolbar
        searchPlaceholder="Rechercher une boutique (nom, vendeur, email, téléphone)..."
        searchTerm={searchQuery}
        onSearchChange={setSearchQuery}
        filterButton={
          <AdminFilterButton
            activeFilterCount={filterStatus !== 'all' ? 1 : 0}
            onClick={() => setShowFilterPanel(true)}
            isActive={filterStatus !== 'all'}
          />
        }
        rightContent={
          <div className="pagination-info">
            <span>{filteredVendors.length} {filteredVendors.length > 1 ? 'boutiques' : 'boutique'}</span>
          </div>
        }
      />

      <AdminFilterPanel
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        onApply={(values) => {
          if (values.status) setFilterStatus(values.status);
        }}
        onReset={() => {
          setFilterStatus('all');
        }}
        filters={[
          {
            key: 'status',
            label: 'Statut',
            type: 'select',
            options: [
              { value: 'all', label: 'Tous les statuts' },
              { value: 'APPROVED', label: 'Approuvé' },
              { value: 'SUSPENDED', label: 'Suspendu' },
              { value: 'PENDING', label: 'En attente' }
            ],
            placeholder: 'Tous les statuts'
          }
        ]}
        title="Filtrer les boutiques"
      />

      <AdminConfirmDialog
        isOpen={confirmOpen}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer le vendeur ${pendingVendor?.businessName || ''} ?`}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
        onConfirm={confirmDeleteVendor}
        onCancel={() => { setConfirmOpen(false); setPendingVendor(null); }}
        loading={confirmLoading}
      />

      <div className="admin-table-card">
        {loading ? (
          <AdminLoading message="Chargement des vendeurs..." />
        ) : (
          <>
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Boutique</th>
                    <th>Vendeur</th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Ville</th>
                    <th>Statut</th>
                    <th>Date de création</th>
                    <th className="actions-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.items.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="text-center" style={{ padding: '0' }}>
                        <AdminEmptyState 
                          icon="store"
                          title="Aucune boutique approuvée"
                          message="Il n'y a actuellement aucune boutique approuvée à gérer."
                        />
                      </td>
                    </tr>
                  ) : (
                    pagination.items.map((vendor) => {
                      const statusConfig = getStatusConfig(vendor.status);
                      return (
                        <tr key={vendor.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              {vendor.logoUrl ? (
                                <img 
                                  src={vendor.logoUrl} 
                                  alt={vendor.businessName}
                                  style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '10px',
                                    objectFit: 'cover',
                                    border: '1px solid #e5e7eb'
                                  }}
                                />
                              ) : (
                                <div style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '10px',
                                  background: 'linear-gradient(135deg, #f7971e, #ffd200)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: '#1a1a2e',
                                  fontWeight: '700',
                                  fontSize: '16px'
                                }}>
                                  {vendor.businessName[0]}
                                </div>
                              )}
                              <div>
                                <div style={{ fontWeight: '600', color: '#1a1a2e' }}>{vendor.businessName}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: '13px', color: '#374151', fontWeight: '500' }}>{vendor.contactName}</div>
                          </td>
                          <td>
                            <div style={{ fontSize: '13px', color: '#6b7280' }}>{vendor.email}</div>
                          </td>
                          <td>
                            <div style={{ fontSize: '13px', color: '#6b7280' }}>{vendor.phone}</div>
                          </td>
                          <td style={{ color: '#6b7280', fontSize: '13px' }}>{vendor.location}</td>
                          <td>
                            <span 
                              className="status-badge"
                              style={{ 
                                background: statusConfig.bg, 
                                color: statusConfig.color,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px 10px',
                                borderRadius: '20px',
                                fontSize: '12px',
                                fontWeight: '600'
                              }}
                            >
                              {statusConfig.icon}
                              {statusConfig.label}
                            </span>
                          </td>
                          <td style={{ color: '#6b7280', fontSize: '13px' }}>
                            {new Date(vendor.joinedDate).toLocaleDateString('fr-FR')}
                          </td>
                          <td className="actions-header">
                            <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                              <button
                                onClick={() => navigate(`/admin/vendors/${vendor.id}`)}
                                className="action-btn view"
                                title="Voir détails"
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                onClick={() => navigate(`/admin/vendors/products`)}
                                className="action-btn edit"
                                title="Voir produits"
                              >
                                <Package size={16} />
                              </button>
                              {vendor.status === 'APPROVED' ? (
                                <button
                                  onClick={() => handleSuspend(vendor.id)}
                                  className="action-btn suspend"
                                  title="Suspendre"
                                >
                                  <Ban size={16} />
                                </button>
                              ) : vendor.status === 'SUSPENDED' ? (
                                <button
                                  onClick={() => handleReactivate(vendor.id)}
                                  className="action-btn reactivate"
                                  title="Réactiver"
                                >
                                  <CheckCircle size={16} />
                                </button>
                              ) : null}
                              <button
                                onClick={() => handleDelete(vendor)}
                                className="action-btn delete"
                                title="Supprimer"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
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
    </div>
  );
}
