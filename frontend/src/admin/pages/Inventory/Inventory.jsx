// src/admin/pages/Inventory/Inventory.jsx
import React, { useEffect, useState } from 'react';
import {
  Warehouse, Package,
  Search, Edit, Eye, Download,
  PlusCircle, RefreshCw, Truck,
  Clock, CheckCircle, XCircle, AlertCircle,
  X, MapPin, PackageCheck,
  CalendarDays, Boxes, ClipboardList, Image as ImageIcon
} from 'lucide-react';
import useInventory from '../../hooks/inventory/useInventory';
import adminService from '../../../services/adminService';
import { clearCachedRequest } from '../../../shared/services/requestCache';
import ProductForm from '../../components/products/ProductForm';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminFilterButton from '../../components/shared/AdminFilterButton';
import AdminFilterPanel from '../../components/shared/AdminFilterPanel';
import AdminPagination from '../../components/shared/AdminPagination';
import AdminStockBadge from '../../components/shared/AdminStockBadge';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminNotes from '../../components/shared/AdminNotes';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import { useToast } from '../../../shared/contexts/ToastContext';
import AdminStatusSwitch from '../../components/shared/AdminStatusSwitch';
import './Inventory.css';

export default function Inventory() {
  const {
    filterStatus,
    setFilterStatus,
    filterCategory,
    setFilterCategory,
    searchTerm,
    setSearchTerm,
    viewMode,
    setViewMode,
    inventory,
    loading,
    filteredItems,
    categories,
    pagination,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    loadInventory,
  } = useInventory();

  const [sortBy, setSortBy] = useState('name');
  const [showProductModal, setShowProductModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [selectedInventoryItem, setSelectedInventoryItem] = useState(null);
  const [showInventoryDrawer, setShowInventoryDrawer] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingStockItem, setEditingStockItem] = useState(null);
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [restockingItem, setRestockingItem] = useState(null);
  const [restockQuantity, setRestockQuantity] = useState(0);
  const { toast } = useToast();

  const getStatusBadge = (status) => {
    const badges = {
      'Suffisant': { className: 'status-suffisant', icon: <CheckCircle size={12} /> },
      'Critique': { className: 'status-critique', icon: <AlertCircle size={12} /> },
      'Rupture': { className: 'status-rupture', icon: <XCircle size={12} /> },
      'Surstock': { className: 'status-surstock', icon: <AlertCircle size={12} /> },
    };
    const badge = badges[status] || badges['Suffisant'];
    return (
      <span className={`status-badge ${badge.className}`}>
        {badge.icon}
        {status}
      </span>
    );
  };

  const getInventoryStockBadge = (item) => {
    const stock = item?.quantity ?? 0;
    const stockStatus = item?.stockStatus || null;
    const minStock = item?.minStock ?? 5;
    const maxStock = item?.maxStock ?? 100;
    return <AdminStockBadge stock={stock} stockStatus={stockStatus} minStock={minStock} maxStock={maxStock} />;
  };

  const getProgressColor = (quantity, minStock, maxStock) => {
    const percentage = (quantity / maxStock) * 100;
    if (percentage < 30) return 'progress-critical';
    if (percentage < 60) return 'progress-warning';
    return 'progress-success';
  };

  const getStockPercentage = (quantity, maxStock) => {
    return Math.min((quantity / maxStock) * 100, 100);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus, filterCategory, setCurrentPage]);

  const openInventoryDrawer = (item) => {
    setSelectedInventoryItem(item);
    setShowInventoryDrawer(true);
  };

  const closeInventoryDrawer = () => {
    setSelectedInventoryItem(null);
    setShowInventoryDrawer(false);
  };

  const handleEditStock = (item) => {
    setEditingStockItem(item);
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setEditingStockItem(null);
    setShowEditModal(false);
  };

  const handleSaveStock = async () => {
    if (!editingStockItem) return;
    try {
      setFormLoading(true);
      const updatePayload = {
        stock: editingStockItem.quantity,
      };
      await adminService.updateProduct(editingStockItem.raw?.id || editingStockItem.id, updatePayload);
      clearCachedRequest('admin:products');
      await loadInventory();
      closeEditModal();
      toast('Stock mis à jour avec succès', 'success');
    } catch (err) {
      console.error('Erreur mise à jour stock:', err);
      toast('Impossible de mettre à jour le stock', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleRestock = (item) => {
    setRestockingItem(item);
    setRestockQuantity(0);
    setShowRestockModal(true);
  };

  const closeRestockModal = () => {
    setRestockingItem(null);
    setRestockQuantity(0);
    setShowRestockModal(false);
  };

  const handleConfirmRestock = async () => {
    if (!restockingItem || restockQuantity <= 0) return;
    try {
      setFormLoading(true);
      const newQuantity = (restockingItem.quantity || 0) + restockQuantity;
      const updatePayload = {
        stock: newQuantity,
      };
      await adminService.updateProduct(restockingItem.raw?.id || restockingItem.id, updatePayload);
      clearCachedRequest('admin:products');
      await loadInventory();
      closeRestockModal();
      toast(`${restockQuantity} unités ajoutées au stock`, 'success');
    } catch (err) {
      console.error('Erreur réapprovisionnement:', err);
      toast('Impossible de réapprovisionner', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleActive = async (item, shouldActivate) => {
    try {
      setFormLoading(true);
      const updatePayload = {
        status: shouldActivate ? 'ACTIVE' : 'INACTIVE',
      };
      await adminService.updateProduct(item.raw?.id || item.id, updatePayload);
      await loadInventory();
      toast(shouldActivate ? 'Produit activé avec succès' : 'Produit désactivé avec succès', 'success');
    } catch (err) {
      console.error('Erreur mise à jour statut:', err);
      toast('Impossible de mettre à jour le statut', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleExport = (format) => {
    const data = filteredItems.map((item) => ({
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      minStock: item.minStock,
      category: item.category,
      status: item.status,
    }));

    const headers = [
      { key: 'name', label: 'Produit' },
      { key: 'sku', label: 'SKU' },
      { key: 'quantity', label: 'Quantité' },
      { key: 'minStock', label: 'Stock minimum' },
      { key: 'category', label: 'Catégorie' },
      { key: 'status', label: 'Statut' },
    ];

    if (format === 'csv') {
      const { downloadCsv } = require('../../utils/tableActions');
      downloadCsv('inventaire.csv', data, headers);
    } else if (format === 'excel') {
      const { downloadExcel } = require('../../utils/tableActions');
      downloadExcel('inventaire.xls', data, headers, 'Inventaire');
    } else if (format === 'json') {
      const { downloadJson } = require('../../utils/tableActions');
      downloadJson('inventaire.json', data);
    } else if (format === 'pdf') {
      console.log('PDF export not yet implemented');
    }
  };

  const refreshInventory = () => {
    toast('Inventaire rafraîchi avec succès', 'success');
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const handleCreateProduct = async (payload) => {
    try {
      setFormLoading(true);
      setFormError('');

      const formData = new FormData();
      formData.append('name', payload.name);
      formData.append('brand', payload.brand);
      formData.append('description', payload.description || '');
      formData.append('price', payload.price);
      formData.append('stock', payload.stock);
      formData.append('categoryId', payload.categoryId);
      formData.append('status', payload.status);
      formData.append('sku', payload.sku || '');
      formData.append('tags', payload.tags || '');
      formData.append('badge', payload.badge || '');
      formData.append('badgeColor', payload.badgeColor || '');
      formData.append('discountPercentage', payload.discountPercentage || '');
      formData.append('promotionPrice', payload.promotionPrice || '');

      if (payload.imageFiles && payload.imageFiles.length > 0) {
        payload.imageFiles.forEach((file, index) => {
          formData.append('images', file);
          if (index === payload.primaryImageIndex) {
            formData.append('primaryImageIndex', index);
          }
        });
      }

      await adminService.createProduct(formData);
      await loadInventory();
      setShowProductModal(false);
      setFormError('');
    } catch (err) {
      console.error('Erreur création produit:', err);
      setFormError(err.message || 'Impossible de créer le produit');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="inventory-page">
      {/* ===== HEADER ===== */}
      <AdminHeader
        title="Inventaire"
        description="Contrôlez le stock et priorisez les niveaux d'approvisionnement"
        icon={Warehouse}
        actions={[
          {
            label: 'Actualiser',
            icon: <RefreshCw size={16} />,
            onClick: refreshInventory,
            className: 'btn-export',
          },
          <AdminExportDropdown
            key="export"
            onExport={handleExport}
            formats={['csv', 'excel', 'json', 'pdf']}
          />,
        ]}
      />

      {/* Notes Section */}
      <AdminNotes
        warning="Un stock incorrect peut entraîner des commandes impossibles à honorer. Vérifiez les quantités après chaque mise à jour."
        variant="warning"
      />

      {/* ===== TOOLBAR ===== */}
      <AdminToolbar
        searchPlaceholder="Rechercher un produit..."
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterButton={
          <AdminFilterButton
            activeFilterCount={
              (filterStatus !== 'all' ? 1 : 0) +
              (filterCategory !== 'all' ? 1 : 0)
            }
            onClick={() => setShowFilterPanel(true)}
            isActive={filterStatus !== 'all' || filterCategory !== 'all'}
          />
        }
        sortOptions={[
          { value: 'name', label: 'Nom (A-Z)' },
          { value: 'name_desc', label: 'Nom (Z-A)' },
          { value: 'quantity', label: 'Quantité (croissant)' },
          { value: 'quantity_desc', label: 'Quantité (décroissant)' },
          { value: 'category', label: 'Catégorie' },
          { value: 'status', label: 'Statut' },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        rightContent={
          <div className="pagination-info">
            <span>{filteredItems.length} produits</span>
          </div>
        }
      />

      <AdminFilterPanel
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        onApply={(values) => {
          if (values.status) setFilterStatus(values.status);
          if (values.category) setFilterCategory(values.category);
        }}
        onReset={() => {
          setFilterStatus('all');
          setFilterCategory('all');
        }}
        filters={[
          {
            key: 'status',
            label: 'Statut',
            type: 'select',
            options: [
              { value: 'all', label: 'Tous les statuts' },
              { value: 'Suffisant', label: 'Suffisant' },
              { value: 'Critique', label: 'Critique' },
              { value: 'Rupture', label: 'Rupture de stock' },
              { value: 'Surstock', label: 'Surstock' }
            ],
            placeholder: 'Tous les statuts'
          },
          {
            key: 'category',
            label: 'Catégorie',
            type: 'select',
            options: categories.map((category) => ({ value: category, label: category })),
            placeholder: 'Toutes les catégories'
          }
        ]}
        title="Filtrer le stock"
      />

      {/* ===== TABLE ===== */}
      <div className="inventory-table-card">


        {/* Table */}
        <div className="table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Catégorie</th>
                <th>Emplacement</th>
                <th>Stock actuel</th>
                <th>Niveau</th>
                <th>Seuils (Min/Max)</th>
                <th>État stock</th>
                <th>Statut</th>
                <th className="actions-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagination.items.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center" style={{ padding: '0' }}>
                    <AdminEmptyState 
                      icon="box"
                      title="Aucun produit en stock"
                      message="Votre inventaire est actuellement vide ou aucun produit ne correspond à vos critères"
                    />
                  </td>
                </tr>
              ) : (
                pagination.items.map((item, index) => (
                  <tr key={index} className="inventory-row">
                    <td>
                      <div className="product-cell">
                        <div className="product-image">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.product} className="product-thumbnail" />
                          ) : (
                            <div className="product-thumbnail-placeholder">
                              <ImageIcon size={18} />
                            </div>
                          )}
                        </div>
                        <div className="product-info">
                          <p className="product-name">{item.product}</p>
                          <span className="product-id">{item.id}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="product-category">{item.category}</span>
                    </td>
                    <td>
                      <span className="product-location">{item.location}</span>
                    </td>
                    <td>
                      <div className="quantity-cell">
                        <span className="quantity-value">{item.quantity}</span>
                      </div>
                    </td>
                    <td>
                      <div className="stock-level-cell">
                        <div className="stock-progress-bar">
                          <div 
                            className={`stock-progress-fill ${getProgressColor(item.quantity, item.minStock, item.maxStock)}`}
                            style={{ width: `${getStockPercentage(item.quantity, item.maxStock)}%` }}
                          />
                        </div>
                        <span className="stock-percentage">{getStockPercentage(item.quantity, item.maxStock)}%</span>
                      </div>
                    </td>
                    <td>
                      <div className="thresholds-cell">
                        <span className="threshold-min">Min: {item.minStock}</span>
                        <span className="threshold-max">Max: {item.maxStock}</span>
                      </div>
                    </td>
                    <td>
                      <div className="stock-status-cell">
                        {getInventoryStockBadge(item)}
                      </div>
                    </td>
                    <td>
                      <div className="status-switch-cell">
                        <AdminStatusSwitch
                          checked={item.active}
                          onChange={(checked) => handleToggleActive(item, checked)}
                          loading={formLoading}
                          size="sm"
                          ariaLabel={`Activer ou désactiver ${item.product}`}
                        />
                      </div>
                    </td>
                    <td>
                      <div className="inventory-actions">
                        <button
                          type="button"
                          className="action-btn view"
                          title="Voir"
                          aria-label="Voir"
                          onClick={() => openInventoryDrawer(item)}
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          className="action-btn edit" 
                          title="Modifier"
                          onClick={() => handleEditStock(item)}
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          className="action-btn truck"
                          title="Réapprovisionner"
                          onClick={() => handleRestock(item)}
                        >
                          <Truck size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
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
              <span>{pageSize} par page</span>
            </div>
            {pagination.totalPages > 1 && (
              <AdminPagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={setCurrentPage}
                totalItems={filteredItems.length}
                pageSize={pageSize}
                showInfo
              />
            )}
          </div>
        )}

      </div>

      {showInventoryDrawer && selectedInventoryItem && (
        <>
          <div className="drawer-backdrop" onClick={closeInventoryDrawer} />
          <aside className="subcategory-drawer inventory-detail-drawer" role="dialog" aria-label="Détails du stock">
            <div className="drawer-header">
              <div>
                <h3>Détails du stock</h3>
                <p>{selectedInventoryItem.product}</p>
              </div>
              <button type="button" className="icon-btn" onClick={closeInventoryDrawer} aria-label="Fermer le panneau">
                <X size={16} />
              </button>
            </div>

            <div className="inventory-drawer-body">
              <div className="inventory-drawer-hero">
                <div className="inventory-drawer-title-group">
                  <div className="inventory-drawer-icon">
                    {selectedInventoryItem.imageUrl ? (
                      <img src={selectedInventoryItem.imageUrl} alt={selectedInventoryItem.product} className="drawer-product-image" />
                    ) : (
                      <PackageCheck size={20} />
                    )}
                  </div>
                  <div>
                    <span className="inventory-drawer-kicker">Stock management</span>
                    <h4>{selectedInventoryItem.product}</h4>
                  </div>
                </div>
                <div className="inventory-drawer-badges">
                  {getInventoryStockBadge(selectedInventoryItem)}
                  {getStatusBadge(selectedInventoryItem.status)}
                  <span className={`status-badge ${selectedInventoryItem.active ? 'status-suffisant' : 'status-rupture'}`}>
                    {selectedInventoryItem.active ? 'Actif' : 'Inactif'}
                  </span>
                </div>
              </div>

              <div className="inventory-drawer-grid"> 
                <section className="inventory-drawer-section">
                  <div className="inventory-section-title">
                    <Package size={16} />
                    <span>Informations produit</span>
                  </div>
                  <div className="inventory-key-value-grid">
                    <div className="inventory-key-value-item">
                      <span className="inventory-label">Produit</span>
                      <span className="inventory-value">{selectedInventoryItem.product}</span>
                    </div>
                    <div className="inventory-key-value-item">
                      <span className="inventory-label">Catégorie</span>
                      <span className="inventory-value">{selectedInventoryItem.category}</span>
                    </div>
                    <div className="inventory-key-value-item">
                      <span className="inventory-label">Référence</span>
                      <span className="inventory-value">{selectedInventoryItem.raw?.sku || selectedInventoryItem.id}</span>
                    </div>
                    <div className="inventory-key-value-item">
                      <span className="inventory-label">Marque</span>
                      <span className="inventory-value">{selectedInventoryItem.raw?.brand || '—'}</span>
                    </div>
                  </div>
                </section>

                <section className="inventory-drawer-section">
                  <div className="inventory-section-title">
                    <Boxes size={16} />
                    <span>Stock actuel</span>
                  </div>
                  <div className="inventory-metric-grid">
                    <div className="inventory-metric-card accent-gold">
                      <span className="inventory-metric-label">Quantité</span>
                      <strong>{selectedInventoryItem.quantity}</strong>
                    </div>
                    <div className="inventory-metric-card accent-emerald">
                      <span className="inventory-metric-label">Stock minimum</span>
                      <strong>{selectedInventoryItem.minStock}</strong>
                    </div>
                    <div className="inventory-metric-card accent-sky">
                      <span className="inventory-metric-label">Stock maximum</span>
                      <strong>{selectedInventoryItem.maxStock}</strong>
                    </div>
                    <div className="inventory-metric-card accent-rose">
                      <span className="inventory-metric-label">Valeur estimée</span>
                      <strong>{selectedInventoryItem.value}</strong>
                    </div>
                  </div>
                  
                  {/* Stock Progress Visualization */}
                  <div className="stock-progress-visualization">
                    <div className="progress-labels">
                      <span>0</span>
                      <span>Min ({selectedInventoryItem.minStock})</span>
                      <span>Max ({selectedInventoryItem.maxStock})</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-zone min-zone" style={{ width: `${(selectedInventoryItem.minStock / selectedInventoryItem.maxStock) * 100}%` }} />
                      <div 
                        className={`progress-indicator ${getProgressColor(selectedInventoryItem.quantity, selectedInventoryItem.minStock, selectedInventoryItem.maxStock)}`}
                        style={{ left: `${getStockPercentage(selectedInventoryItem.quantity, selectedInventoryItem.maxStock)}%` }}
                      />
                    </div>
                    <div className="stock-health-indicator">
                      {selectedInventoryItem.quantity < selectedInventoryItem.minStock && (
                        <span className="health-warning">
                          <AlertCircle size={14} />
                          Stock critique - Réapprovisionnement recommandé
                        </span>
                      )}
                      {selectedInventoryItem.quantity > selectedInventoryItem.maxStock && (
                        <span className="health-info">
                          <AlertCircle size={14} />
                          Surstock détecté - Considérer promotion
                        </span>
                      )}
                      {selectedInventoryItem.quantity >= selectedInventoryItem.minStock && selectedInventoryItem.quantity <= selectedInventoryItem.maxStock && (
                        <span className="health-success">
                          <CheckCircle size={14} />
                          Niveau de stock optimal
                        </span>
                      )}
                    </div>
                  </div>
                </section>

                <section className="inventory-drawer-section">
                  <div className="inventory-section-title">
                    <AlertCircle size={16} />
                    <span>Statut de l'inventaire</span>
                  </div>
                  <div className="inventory-status-panel">
                    <div className="inventory-status-copy">
                      <span className="inventory-status-title">État actuel</span>
                      <p>{selectedInventoryItem.status}</p>
                    </div>
                    <div className="inventory-status-note">
                      <span>{selectedInventoryItem.quantity > 0 ? 'Le niveau de stock reste dans la plage de service attendue.' : 'Une action de réapprovisionnement est requise immédiatement.'}</span>
                    </div>
                  </div>
                </section>

                <section className="inventory-drawer-section">
                  <div className="inventory-section-title">
                    <ClipboardList size={16} />
                    <span>Historique du stock</span>
                  </div>
                  <div className="inventory-history-list">
                    <div className="inventory-history-item">
                      <div>
                        <span className="inventory-history-label">Réception</span>
                        <span className="inventory-history-date">02/08/2026</span>
                      </div>
                      <strong>+12 unités</strong>
                    </div>
                    <div className="inventory-history-item">
                      <div>
                        <span className="inventory-history-label">Vente</span>
                        <span className="inventory-history-date">03/08/2026</span>
                      </div>
                      <strong>-4 unités</strong>
                    </div>
                    <div className="inventory-history-item">
                      <div>
                        <span className="inventory-history-label">Vérification</span>
                        <span className="inventory-history-date">04/08/2026</span>
                      </div>
                      <strong>Stock validé</strong>
                    </div>
                  </div>
                </section>

                <section className="inventory-drawer-section">
                  <div className="inventory-section-title">
                    <CalendarDays size={16} />
                    <span>Dernière mise à jour</span>
                  </div>
                  <div className="inventory-key-value-grid single-column">
                    <div className="inventory-key-value-item">
                      <span className="inventory-label">Date</span>
                      <span className="inventory-value">{selectedInventoryItem.lastUpdated}</span>
                    </div>
                  </div>
                </section>

                <section className="inventory-drawer-section">
                  <div className="inventory-section-title">
                    <MapPin size={16} />
                    <span>Informations entrepôt</span>
                  </div>
                  <div className="inventory-key-value-grid single-column">
                    <div className="inventory-key-value-item">
                      <span className="inventory-label">Emplacement</span>
                      <span className="inventory-value">{selectedInventoryItem.location}</span>
                    </div>
                  </div>
                </section>

                <section className="inventory-drawer-section">
                  <div className="inventory-section-title">
                    <PackageCheck size={16} />
                    <span>Détails supplémentaires</span>
                  </div>
                  <div className="inventory-key-value-grid single-column">
                    <div className="inventory-key-value-item">
                      <span className="inventory-label">Description</span>
                      <span className="inventory-value">{selectedInventoryItem.raw?.description || 'Aucune description disponible.'}</span>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </aside>
        </>
      )}

      {/* ===== MODAL CRÉATION PRODUIT ===== */}
      {showProductModal && (
        <div className="modal-backdrop" onClick={() => setShowProductModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Nouveau produit</h3>
                <p>Ajouter un produit à l'inventaire</p>
              </div>
              <button type="button" className="modal-close-btn" onClick={() => setShowProductModal(false)}>
                <X size={16} />
              </button>
            </div>
            <ProductForm
              onSubmit={handleCreateProduct}
              onCancel={() => setShowProductModal(false)}
              loading={formLoading}
              error={formError}
              categories={categories}
            />
          </div>
        </div>
      )}

      {/* ===== MODAL ÉDITION STOCK ===== */}
      {showEditModal && editingStockItem && (
        <div className="modal-backdrop" onClick={closeEditModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Modifier le stock</h3>
                <p>{editingStockItem.product}</p>
              </div>
              <button type="button" className="modal-close-btn" onClick={closeEditModal}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="stock-edit-grid">
                <div className="form-group">
                  <label htmlFor="stock-quantity">Quantité actuelle</label>
                  <input
                    id="stock-quantity"
                    type="number"
                    value={editingStockItem.quantity}
                    onChange={(e) => setEditingStockItem({ ...editingStockItem, quantity: Number(e.target.value) })}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="stock-min">Stock minimum (alerte)</label>
                  <input
                    id="stock-min"
                    type="number"
                    value={editingStockItem.minStock}
                    onChange={(e) => setEditingStockItem({ ...editingStockItem, minStock: Number(e.target.value) })}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="stock-max">Stock maximum</label>
                  <input
                    id="stock-max"
                    type="number"
                    value={editingStockItem.maxStock}
                    onChange={(e) => setEditingStockItem({ ...editingStockItem, maxStock: Number(e.target.value) })}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="stock-location">Emplacement</label>
                  <input
                    id="stock-location"
                    type="text"
                    value={editingStockItem.location}
                    onChange={(e) => setEditingStockItem({ ...editingStockItem, location: e.target.value })}
                  />
                </div>
              </div>
              
              {/* Stock Level Indicator */}
              <div className="stock-level-indicator">
                <span className="indicator-label">Niveau de stock actuel</span>
                <div className="progress-bar-container">
                  <div 
                    className={`progress-bar-fill ${getProgressColor(editingStockItem.quantity, editingStockItem.minStock, editingStockItem.maxStock)}`}
                    style={{ width: `${getStockPercentage(editingStockItem.quantity, editingStockItem.maxStock)}%` }}
                  />
                </div>
                <div className="stock-range-info">
                  <span>Min: {editingStockItem.minStock}</span>
                  <span>Max: {editingStockItem.maxStock}</span>
                </div>
              </div>

              {/* Stock Alert */}
              {editingStockItem.quantity < editingStockItem.minStock && (
                <div className="stock-alert warning">
                  <AlertCircle size={16} />
                  <span>Stock inférieur au minimum recommandé</span>
                </div>
              )}
              {editingStockItem.quantity > editingStockItem.maxStock && (
                <div className="stock-alert info">
                  <AlertCircle size={16} />
                  <span>Stock supérieur au maximum (surstock)</span>
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeEditModal}>
                  Annuler
                </button>
                <button type="button" className="btn-primary" onClick={handleSaveStock} disabled={formLoading}>
                  {formLoading ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL RÉAPPROVISIONNEMENT ===== */}
      {showRestockModal && restockingItem && (
        <div className="modal-backdrop" onClick={closeRestockModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Réapprovisionner</h3>
                <p>{restockingItem.product}</p>
              </div>
              <button type="button" className="modal-close-btn" onClick={closeRestockModal}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="restock-quantity">Quantité à ajouter</label>
                <input
                  id="restock-quantity"
                  type="number"
                  value={restockQuantity}
                  onChange={(e) => setRestockQuantity(Number(e.target.value))}
                  min="1"
                />
              </div>
              <div className="stock-info">
                <span>Stock actuel: <strong>{restockingItem.quantity}</strong></span>
                <span>Nouveau stock: <strong>{restockingItem.quantity + restockQuantity}</strong></span>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeRestockModal}>
                  Annuler
                </button>
                <button 
                  type="button" 
                  className="btn-primary" 
                  onClick={handleConfirmRestock} 
                  disabled={formLoading || restockQuantity <= 0}
                >
                  {formLoading ? 'Traitement...' : 'Confirmer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
          max-width: 900px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          padding: 24px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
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

        .modal-body {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a2e;
        }

        .form-group input {
          padding: 10px 12px;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          font-size: 14px;
          transition: border-color 0.2s ease;
        }

        .form-group input:focus {
          outline: none;
          border-color: #ffd200;
        }

        .stock-info {
          display: flex;
          gap: 20px;
          padding: 12px;
          background: #f8f9fa;
          border-radius: 8px;
          font-size: 14px;
        }

        .stock-info span {
          color: #6c757d;
        }

        .stock-info strong {
          color: #1a1a2e;
        }

        .modal-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 8px;
        }

        .btn-secondary {
          padding: 10px 20px;
          border: 1px solid #e9ecef;
          background: #fff;
          color: #1a1a2e;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .btn-secondary:hover {
          background: #f8f9fa;
          border-color: #dee2e6;
        }

        .btn-primary {
          padding: 10px 20px;
          border: none;
          background: #ffd200;
          color: #1a1a2e;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .btn-primary:hover:not(:disabled) {
          background: #e6bd00;
        }

        .btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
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
      `}</style>
    </div>
  );
}