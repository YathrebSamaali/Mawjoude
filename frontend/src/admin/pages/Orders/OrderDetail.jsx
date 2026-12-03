// src/admin/pages/Orders/OrderDetail.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import adminService from '../../../services/adminService';
import {
  ArrowLeft, ShoppingBag, User, Mail, Phone, MapPin,
  CreditCard, Calendar, Clock, Truck, Package,
  CheckCircle, XCircle, AlertCircle, Printer,
  Download, Edit, Trash2, Send, Eye,
  DollarSign, Tag, MoreVertical, Copy
} from 'lucide-react';
import './OrderDetail.css';

export default function OrderDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('items');
  const [isEditing, setIsEditing] = useState(false);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadOrder() {
      try {
        setLoading(true);
        const data = await adminService.getOrderById(id);
        setOrder(data);
        setError('');
      } catch (err) {
        setError(err?.message || 'Erreur lors du chargement de la commande');
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadOrder();
    }
  }, [id]);

  const getStatusBadge = (status) => {
    const configs = {
      'PENDING': { label: 'En attente', className: 'status-pending', icon: <Clock size={14} /> },
      'PROCESSING': { label: 'En préparation', className: 'status-preparing', icon: <Package size={14} /> },
      'SHIPPED': { label: 'Expédiée', className: 'status-shipped', icon: <Truck size={14} /> },
      'DELIVERED': { label: 'Livrée', className: 'status-delivered', icon: <CheckCircle size={14} /> },
      'CANCELLED': { label: 'Annulée', className: 'status-cancelled', icon: <XCircle size={14} /> },
    };
    const normalized = String(status || 'PENDING').toUpperCase();
    const config = configs[normalized] || configs['PENDING'];
    return (
      <span className={`status-badge ${config.className}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  const getPaymentBadge = (paymentStatus) => {
    const configs = {
      'PAID': { className: 'payment-paid', icon: <CheckCircle size={14} /> },
      'PENDING': { className: 'payment-pending', icon: <Clock size={14} /> },
      'REFUNDED': { className: 'payment-refunded', icon: <XCircle size={14} /> },
    };
    const normalized = String(paymentStatus || 'PENDING').toUpperCase();
    const config = configs[normalized] || configs['PENDING'];
    return (
      <span className={`payment-badge ${config.className}`}>
        {config.icon}
        {normalized}
      </span>
    );
  };

  const goBack = () => {
    navigate('/admin/orders');
  };

  if (loading) {
    return <div className="order-detail-page"><p>Chargement de la commande...</p></div>;
  }

  if (error) {
    return <div className="order-detail-page"><p className="error-text">{error}</p></div>;
  }

  const sellerOrders = Array.isArray(order?.sellerOrders) ? order.sellerOrders : [];
  const customer = {
    name: order?.customerName || order?.userName || 'Client inconnu',
    email: order?.customerEmail || order?.userName || '-',
    phone: order?.customerPhone || '-',
    address: order?.shippingAddress ? `${order.shippingAddress.street || ''} ${order.shippingAddress.city || ''} ${order.shippingAddress.postalCode || ''}`.trim() : '-',
  };

  return (
    <div className="order-detail-page">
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
            <Download size={16} />
            Télécharger
          </button>
          <button className="btn-primary" onClick={() => setIsEditing(!isEditing)}>
            <Edit size={16} />
            {isEditing ? 'Annuler' : 'Modifier'}
          </button>
        </div>
      </div>

      <div className="order-info-card">
        <div className="order-info-header">
          <div className="order-id-section">
            <h1>CMD-{order.id}</h1>
            <span className="order-date">
              <Calendar size={16} />
              {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}
            </span>
          </div>
          <div className="order-status-section">
            {getStatusBadge(order.status)}
            {getPaymentBadge(order.paymentStatus)}
          </div>
        </div>

        <div className="order-info-grid">
          <div className="info-item">
            <span className="info-label">Client</span>
            <span className="info-value">{customer.name}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Email</span>
            <span className="info-value">{customer.email}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Téléphone</span>
            <span className="info-value">{customer.phone}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Adresse</span>
            <span className="info-value">{customer.address}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Paiement</span>
            <span className="info-value">{order.paymentMethod || '—'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Livraison</span>
            <span className="info-value tracking">{order.deliveryMethod || '—'}</span>
          </div>
        </div>

        <div className="seller-orders-panel">
          <h3>SellerOrders associés</h3>
          {sellerOrders.length === 0 ? (
            <p>Aucune sous-commande vendeur.</p>
          ) : (
            <div className="table-wrapper">
              <table className="items-table">
                <thead>
                  <tr>
                    <th>SellerOrder</th>
                    <th>Vendor</th>
                    <th>Statut préparation</th>
                  </tr>
                </thead>
                <tbody>
                  {sellerOrders.map((sellerOrder) => (
                    <tr key={sellerOrder.id}>
                      <td>#{sellerOrder.id}</td>
                      <td>{sellerOrder.vendorName || sellerOrder.vendorId || '—'}</td>
                      <td>{sellerOrder.status || 'PENDING'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="detail-tabs">
        <button
          className={`tab-btn ${activeTab === 'items' ? 'active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          <Package size={16} />
          Articles
          <span className="tab-count">{Array.isArray(order.items) ? order.items.length : 0}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <Clock size={16} />
          Historique
        </button>
        <button
          className={`tab-btn ${activeTab === 'actions' ? 'active' : ''}`}
          onClick={() => setActiveTab('actions')}
        >
          <MoreVertical size={16} />
          Actions
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'items' && (
          <div className="items-tab">
            <div className="items-summary">
              <div className="summary-item">
                <span>Sous-total</span>
                <span>{order.subtotal || 0}</span>
              </div>
              <div className="summary-item">
                <span>Taxes</span>
                <span>{order.tax || 0}</span>
              </div>
              <div className="summary-item">
                <span>Livraison</span>
                <span>{order.deliveryFee || 0}</span>
              </div>
              {order.discountAmount && (
                <div className="summary-item discount">
                  <span>Réduction</span>
                  <span>-{order.discountAmount}</span>
                </div>
              )}
              <div className="summary-item total">
                <span>Total</span>
                <span>{order.total || 0}</span>
              </div>
            </div>

            <div className="table-wrapper">
              <table className="items-table">
                <thead>
                  <tr>
                    <th>Produit</th>
                    <th>Quantité</th>
                    <th>Prix unitaire</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(order.items) && order.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="product-cell">
                          <div className="product-icon">
                            <Package size={16} />
                          </div>
                          <span>{item.productName}</span>
                        </div>
                      </td>
                      <td>{item.quantity}</td>
                      <td>{item.unitPrice}</td>
                      <td><strong>{item.subtotal}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-tab">
            <div className="timeline">
              <div className="timeline-item">
                <div className="timeline-dot current" />
                <div className="timeline-content">
                  <p className="timeline-status">{order.status || 'PENDING'}</p>
                  <span className="timeline-date">{order.createdAt ? new Date(order.createdAt).toLocaleString() : '—'}</span>
                  <span className="timeline-user">par admin</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'actions' && (
          <div className="actions-tab">
            <div className="actions-grid">
              <button className="action-card">
                <Truck size={24} />
                <h4>Mettre à jour le statut</h4>
                <p>Changer l'état de la commande</p>
              </button>
              <button className="action-card">
                <Send size={24} />
                <h4>Contacter le client</h4>
                <p>Envoyer un email au client</p>
              </button>
              <button className="action-card">
                <Printer size={24} />
                <h4>Imprimer la facture</h4>
                <p>Générer et imprimer la facture</p>
              </button>
              <button className="action-card danger">
                <Trash2 size={24} />
                <h4>Annuler la commande</h4>
                <p>Annuler définitivement</p>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}