import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, Eye, Clock, AlertCircle, RefreshCw, Store } from 'lucide-react';
import { exportToCSV, downloadExcel } from '../../utils/tableActions';
import AdminPagination from '../../components/shared/AdminPagination';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminError from '../../components/shared/AdminError';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminNotes from '../../components/shared/AdminNotes';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import { useToast } from '../../../shared/contexts/ToastContext';
import { useVendorCount } from '../../contexts/VendorCountContext';
import { API_BASE_URL } from '../../../shared/config/api';

const VendorRequests = () => {
  const { toast } = useToast();
  const { refreshVendorCount } = useVendorCount();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [totalVendors, setTotalVendors] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const getAdminToken = () => localStorage.getItem('auth.admin.token');

  useEffect(() => {
    fetchPendingVendors();
  }, [currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const fetchPendingVendors = async () => {
    try {
      const token = getAdminToken();
      
      if (!token) {
        setError('Non authentifié. Veuillez vous connecter en tant qu\'administrateur.');
        setLoading(false);
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/api/admin/vendors/pending?page=${currentPage - 1}&size=${pageSize}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (response.ok) {
        setVendors(data.data.content || []);
        setTotalPages(data.data.totalPages || 0);
        setTotalVendors(data.data.totalElements || 0);
      } else {
        if (response.status === 401) {
          setError('Session expirée. Veuillez vous reconnecter.');
          navigate('/admin/login');
        } else {
          setError(data.message || 'Erreur lors de la récupération des vendeurs');
        }
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  const refreshVendors = () => {
    fetchPendingVendors();
  };

  const handleExport = (format) => {
    const rows = filteredVendors.map((vendor) => ({
      businessName: vendor.businessName,
      email: vendor.email,
      contactName: vendor.contactName,
      createdAt: new Date(vendor.createdAt).toLocaleDateString('fr-FR'),
    }));

    const headers = [
      { key: 'businessName', label: 'Entreprise' },
      { key: 'email', label: 'Email' },
      { key: 'contactName', label: 'Contact' },
      { key: 'createdAt', label: 'Date d\'inscription' },
    ];

    if (format === 'csv') {
      exportToCSV(rows, 'demandes-vendeurs', headers);
      toast('Export réussi', 'success');
    } else if (format === 'excel') {
      downloadExcel('demandes-vendeurs', rows, headers, 'Demandes Vendeurs');
      toast('Export réussi', 'success');
    } else if (format === 'json') {
      const { downloadJson } = require('../../utils/tableActions');
      downloadJson('demandes-vendeurs.json', rows);
      toast('Export réussi', 'success');
    } else if (format === 'pdf') {
      const content = `
        <html>
          <head><meta charset="utf-8" /><title>Demandes Vendeurs</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #1a1a2e; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border: 1px solid #e9ecef; padding: 8px; text-align: left; font-size: 12px; }
            th { background: #f8f9fa; }
          </style>
          </head>
          <body>
            <h2>Demandes d'inscription Vendors</h2>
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

  const handleApprove = async (vendorId) => {
    try {
      const token = getAdminToken();
      const response = await fetch(`${API_BASE_URL}/api/admin/vendors/${vendorId}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (response.ok) {
        fetchPendingVendors();
        refreshVendorCount();
      } else {
        setError(data.message || 'Erreur lors de l\'approbation');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
    }
  };

  const handleReject = async () => {
    try {
      const token = getAdminToken();
      const response = await fetch(`${API_BASE_URL}/api/admin/vendors/${selectedVendor.id}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason: rejectReason })
      });

      const data = await response.json();
      if (response.ok) {
        setShowRejectModal(false);
        setRejectReason('');
        setSelectedVendor(null);
        fetchPendingVendors();
        refreshVendorCount();
      } else {
        setError(data.message || 'Erreur lors du rejet');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
    }
  };

  const handleViewDetails = (vendor) => {
    setSelectedVendor(vendor);
    navigate(`/admin/vendors/management/${vendor.id}`);
  };

  const filteredVendors = vendors.filter(vendor => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return vendor.businessName.toLowerCase().includes(query) ||
           vendor.email.toLowerCase().includes(query) ||
           (vendor.contactName && vendor.contactName.toLowerCase().includes(query));
  });

  const pagination = {
    currentPage,
    totalPages,
    items: filteredVendors,
    totalItems: totalVendors
  };

  return (
    <div className="vendor-requests-page">
      <AdminHeader
        title="Demandes d'inscription Vendors"
        description="Gérez les demandes d'inscription des vendeurs en attente de validation"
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
        warning="Validez ou rejetez les demandes d'inscription des vendeurs"
        variant="warning"
      />

      {error && <AdminError message={error} onRetry={refreshVendors} />}

      <AdminToolbar
        searchPlaceholder="Rechercher une demande..."
        searchTerm={searchQuery}
        onSearchChange={setSearchQuery}
        rightContent={
          <div className="pagination-info">
            <span>{totalVendors} {totalVendors > 1 ? 'demandes' : 'demande'}</span>
          </div>
        }
      />

      <div className="admin-table-card">
        {loading ? (
          <AdminLoading message="Chargement des demandes..." />
        ) : (
          <>
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Entreprise</th>
                    <th>Email</th>
                    <th>Contact</th>
                    <th>Date d'inscription</th>
                    <th className="actions-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.items.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center" style={{ padding: '0' }}>
                        <AdminEmptyState 
                          icon="clock"
                          title="Aucune demande en attente"
                          message="Il n'y a actuellement aucune demande d'inscription de vendeur en attente de validation."
                        />
                      </td>
                    </tr>
                  ) : (
                    pagination.items.map((vendor) => (
                      <tr key={vendor.id}>
                        <td>
                          <div style={{ fontWeight: '500', color: '#1f2937' }}>{vendor.businessName}</div>
                        </td>
                        <td style={{ color: '#6b7280' }}>{vendor.email}</td>
                        <td style={{ color: '#6b7280' }}>
                          {vendor.contactName || '-'}
                        </td>
                        <td style={{ color: '#6b7280' }}>
                          {new Date(vendor.createdAt).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="actions-header">
                          <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                            <button
                              onClick={() => handleViewDetails(vendor)}
                              className="action-btn view"
                              title="Voir les détails"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              onClick={() => handleApprove(vendor.id)}
                              className="action-btn approve"
                              title="Approuver"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedVendor(vendor);
                                setShowRejectModal(true);
                              }}
                              className="action-btn reject"
                              title="Rejeter"
                            >
                              <X size={16} />
                            </button>
                          </div>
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

      {showRejectModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <h2>Rejeter la demande</h2>
            <p>
              Veuillez indiquer la raison du rejet de la demande de {selectedVendor?.businessName}
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Raison du rejet..."
            />
            <div className="admin-modal-actions">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                  setSelectedVendor(null);
                }}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectReason.trim()}
                className="btn-danger"
              >
                Confirmer le rejet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorRequests;
