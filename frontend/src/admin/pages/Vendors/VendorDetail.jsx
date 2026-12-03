// src/admin/pages/Vendors/VendorDetail.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, Store, Mail, Phone, MapPin, Calendar,
  Package, DollarSign, Star, Edit, AlertTriangle,
  CheckCircle, XCircle, Clock, MoreVertical, Download,
  Printer, Send, Eye, CreditCard, Shield, TrendingUp,
  Users, ShoppingCart, RotateCcw, BarChart3, Award
} from 'lucide-react';
import { API_BASE_URL } from '../../../shared/config/api';
import './VendorDetail.css';

export default function VendorDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');
  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getAdminToken = () => localStorage.getItem('auth.admin.token');

  useEffect(() => {
    const loadVendorDetails = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const token = getAdminToken();

        // Load vendor basic info
        const vendorResponse = await fetch(`${API_BASE_URL}/api/admin/vendors/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const vendorData = await vendorResponse.json();

        if (vendorResponse.ok) {
          const data = vendorData.data;
          setVendor({
            id: data.id,
            businessName: data.businessName || 'Entreprise sans nom',
            email: data.email || '—',
            phone: data.phoneNumber || data.storePhone || '—',
            location: data.storeCity || data.city || '—',
            status: data.status || 'PENDING',
            productsCount: data.totalSales || 0,
            totalSales: data.totalRevenue || 0,
            rating: 0,
            joinedDate: data.createdAt || new Date().toISOString(),
            contactName: data.contactName || `${data.firstName} ${data.lastName}`.trim(),
            taxId: data.taxId || '—',
            description: data.description || '—',
            commissionRate: data.commissionRate || 0,
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            address: data.address || '—',
            city: data.city || '—',
            zipCode: data.zipCode || '—',
            country: data.country || '—',
            storeAddress: data.storeAddress || '—',
            storeCity: data.storeCity || '—',
            storePhone: data.storePhone || '—',
            websiteUrl: data.websiteUrl || '—',
            isActive: data.isActive || false,
            isVerified: data.isVerified || false
          });
        } else {
          setError(vendorData.message || 'Erreur lors du chargement du vendeur');
        }

        // Load vendor analytics
        try {
          const analyticsResponse = await fetch(`${API_BASE_URL}/api/vendors/stats/${id}/analytics`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          const analyticsData = await analyticsResponse.json();
          if (analyticsResponse.ok) {
            setAnalytics(analyticsData.data);
          }
        } catch (err) {
          console.error('Error loading analytics:', err);
        }

        // Load vendor products
        try {
          const productsResponse = await fetch(`${API_BASE_URL}/api/admin/vendors/${id}/products?page=0&size=50`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          const productsData = await productsResponse.json();
          if (productsResponse.ok) {
            setProducts(productsData.data.content || []);
          }
        } catch (err) {
          console.error('Error loading products:', err);
        }

      } catch (err) {
        setError(err.message || 'Erreur de connexion au serveur');
        setVendor(null);
      } finally {
        setLoading(false);
      }
    };

    loadVendorDetails();
  }, [id]);

  const getStatusBadge = (status) => {
    const colors = {
      'APPROVED': { bg: '#ecfdf5', color: '#059669', label: 'Approuvé' },
      'PENDING': { bg: '#fef3c7', color: '#d97706', label: 'En attente' },
      'REJECTED': { bg: '#fef2f2', color: '#dc2626', label: 'Rejeté' },
      'SUSPENDED': { bg: '#e0e7ff', color: '#4f46e5', label: 'Suspendu' }
    };
    const config = colors[status] || { bg: '#f3f4f6', color: '#6b7280', label: status };
    return (
      <span 
        className="status-badge"
        style={{ 
          background: config.bg, 
          color: config.color,
          padding: '4px 12px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: '600'
        }}
      >
        {config.label}
      </span>
    );
  };

  const getRatingStars = (rating) => {
    return (
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            size={16} 
            className={star <= rating ? 'star-filled' : 'star-empty'} 
          />
        ))}
      </div>
    );
  };

  const goBack = () => {
    navigate('/admin/vendors/management');
  };

  if (loading) {
    return (
      <div className="vendor-detail-page">
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Chargement du profil vendeur…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="vendor-detail-page">
        <div className="error-state">
          <AlertTriangle size={48} />
          <p>{error}</p>
          <button onClick={goBack} className="btn-primary">Retour</button>
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="vendor-detail-page">
        <div className="empty-state">
          <Store size={48} />
          <p>Aucun vendeur trouvé.</p>
          <button onClick={goBack} className="btn-primary">Retour</button>
        </div>
      </div>
    );
  }

  return (
    <div className="vendor-detail-page">
      {/* ===== HEADER ===== */}
      <div className="detail-header">
        <button className="back-btn" onClick={goBack}>
          <ArrowLeft size={18} />
          Retour
        </button>
        <div className="detail-header-right">
          <button className="btn-outline">
            <Printer size={16} />
            Imprimer
          </button>
          <button className="btn-outline">
            <Send size={16} />
            Contacter
          </button>
          <button className="btn-primary">
            <Edit size={16} />
            Modifier
          </button>
        </div>
      </div>

      {/* ===== PROFIL ===== */}
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            <Store size={32} />
            <div className={`status-dot ${vendor.status === 'APPROVED' ? 'active' : 'inactive'}`} />
          </div>
          <div className="profile-info">
            <h1>{vendor.businessName}</h1>
            <div className="profile-meta">
              <span className="vendor-id">#{vendor.id}</span>
              {getStatusBadge(vendor.status)}
            </div>
            <div className="profile-contact">
              <span><Mail size={14} /> {vendor.email}</span>
              <span><Phone size={14} /> {vendor.phone}</span>
              <span><MapPin size={14} /> {vendor.location}</span>
              <span><Calendar size={14} /> Inscrit le {new Date(vendor.joinedDate).toLocaleDateString('fr-FR')}</span>
            </div>
          </div>
          <div className="profile-stats">
            <div className="stat-item">
              <p className="stat-value">{vendor.productsCount}</p>
              <span className="stat-label">Produits</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <p className="stat-value">{vendor.totalSales.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</p>
              <span className="stat-label">Ventes totales</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <p className="stat-value">{vendor.rating}</p>
              <span className="stat-label">Note moyenne</span>
            </div>
          </div>
        </div>
        {vendor.description && (
          <div className="profile-bio">
            <h3>Description</h3>
            <p>{vendor.description}</p>
          </div>
        )}
      </div>

      {/* ===== INFORMATIONS DÉTAILLÉES ===== */}
      <div className="info-grid">
        <div className="info-card">
          <div className="info-card-header">
            <h3>Informations de contact</h3>
            <Mail size={20} />
          </div>
          <div className="info-card-content">
            <div className="info-row">
              <span className="info-label">Nom du contact</span>
              <span className="info-value">{vendor.contactName}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Email</span>
              <span className="info-value">{vendor.email}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Téléphone</span>
              <span className="info-value">{vendor.phone}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Localisation</span>
              <span className="info-value">{vendor.location}</span>
            </div>
          </div>
        </div>

        <div className="info-card">
          <div className="info-card-header">
            <h3>Informations légales</h3>
            <Shield size={20} />
          </div>
          <div className="info-card-content">
            <div className="info-row">
              <span className="info-label">ID fiscal</span>
              <span className="info-value">{vendor.taxId}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Statut</span>
              {getStatusBadge(vendor.status)}
            </div>
            <div className="info-row">
              <span className="info-label">Date d'inscription</span>
              <span className="info-value">{new Date(vendor.joinedDate).toLocaleDateString('fr-FR')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ===== STATS ===== */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><Package size={20} /></div>
          <div>
            <p className="stat-value">{vendor.productsCount}</p>
            <p className="stat-label">Produits actifs</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon gold"><DollarSign size={20} /></div>
          <div>
            <p className="stat-value">{vendor.totalSales.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</p>
            <p className="stat-label">Chiffre d'affaires</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon emerald"><Star size={20} /></div>
          <div>
            <p className="stat-value">{vendor.rating}</p>
            <p className="stat-label">Note moyenne</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><TrendingUp size={20} /></div>
          <div>
            <p className="stat-value">+{Math.round(vendor.totalSales * 0.12)}%</p>
            <p className="stat-label">Croissance</p>
          </div>
        </div>
      </div>

      {/* ===== TABS ===== */}
      <div className="detail-tabs">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <BarChart3 size={16} />
          Vue d'ensemble
        </button>
        <button 
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          <Package size={16} />
          Produits
          <span className="tab-count">{analytics?.totalProducts || 0}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          <ShoppingCart size={16} />
          Commandes
          <span className="tab-count">{analytics?.totalOrders || 0}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          <Star size={16} />
          Avis
          <span className="tab-count">{analytics?.totalReviews || 0}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
          onClick={() => setActiveTab('activity')}
        >
          <Clock size={16} />
          Activité
        </button>
      </div>

      {/* ===== CONTENU DES TABS ===== */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="overview-grid">
              {/* Sales & Revenue */}
              <div className="overview-card">
                <div className="card-header">
                  <h3><DollarSign size={18} /> Ventes & Chiffre d'affaires</h3>
                </div>
                <div className="card-content">
                  <div className="metric-row">
                    <span className="metric-label">Ventes totales</span>
                    <span className="metric-value">{analytics?.totalSales || vendor?.totalSales || 0}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Revenu total</span>
                    <span className="metric-value">{(analytics?.totalRevenue || vendor?.totalSales || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Panier moyen</span>
                    <span className="metric-value">{(analytics?.averageOrderValue || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Commandes totales</span>
                    <span className="metric-value">{analytics?.totalOrders || 0}</span>
                  </div>
                </div>
              </div>

              {/* Products */}
              <div className="overview-card">
                <div className="card-header">
                  <h3><Package size={18} /> Produits</h3>
                </div>
                <div className="card-content">
                  <div className="metric-row">
                    <span className="metric-label">Total produits</span>
                    <span className="metric-value">{analytics?.totalProducts || 0}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Produits actifs</span>
                    <span className="metric-value">{analytics?.activeProducts || 0}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">En stock</span>
                    <span className="metric-value">{analytics?.inStockProducts || 0}</span>
                  </div>
                </div>
              </div>

              {/* Reviews & Ratings */}
              <div className="overview-card">
                <div className="card-header">
                  <h3><Star size={18} /> Avis & Notes</h3>
                </div>
                <div className="card-content">
                  <div className="metric-row">
                    <span className="metric-label">Total avis</span>
                    <span className="metric-value">{analytics?.totalReviews || 0}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Note moyenne</span>
                    <span className="metric-value">{getRatingStars(analytics?.averageRating || 0)}</span>
                  </div>
                </div>
              </div>

              {/* Commissions */}
              <div className="overview-card">
                <div className="card-header">
                  <h3><Award size={18} /> Commissions</h3>
                </div>
                <div className="card-content">
                  <div className="metric-row">
                    <span className="metric-label">Taux de commission</span>
                    <span className="metric-value">{(analytics?.commissionRate || vendor?.commissionRate || 0)}%</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Commission totale</span>
                    <span className="metric-value">{(analytics?.totalCommission || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</span>
                  </div>
                </div>
              </div>

              {/* Customers */}
              <div className="overview-card">
                <div className="card-header">
                  <h3><Users size={18} /> Clients</h3>
                </div>
                <div className="card-content">
                  <div className="metric-row">
                    <span className="metric-label">Clients uniques</span>
                    <span className="metric-value">{analytics?.customerCount || 0}</span>
                  </div>
                </div>
              </div>

              {/* Account Info */}
              <div className="overview-card">
                <div className="card-header">
                  <h3><Shield size={18} /> Compte</h3>
                </div>
                <div className="card-content">
                  <div className="metric-row">
                    <span className="metric-label">Statut</span>
                    <span>{getStatusBadge(vendor?.status)}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Vérifié</span>
                    <span className="metric-value">{vendor?.isVerified ? 'Oui' : 'Non'}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Actif</span>
                    <span className="metric-value">{vendor?.isActive ? 'Oui' : 'Non'}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Âge du compte</span>
                    <span className="metric-value">{analytics?.accountAgeDays || 0} jours</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="products-tab">
            <div className="table-wrapper">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Produit</th>
                    <th>Prix</th>
                    <th>Stock</th>
                    <th>Disponible</th>
                    <th>Note</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                        Aucun produit trouvé
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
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
                        <td>{product.price?.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</td>
                        <td>{product.stock}</td>
                        <td>{product.isAvailable ? 'Oui' : 'Non'}</td>
                        <td>{product.ratingAvg?.toFixed(1) || 'N/A'}</td>
                        <td>
                          <button className="action-btn view" title="Voir">
                            <Eye size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="orders-tab">
            <div className="info-message">
              <AlertTriangle size={20} />
              <p>Les commandes détaillées seront chargées depuis le module de gestion des commandes.</p>
            </div>
            <div className="table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Commande</th>
                    <th>Date</th>
                    <th>Articles</th>
                    <th>Total</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                      Fonctionnalité en cours de développement
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="reviews-tab">
            <div className="info-message">
              <Star size={20} />
              <p>Les avis clients seront chargés depuis le module de gestion des avis.</p>
            </div>
            <div className="table-wrapper">
              <table className="reviews-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Note</th>
                    <th>Commentaire</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
                      Fonctionnalité en cours de développement
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="activity-tab">
            <div className="activity-timeline">
              <div className="timeline-item">
                <div className="timeline-dot registration" />
                <div className="timeline-content">
                  <p>Inscription vendeur</p>
                  <span>{new Date(vendor?.joinedDate).toLocaleString('fr-FR')}</span>
                </div>
              </div>
              <div className="timeline-item">
                <div className="timeline-dot status" />
                <div className="timeline-content">
                  <p>Statut actuel: {vendor?.status}</p>
                  <span>Mis à jour</span>
                </div>
              </div>
              {analytics?.lastLogin && (
                <div className="timeline-item">
                  <div className="timeline-dot login" />
                  <div className="timeline-content">
                    <p>Dernière connexion</p>
                    <span>{new Date(analytics.lastLogin).toLocaleString('fr-FR')}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
