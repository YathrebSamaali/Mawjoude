// src/admin/pages/Vendors/VendorProductsViewer.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Store, Package, Search, RefreshCw, Eye, ChevronDown,
  AlertCircle, Filter, Grid, List
} from 'lucide-react';
import { adminService } from '../../../services/adminService';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminError from '../../components/shared/AdminError';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import './VendorProductsViewer.css';

export default function VendorProductsViewer() {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    loadVendors();
  }, []);

  useEffect(() => {
    if (selectedVendor) {
      loadVendorProducts(selectedVendor.id);
    }
  }, [selectedVendor]);

  const loadVendors = async () => {
    try {
      setLoading(true);
      const response = await adminService.getVendors(0, 100, 'createdAt', 'desc');
      setVendors(response.items || []);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des vendeurs');
    } finally {
      setLoading(false);
    }
  };

  const loadVendorProducts = async (vendorId) => {
    try {
      const response = await adminService.getProducts(0, 100, 'name', 'asc');
      const vendorProducts = (response.items || []).filter(product => product.vendorId === vendorId);
      setProducts(vendorProducts);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des produits');
    }
  };

  const handleVendorSelect = (vendor) => {
    setSelectedVendor(vendor);
    setDropdownOpen(false);
  };

  const filteredProducts = products.filter(product => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return product.name.toLowerCase().includes(query) ||
           product.category?.toLowerCase().includes(query) ||
           product.brand?.toLowerCase().includes(query);
  });

  const goBack = () => {
    navigate('/admin/vendors/management');
  };

  if (loading) {
    return (
      <div className="vendor-products-viewer-page">
        <AdminLoading message="Chargement des vendeurs..." />
      </div>
    );
  }

  return (
    <div className="vendor-products-viewer-page">
      <AdminHeader
        title="Produits des Vendeurs"
        description="Consultez les produits de chaque vendeur"
        icon={Package}
        actions={[
          {
            label: 'Retour',
            icon: <RefreshCw size={16} />,
            onClick: goBack,
            className: 'btn-secondary',
          },
        ]}
      />

      {error && <AdminError message={error} onRetry={loadVendors} />}

      {/* Vendor Selection Dropdown */}
      <div className="vendor-selector-section">
        <div className="dropdown-container">
          <label>Sélectionner un vendeur:</label>
          <div className="custom-dropdown">
            <button 
              className="dropdown-trigger"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              {selectedVendor ? (
                <div className="selected-vendor">
                  {selectedVendor.logoUrl && (
                    <img src={selectedVendor.logoUrl} alt={selectedVendor.businessName} />
                  )}
                  <span>{selectedVendor.businessName}</span>
                </div>
              ) : (
                <span>Choisir un vendeur...</span>
              )}
              <ChevronDown size={16} className={`chevron ${dropdownOpen ? 'open' : ''}`} />
            </button>
            
            {dropdownOpen && (
              <div className="dropdown-menu">
                <div className="dropdown-search">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Rechercher un vendeur..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="dropdown-items">
                  {vendors.filter(vendor => {
                    if (!searchQuery) return true;
                    return vendor.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           vendor.email.toLowerCase().includes(searchQuery.toLowerCase());
                  }).map((vendor) => (
                    <div
                      key={vendor.id}
                      className="dropdown-item"
                      onClick={() => handleVendorSelect(vendor)}
                    >
                      {vendor.logoUrl && (
                        <img src={vendor.logoUrl} alt={vendor.businessName} />
                      )}
                      <div className="vendor-info">
                        <span className="vendor-name">{vendor.businessName}</span>
                        <span className="vendor-email">{vendor.email}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Products Display */}
      {selectedVendor ? (
        <>
          <AdminToolbar
            searchPlaceholder="Rechercher un produit..."
            searchTerm={searchQuery}
            onSearchChange={setSearchQuery}
            rightContent={
              <div className="view-toggle">
                <button
                  className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                >
                  <Grid size={16} />
                </button>
                <button
                  className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                >
                  <List size={16} />
                </button>
              </div>
            }
          />

          <div className="products-container">
            {filteredProducts.length === 0 ? (
              <AdminEmptyState 
                icon="package"
                title="Aucun produit trouvé"
                message={selectedVendor ? 
                  `Le vendeur ${selectedVendor.businessName} n'a pas de produits correspondant à votre recherche.` :
                  'Sélectionnez un vendeur pour voir ses produits.'
                }
              />
            ) : (
              <>
                {viewMode === 'grid' ? (
                  <div className="products-grid">
                    {filteredProducts.map((product) => (
                      <div key={product.id} className="product-card">
                        <div className="product-image">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} />
                          ) : (
                            <div className="placeholder-image">
                              <Package size={32} />
                            </div>
                          )}
                          <span className={`availability-badge ${product.isAvailable ? 'available' : 'unavailable'}`}>
                            {product.isAvailable ? 'Disponible' : 'Indisponible'}
                          </span>
                        </div>
                        <div className="product-info">
                          <h3>{product.name}</h3>
                          <p className="product-category">{product.category || 'Non catégorisé'}</p>
                          <div className="product-meta">
                            <span className="price">{product.price?.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</span>
                            <span className="stock">Stock: {product.stock}</span>
                          </div>
                          <div className="product-rating">
                            <span>⭐ {product.ratingAvg?.toFixed(1) || 'N/A'}</span>
                            <span>({product.ratingCount || 0} avis)</span>
                          </div>
                        </div>
                        <button 
                          className="view-product-btn"
                          onClick={() => navigate(`/admin/products/${product.id}`)}
                        >
                          <Eye size={16} />
                          Voir détails
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="products-list">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Produit</th>
                          <th>Catégorie</th>
                          <th>Prix</th>
                          <th>Stock</th>
                          <th>Disponible</th>
                          <th>Note</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProducts.map((product) => (
                          <tr key={product.id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {product.imageUrl && (
                                  <img 
                                    src={product.imageUrl} 
                                    alt={product.name}
                                    style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }}
                                  />
                                )}
                                <span className="product-name">{product.name}</span>
                              </div>
                            </td>
                            <td>{product.category || '—'}</td>
                            <td>{product.price?.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</td>
                            <td>{product.stock}</td>
                            <td>
                              <span className={`status-badge ${product.isAvailable ? 'available' : 'unavailable'}`}>
                                {product.isAvailable ? 'Oui' : 'Non'}
                              </span>
                            </td>
                            <td>{product.ratingAvg?.toFixed(1) || 'N/A'}</td>
                            <td>
                              <button 
                                className="action-btn view"
                                onClick={() => navigate(`/admin/products/${product.id}`)}
                              >
                                <Eye size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      ) : (
        <AdminEmptyState 
          icon="store"
          title="Sélectionnez un vendeur"
          message="Choisissez un vendeur dans la liste déroulante pour consulter ses produits."
        />
      )}
    </div>
  );
}
