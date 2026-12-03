// src/admin/pages/Users/Administrators.jsx
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, UserPlus, Search, Filter, MoreVertical, Edit, Trash2, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import adminService from '../../../services/adminService';
import AdminPagination from '../../components/shared/AdminPagination';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminError from '../../components/shared/AdminError';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminNotes from '../../components/shared/AdminNotes';
import AdminActionButtons from '../../components/shared/AdminActionButtons';
import './Administrators.css';

export default function Administrators() {
  const { t } = useTranslation();
  const [administrators, setAdministrators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [totalAdministrators, setTotalAdministrators] = useState(0);

  useEffect(() => {
    loadAdministrators();
  }, [currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const loadAdministrators = async () => {
    try {
      setLoading(true);
      // Using getUsers as a placeholder - this should be replaced with actual admin-specific endpoint
      const data = await adminService.getUsers(currentPage - 1, pageSize, searchQuery);
      // Filter for admin users only
      const adminUsers = data.items?.filter(user => user.role === 'ADMIN' || user.role === 'ROLE_ADMIN') || [];
      setAdministrators(adminUsers);
      setTotalPages(data.totalPages || 0);
      setTotalAdministrators(data.total || 0);
    } catch (err) {
      setError(err.message || 'Erreur de chargement des administrateurs');
    } finally {
      setLoading(false);
    }
  };

  const refreshAdministrators = () => {
    loadAdministrators();
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet administrateur ?')) return;
    
    try {
      await adminService.deleteUser(id);
      loadAdministrators();
    } catch (err) {
      setError(err.message || 'Erreur de suppression');
    }
  };

  const filteredAdministrators = administrators.filter(admin => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (admin.name && admin.name.toLowerCase().includes(query)) ||
           (admin.email && admin.email.toLowerCase().includes(query));
  });

  const pagination = {
    currentPage,
    totalPages,
    items: filteredAdministrators,
    totalItems: totalAdministrators
  };

  return (
    <div className="administrators-page">
      <AdminHeader
        title="Administrateurs"
        description="Gestion des comptes administrateurs"
        icon={Shield}
        actions={[
          {
            label: 'Actualiser',
            icon: <RefreshCw size={16} />,
            onClick: refreshAdministrators,
            className: 'btn-export',
          },
          {
            label: 'Nouvel Administrateur',
            icon: <UserPlus size={16} />,
            onClick: () => {},
            className: 'btn-primary',
          },
        ]}
      />

      <AdminNotes
        warning="Gérez les comptes administrateurs et leurs permissions"
        variant="warning"
      />

      {error && <AdminError message={error} onRetry={loadAdministrators} />}

      <AdminToolbar
        searchPlaceholder="Rechercher un administrateur..."
        searchTerm={searchQuery}
        onSearchChange={setSearchQuery}
        rightContent={
          <div className="pagination-info">
            <span>{totalAdministrators} {totalAdministrators > 1 ? 'administrateurs' : 'administrateur'}</span>
          </div>
        }
      />

      <div className="admin-table-card">
        {loading ? (
          <AdminLoading message="Chargement des administrateurs..." />
        ) : (
          <>
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Email</th>
                    <th>Rôle</th>
                    <th>Statut</th>
                    <th>Date de création</th>
                    <th className="actions-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.items.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center" style={{ padding: '0' }}>
                        <AdminEmptyState 
                          icon="shield"
                          title="Aucun administrateur"
                          message="Aucun administrateur trouvé"
                        />
                      </td>
                    </tr>
                  ) : (
                    pagination.items.map((admin) => (
                      <tr key={admin.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #f7971e, #ffd200)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#1a1a2e',
                              fontWeight: '600',
                              fontSize: '14px'
                            }}>
                              {admin.name?.[0] || 'A'}
                            </div>
                            <span style={{ fontWeight: '500' }}>{admin.name || 'N/A'}</span>
                          </div>
                        </td>
                        <td>{admin.email || 'N/A'}</td>
                        <td>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            background: 'rgba(247, 151, 30, 0.1)',
                            color: '#f7971e',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            Administrateur
                          </span>
                        </td>
                        <td>
                          <span style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: '#10b981',
                            fontSize: '13px',
                            fontWeight: '500'
                          }}>
                            <CheckCircle size={14} />
                            Actif
                          </span>
                        </td>
                        <td style={{ color: '#6b7280', fontSize: '13px' }}>
                          {new Date(admin.createdAt || Date.now()).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="actions-header">
                          <AdminActionButtons
                            onEdit={() => {}}
                            onDelete={() => handleDelete(admin.id)}
                            size="sm"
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
