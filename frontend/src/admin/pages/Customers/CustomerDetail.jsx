// src/admin/pages/Customers/CustomerDetail.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ArrowLeft, User, Mail, Phone, MapPin, Calendar,
  ShoppingBag, DollarSign, Star, Edit, Trash2,
  MessageCircle, Clock, CheckCircle, XCircle,
  Award, TrendingUp, MoreVertical, Download,
  Printer, Send, Eye, CreditCard
} from 'lucide-react';
import adminService from '../../../services/adminService';
import { formatCurrency } from '../../utils/adminFormatters';
import { formatLocaleDate } from '../../../shared/utils/dateUtils';
import './CustomerDetail.css';

export default function CustomerDetail() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('orders');
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCustomerDetails = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [customerData, ordersData, reviewsData] = await Promise.all([
          adminService.getUserById(id),
          adminService.getOrders(0, 5),
          adminService.getReviews(0, 5),
        ]);

        setCustomer({
          id: customerData?.id,
          name: customerData?.name || 'Client sans nom',
          email: customerData?.email || '—',
          phone: customerData?.phoneNumber || '—',
          address: customerData?.address || '—',
          status: customerData?.enabled ?? true ? 'Actif' : 'Inactif',
          joined: customerData?.createdAt ? formatLocaleDate(customerData.createdAt) : '—',
          lastOrder: customerData?.updatedAt ? formatLocaleDate(customerData.updatedAt) : '—',
          totalOrders: ordersData?.items?.length ?? 0,
          totalSpent: formatCurrency((ordersData?.items || []).reduce((sum, order) => sum + Number(order?.total || 0), 0)),
          rating: 0,
          avatar: (customerData?.name || 'C').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
          tier: 'Standard',
          points: 0,
          bio: 'Profil chargé depuis l’API d’administration.',
          preferences: Object.values(customerData?.preferences || {}).filter(Boolean),
        });
        setOrders((ordersData?.items || []).map((order) => ({
          id: `ORD-${order.id}`,
          date: order.createdAt ? formatLocaleDate(order.createdAt) : '—',
          total: formatCurrency(order.total ?? 0),
          status: order.status || 'En cours',
          items: order.items?.length ?? 0,
        })));
        setReviews((reviewsData?.items || []).filter((review) => review.userId === Number(id)).map((review) => ({
          id: review.id,
          product: review.productName || 'Produit',
          rating: review.rating ?? 0,
          comment: review.comment || '—',
          date: review.createdAt ? formatLocaleDate(review.createdAt) : '—',
        })));
      } catch (error) {
        console.error('Failed to load customer detail', error);
        setCustomer(null);
        setOrders([]);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    loadCustomerDetails();
  }, [id]);

  const getStatusBadge = (status) => {
    const colors = {
      'En préparation': 'status-warning',
      'Livrée': 'status-success',
      'Expédiée': 'status-info',
      'Annulée': 'status-danger',
    };
    return <span className={`status-badge ${colors[status] || ''}`}>{status}</span>;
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
    navigate('/admin/customers');
  };

  if (loading) {
    return <div className="customer-detail-page"><p>{t('customers.detail.loading')}</p></div>;
  }

  if (!customer) {
    return <div className="customer-detail-page"><p>{t('customers.detail.notFound')}</p></div>;
  }

  return (
    <div className="customer-detail-page">
      {/* ===== HEADER ===== */}
      <div className="detail-header">
        <button className="back-btn" onClick={goBack}>
          <ArrowLeft size={18} />
          {t('customers.detail.back')}
        </button>
        <div className="detail-header-right">
          <button className="btn-outline">
            <Printer size={16} />
            {t('customers.detail.print')}
          </button>
          <button className="btn-outline">
            <Send size={16} />
            {t('customers.detail.contact')}
          </button>
          <button className="btn-primary">
            <Edit size={16} />
            {t('customers.detail.edit')}
          </button>
        </div>
      </div>

      {/* ===== PROFIL ===== */}
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            <span>{customer.avatar}</span>
            <div className={`status-dot ${customer.status === 'Actif' ? 'active' : 'inactive'}`} />
          </div>
          <div className="profile-info">
            <h1>{customer.name}</h1>
            <div className="profile-meta">
              <span className="customer-id">#{customer.id}</span>
              <span className="customer-tier">
                <Award size={14} />
                {customer.tier}
              </span>
              <span className={`status-badge ${customer.status === 'Actif' ? 'status-success' : 'status-danger'}`}>
                {customer.status}
              </span>
            </div>
            <div className="profile-contact">
              <span><Mail size={14} /> {customer.email}</span>
              <span><Phone size={14} /> {customer.phone}</span>
              <span><MapPin size={14} /> {customer.address}</span>
              <span><Calendar size={14} /> {t('customers.detail.joined')} {customer.joined}</span>
            </div>
          </div>
          <div className="profile-stats">
            <div className="stat-item">
              <p className="stat-value">{customer.totalOrders}</p>
              <span className="stat-label">{t('customers.detail.orders')}</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <p className="stat-value">{customer.totalSpent}</p>
              <span className="stat-label">{t('customers.detail.expenses')}</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <p className="stat-value">{customer.rating}</p>
              <span className="stat-label">{t('customers.detail.avgRating')}</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <p className="stat-value">{customer.points}</p>
              <span className="stat-label">{t('customers.detail.points')}</span>
            </div>
          </div>
        </div>
        {customer.bio && (
          <div className="profile-bio">
            <p>{customer.bio}</p>
            <div className="profile-preferences">
              {customer.preferences?.map((pref, i) => (
                <span key={i} className="pref-tag">{pref}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ===== STATS ===== */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><ShoppingBag size={20} /></div>
          <div>
            <p className="stat-value">{customer.totalOrders}</p>
            <p className="stat-label">{t('customers.detail.totalOrders')}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon gold"><DollarSign size={20} /></div>
          <div>
            <p className="stat-value">{customer.totalSpent}</p>
            <p className="stat-label">{t('customers.detail.totalSpent')}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon emerald"><Star size={20} /></div>
          <div>
            <p className="stat-value">{customer.rating}</p>
            <p className="stat-label">{t('customers.detail.avgRatingLabel')}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><Clock size={20} /></div>
          <div>
            <p className="stat-value">{customer.lastOrder}</p>
            <p className="stat-label">{t('customers.detail.lastOrder')}</p>
          </div>
        </div>
      </div>

      {/* ===== TABS ===== */}
      <div className="detail-tabs">
        <button 
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          <ShoppingBag size={16} />
          {t('customers.detail.ordersTab')}
          <span className="tab-count">{orders.length}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          <Star size={16} />
          {t('customers.detail.reviewsTab')}
          <span className="tab-count">{reviews.length}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
          onClick={() => setActiveTab('activity')}
        >
          <Clock size={16} />
          {t('customers.detail.activityTab')}
        </button>
      </div>

      {/* ===== CONTENU DES TABS ===== */}
      <div className="tab-content">
        {activeTab === 'orders' && (
          <div className="orders-tab">
            <div className="table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>{t('customers.detail.order')}</th>
                    <th>{t('customers.detail.date')}</th>
                    <th>{t('customers.detail.items')}</th>
                    <th>{t('customers.detail.total')}</th>
                    <th>{t('customers.detail.status')}</th>
                    <th>{t('customers.detail.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td><span className="order-id">{order.id}</span></td>
                      <td>{order.date}</td>
                      <td>{order.items}</td>
                      <td><span className="order-total">{order.total}</span></td>
                      <td>{getStatusBadge(order.status)}</td>
                      <td>
                        <button className="action-btn view" title={t('customers.detail.view')}>
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="reviews-tab">
            {reviews.length === 0 ? (
              <p>{t('customers.detail.noReviews')}</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="review-item">
                  <div className="review-header">
                    <div className="review-product">
                      <span className="review-product-name">{review.product}</span>
                      {getRatingStars(review.rating)}
                    </div>
                    <span className="review-date">{review.date}</span>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="activity-tab">
            <div className="activity-timeline">
              <p>{t('customers.detail.noActivity')}</p>
            </div>
          </div>
        )}
      </div>

      {/* ===== ACTIONS ===== */}
      <div className="detail-actions">
        <button className="btn-danger">
          <Trash2 size={16} />
          {t('customers.deleteConfirm')}
        </button>
      </div>
    </div>
  );
}