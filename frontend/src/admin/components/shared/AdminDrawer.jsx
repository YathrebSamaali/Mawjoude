// src/admin/components/shared/AdminDrawer.jsx
// Composant de drawer latéral pour afficher les détails d'un élément

import React, { useEffect, useRef, memo } from 'react';
import { X, MapPin, Mail, Phone, Globe, Calendar, Star, Package, DollarSign, Users, Clock, Shield, Check, AlertCircle } from 'lucide-react';

const AdminDrawer = memo(function AdminDrawer({
  isOpen,
  onClose,
  title,
  children,
  size = 'medium',
}) {
  const drawerRef = useRef(null);
  const previousActiveElement = useRef(null);

  // Gestion du focus trap
  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement;
      drawerRef.current?.focus();
      
      // Empêcher le scroll du body
      document.body.style.overflow = 'hidden';
      
      return () => {
        document.body.style.overflow = '';
        previousActiveElement.current?.focus();
      };
    }
  }, [isOpen]);

  // Gestion de la touche Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    small: 'max-w-md',
    medium: 'max-w-lg',
    large: 'max-w-2xl',
    xlarge: 'max-w-4xl',
  };

  return (
    <>
      <div className="admin-drawer-backdrop" onClick={onClose} />
      <div 
        ref={drawerRef}
        className={`admin-drawer ${sizeClasses[size]}`}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
      >
        <div className="admin-drawer-header">
          <h2 className="admin-drawer-title">{title}</h2>
          <button 
            className="admin-drawer-close" 
            onClick={onClose}
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </div>
        <div className="admin-drawer-content">
          {children}
        </div>
      </div>
    </>
  );
});

// Composant pour afficher les détails d'une boutique
export const ShopDrawer = ({ shop, isOpen, onClose }) => {
  if (!shop) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return { bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981', label: 'ACTIF' };
      case 'PENDING': return { bg: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', label: 'EN ATTENTE' };
      case 'SUSPENDED': return { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', label: 'SUSPENDU' };
      case 'REJECTED': return { bg: 'rgba(107, 114, 128, 0.1)', color: '#6b7280', label: 'REJETÉ' };
      default: return { bg: 'rgba(107, 114, 128, 0.1)', color: '#6b7280', label: status };
    }
  };

  const statusStyle = getStatusColor(shop.status);

  return (
    <AdminDrawer 
      isOpen={isOpen} 
      onClose={onClose} 
      title={shop.businessName || shop.contactName}
      size="large"
    >
      <div className="shop-drawer-content">
        {/* Header avec statut */}
        <div className="shop-drawer-header">
          <div className="shop-drawer-logo">
            {shop.logoUrl ? (
              <img src={shop.logoUrl} alt={shop.businessName} />
            ) : (
              <div className="shop-drawer-logo-placeholder">
                <Package size={32} />
              </div>
            )}
          </div>
          <div className="shop-drawer-status" style={{ background: statusStyle.bg, color: statusStyle.color }}>
            {statusStyle.label}
          </div>
        </div>

        {/* Informations générales */}
        <div className="shop-drawer-section">
          <h3 className="shop-drawer-section-title">
            <Package size={18} />
            Informations générales
          </h3>
          <div className="shop-drawer-info-grid">
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Nom de la boutique</span>
              <span className="shop-drawer-info-value">{shop.businessName || '-'}</span>
            </div>
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Description</span>
              <span className="shop-drawer-info-value">{shop.description || '-'}</span>
            </div>
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Site web</span>
              <span className="shop-drawer-info-value">
                {shop.websiteUrl ? (
                  <a href={shop.websiteUrl} target="_blank" rel="noopener noreferrer">
                    {shop.websiteUrl}
                  </a>
                ) : '-'}
              </span>
            </div>
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Numéro fiscal</span>
              <span className="shop-drawer-info-value">{shop.taxId || '-'}</span>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="shop-drawer-section">
          <h3 className="shop-drawer-section-title">
            <Users size={18} />
            Contact
          </h3>
          <div className="shop-drawer-info-grid">
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Nom du contact</span>
              <span className="shop-drawer-info-value">{shop.contactName || '-'}</span>
            </div>
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Email</span>
              <span className="shop-drawer-info-value">
                {shop.email ? (
                  <a href={`mailto:${shop.email}`}>
                    <Mail size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                    {shop.email}
                  </a>
                ) : '-'}
              </span>
            </div>
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Téléphone</span>
              <span className="shop-drawer-info-value">
                {shop.phoneNumber ? (
                  <a href={`tel:${shop.phoneNumber}`}>
                    <Phone size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                    {shop.phoneNumber}
                  </a>
                ) : '-'}
              </span>
            </div>
          </div>
        </div>

        {/* Adresses */}
        <div className="shop-drawer-section">
          <h3 className="shop-drawer-section-title">
            <MapPin size={18} />
            Adresses
          </h3>
          
          <div className="shop-drawer-subsection">
            <h4>Adresse personnelle</h4>
            <div className="shop-drawer-info-grid">
              <div className="shop-drawer-info-item">
                <span className="shop-drawer-info-label">Adresse</span>
                <span className="shop-drawer-info-value">{shop.address || '-'}</span>
              </div>
              <div className="shop-drawer-info-item">
                <span className="shop-drawer-info-label">Ville</span>
                <span className="shop-drawer-info-value">{shop.city || '-'}</span>
              </div>
              <div className="shop-drawer-info-item">
                <span className="shop-drawer-info-label">Code postal</span>
                <span className="shop-drawer-info-value">{shop.zipCode || '-'}</span>
              </div>
              <div className="shop-drawer-info-item">
                <span className="shop-drawer-info-label">Pays</span>
                <span className="shop-drawer-info-value">{shop.country || '-'}</span>
              </div>
            </div>
          </div>

          <div className="shop-drawer-subsection">
            <h4>Adresse de la boutique</h4>
            <div className="shop-drawer-info-grid">
              <div className="shop-drawer-info-item">
                <span className="shop-drawer-info-label">Adresse</span>
                <span className="shop-drawer-info-value">{shop.storeAddress || '-'}</span>
              </div>
              <div className="shop-drawer-info-item">
                <span className="shop-drawer-info-label">Ville</span>
                <span className="shop-drawer-info-value">{shop.storeCity || '-'}</span>
              </div>
              <div className="shop-drawer-info-item">
                <span className="shop-drawer-info-label">Téléphone</span>
                <span className="shop-drawer-info-value">{shop.storePhone || '-'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Statistiques */}
        <div className="shop-drawer-section">
          <h3 className="shop-drawer-section-title">
            <Star size={18} />
            Statistiques
          </h3>
          <div className="shop-drawer-stats-grid">
            <div className="shop-drawer-stat-card">
              <DollarSign size={20} className="stat-icon" />
              <div className="stat-content">
                <span className="stat-value">{shop.totalRevenue ? `${shop.totalRevenue.toFixed(2)}€` : '0€'}</span>
                <span className="stat-label">Chiffre d'affaires</span>
              </div>
            </div>
            <div className="shop-drawer-stat-card">
              <Package size={20} className="stat-icon" />
              <div className="stat-content">
                <span className="stat-value">{shop.totalSales || 0}</span>
                <span className="stat-label">Ventes totales</span>
              </div>
            </div>
            <div className="shop-drawer-stat-card">
              <Users size={20} className="stat-icon" />
              <div className="stat-content">
                <span className="stat-value">{shop.productsCount || 0}</span>
                <span className="stat-label">Produits</span>
              </div>
            </div>
          </div>
        </div>

        {/* Livraison */}
        <div className="shop-drawer-section">
          <h3 className="shop-drawer-section-title">
            <Clock size={18} />
            Livraison
          </h3>
          <div className="shop-drawer-info-grid">
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Livraison activée</span>
              <span className="shop-drawer-info-value">
                {shop.deliveryEnabled ? (
                  <span className="status-badge success">
                    <Check size={12} />
                    Oui
                  </span>
                ) : (
                  <span className="status-badge error">
                    <X size={12} />
                    Non
                  </span>
                )}
              </span>
            </div>
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Frais de livraison</span>
              <span className="shop-drawer-info-value">{shop.deliveryFee ? `${shop.deliveryFee}€` : '-'}</span>
            </div>
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Livraison gratuite à partir de</span>
              <span className="shop-drawer-info-value">{shop.freeDeliveryThreshold ? `${shop.freeDeliveryThreshold}€` : '-'}</span>
            </div>
          </div>
        </div>

        {/* Dates */}
        <div className="shop-drawer-section">
          <h3 className="shop-drawer-section-title">
            <Calendar size={18} />
            Dates
          </h3>
          <div className="shop-drawer-info-grid">
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Date de création</span>
              <span className="shop-drawer-info-value">
                {shop.createdAt ? new Date(shop.createdAt).toLocaleDateString('fr-FR') : '-'}
              </span>
            </div>
            <div className="shop-drawer-info-item">
              <span className="shop-drawer-info-label">Dernière mise à jour</span>
              <span className="shop-drawer-info-value">
                {shop.updatedAt ? new Date(shop.updatedAt).toLocaleDateString('fr-FR') : '-'}
              </span>
            </div>
          </div>
        </div>

        {/* Statut */}
        {shop.status === 'SUSPENDED' && shop.suspensionReason && (
          <div className="shop-drawer-section warning">
            <h3 className="shop-drawer-section-title">
              <AlertCircle size={18} />
              Raison de la suspension
            </h3>
            <p className="shop-drawer-warning-text">{shop.suspensionReason}</p>
          </div>
        )}

        {shop.status === 'REJECTED' && shop.rejectionReason && (
          <div className="shop-drawer-section warning">
            <h3 className="shop-drawer-section-title">
              <AlertCircle size={18} />
              Raison du rejet
            </h3>
            <p className="shop-drawer-warning-text">{shop.rejectionReason}</p>
          </div>
        )}
      </div>
    </AdminDrawer>
  );
};

export default AdminDrawer;
