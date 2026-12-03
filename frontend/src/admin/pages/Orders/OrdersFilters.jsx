// src/admin/pages/Orders/OrderFilters.jsx
import React, { useState } from 'react';
import { 
  Filter, X, ChevronDown, ChevronUp, 
  Calendar, ShoppingBag, Truck, Clock,
  DollarSign, CreditCard, User, Tag,
  CheckCircle, XCircle, AlertCircle,
  Search, SlidersHorizontal
} from 'lucide-react';

export default function OrderFilters({ 
  onApply,
  onReset,
  initialFilters = {},
  className = ''
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState({
    status: initialFilters.status || 'all',
    paymentStatus: initialFilters.paymentStatus || 'all',
    dateRange: initialFilters.dateRange || '',
    minTotal: initialFilters.minTotal || '',
    maxTotal: initialFilters.maxTotal || '',
    customer: initialFilters.customer || '',
    orderId: initialFilters.orderId || '',
    paymentMethod: initialFilters.paymentMethod || 'all',
    sortBy: initialFilters.sortBy || 'date_desc',
  });

  const [activeFilters, setActiveFilters] = useState({});

  const statusOptions = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'En attente', label: 'En attente', icon: <Clock size={14} /> },
    { value: 'En préparation', label: 'En préparation', icon: <Package size={14} /> },
    { value: 'Expédiée', label: 'Expédiée', icon: <Truck size={14} /> },
    { value: 'Livrée', label: 'Livrée', icon: <CheckCircle size={14} /> },
    { value: 'Annulée', label: 'Annulée', icon: <XCircle size={14} /> },
  ];

  const paymentStatusOptions = [
    { value: 'all', label: 'Tous' },
    { value: 'Payé', label: 'Payé', icon: <CheckCircle size={14} /> },
    { value: 'En attente', label: 'En attente', icon: <Clock size={14} /> },
    { value: 'Remboursé', label: 'Remboursé', icon: <XCircle size={14} /> },
  ];

  const paymentMethodOptions = [
    { value: 'all', label: 'Tous' },
    { value: 'Carte bancaire', label: 'Carte bancaire' },
    { value: 'PayPal', label: 'PayPal' },
    { value: 'Virement', label: 'Virement' },
    { value: 'Espèces', label: 'Espèces' },
  ];

  const sortOptions = [
    { value: 'date_desc', label: 'Date (plus récent)' },
    { value: 'date_asc', label: 'Date (plus ancien)' },
    { value: 'total_desc', label: 'Total (plus élevé)' },
    { value: 'total_asc', label: 'Total (plus faible)' },
  ];

  const handleChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    const active = Object.keys(filters).reduce((acc, key) => {
      const value = filters[key];
      if (value && value !== '' && value !== 'all') {
        acc[key] = value;
      }
      return acc;
    }, {});
    setActiveFilters(active);
    onApply?.(active);
    setIsExpanded(false);
  };

  const handleReset = () => {
    const resetFilters = {
      status: 'all',
      paymentStatus: 'all',
      dateRange: '',
      minTotal: '',
      maxTotal: '',
      customer: '',
      orderId: '',
      paymentMethod: 'all',
      sortBy: 'date_desc',
    };
    setFilters(resetFilters);
    setActiveFilters({});
    onReset?.();
    setIsExpanded(false);
  };

  const activeCount = Object.keys(activeFilters).length;

  const getFilterLabel = (key, value) => {
    const labels = {
      status: 'Statut',
      paymentStatus: 'Paiement',
      paymentMethod: 'Méthode',
      customer: 'Client',
      orderId: 'Commande',
      minTotal: 'Total min',
      maxTotal: 'Total max',
    };
    return labels[key] || key;
  };

  return (
    <div className={`order-filters ${className}`}>
      <button 
        className="filter-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <SlidersHorizontal size={18} />
        <span>Filtres avancés</span>
        {activeCount > 0 && (
          <span className="filter-badge">{activeCount}</span>
        )}
        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {isExpanded && (
        <div className="filter-panel">
          <div className="filter-header">
            <h3>Filtres avancés</h3>
            <button className="close-btn" onClick={() => setIsExpanded(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="filter-grid">
            <div className="filter-group">
              <label className="filter-label">
                <Tag size={16} />
                ID Commande
              </label>
              <input
                type="text"
                placeholder="Rechercher par ID..."
                value={filters.orderId}
                onChange={(e) => handleChange('orderId', e.target.value)}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <User size={16} />
                Client
              </label>
              <input
                type="text"
                placeholder="Nom du client..."
                value={filters.customer}
                onChange={(e) => handleChange('customer', e.target.value)}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <ShoppingBag size={16} />
                Statut
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="filter-select"
              >
                {statusOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <CreditCard size={16} />
                Statut Paiement
              </label>
              <select
                value={filters.paymentStatus}
                onChange={(e) => handleChange('paymentStatus', e.target.value)}
                className="filter-select"
              >
                {paymentStatusOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <CreditCard size={16} />
                Méthode de paiement
              </label>
              <select
                value={filters.paymentMethod}
                onChange={(e) => handleChange('paymentMethod', e.target.value)}
                className="filter-select"
              >
                {paymentMethodOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <Calendar size={16} />
                Période
              </label>
              <input
                type="date"
                value={filters.dateRange}
                onChange={(e) => handleChange('dateRange', e.target.value)}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <DollarSign size={16} />
                Total minimum
              </label>
              <input
                type="number"
                placeholder="Min"
                value={filters.minTotal}
                onChange={(e) => handleChange('minTotal', e.target.value)}
                className="filter-input"
                min="0"
                step="0.01"
              />
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <DollarSign size={16} />
                Total maximum
              </label>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxTotal}
                onChange={(e) => handleChange('maxTotal', e.target.value)}
                className="filter-input"
                min="0"
                step="0.01"
              />
            </div>

            <div className="filter-group full-width">
              <label className="filter-label">
                <Filter size={16} />
                Trier par
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleChange('sortBy', e.target.value)}
                className="filter-select"
              >
                {sortOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activeCount > 0 && (
            <div className="active-filters">
              <span className="active-filters-label">Filtres actifs :</span>
              {Object.keys(activeFilters).map((key) => (
                <span key={key} className="active-filter-tag">
                  {getFilterLabel(key, activeFilters[key])}: {activeFilters[key]}
                  <button onClick={() => {
                    const newFilters = { ...filters, [key]: '' };
                    setFilters(newFilters);
                    const newActive = { ...activeFilters };
                    delete newActive[key];
                    setActiveFilters(newActive);
                    onApply?.(newActive);
                  }}>
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="filter-actions">
            <button className="filter-reset" onClick={handleReset}>
              <X size={14} />
              Réinitialiser
            </button>
            <button className="filter-apply" onClick={handleApply}>
              Appliquer les filtres
            </button>
          </div>
        </div>
      )}

      <style>{`
        .order-filters {
          position: relative;
        }

        .filter-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 18px;
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          color: #495057;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-toggle:hover {
          border-color: #f7971e;
          color: #f7971e;
        }

        .filter-badge {
          background: #f7971e;
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          padding: 1px 8px;
          border-radius: 20px;
        }

        .filter-panel {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          background: #fff;
          border-radius: 16px;
          border: 1px solid #e9ecef;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
          padding: 24px;
          min-width: 720px;
          max-width: 860px;
          z-index: 100;
          animation: slideDown 0.2s ease-out;
        }

        .filter-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .filter-header h3 {
          font-size: 18px;
          font-weight: 600;
          color: #1a1a2e;
          margin: 0;
        }

        .close-btn {
          background: none;
          border: none;
          color: #adb5bd;
          cursor: pointer;
          padding: 4px;
          transition: color 0.2s ease;
        }

        .close-btn:hover {
          color: #495057;
        }

        .filter-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 16px;
        }

        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .filter-group.full-width {
          grid-column: 1 / -1;
        }

        .filter-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #495057;
        }

        .filter-input {
          padding: 8px 12px;
          border: 1.5px solid #e9ecef;
          border-radius: 8px;
          font-size: 13px;
          background: #f8f9fa;
          transition: all 0.2s ease;
          width: 100%;
          font-family: inherit;
        }

        .filter-input:focus {
          outline: none;
          border-color: #f7971e;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(247, 151, 30, 0.1);
        }

        .filter-select {
          padding: 8px 12px;
          border: 1.5px solid #e9ecef;
          border-radius: 8px;
          font-size: 13px;
          background: #f8f9fa;
          color: #1a1a2e;
          transition: all 0.2s ease;
          width: 100%;
          font-family: inherit;
          cursor: pointer;
        }

        .filter-select:focus {
          outline: none;
          border-color: #f7971e;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(247, 151, 30, 0.1);
        }

        .active-filters {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 16px;
          padding: 12px 16px;
          background: #f8f9fa;
          border-radius: 10px;
        }

        .active-filters-label {
          font-size: 13px;
          font-weight: 500;
          color: #495057;
        }

        .active-filter-tag {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 10px;
          background: #fff;
          border: 1px solid #e9ecef;
          border-radius: 20px;
          font-size: 12px;
          color: #495057;
        }

        .active-filter-tag button {
          background: none;
          border: none;
          cursor: pointer;
          color: #adb5bd;
          padding: 0 2px;
          display: flex;
          align-items: center;
        }

        .active-filter-tag button:hover {
          color: #ff6b6b;
        }

        .filter-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #f1f3f5;
        }

        .filter-reset {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: transparent;
          border: none;
          color: #6c757d;
          font-size: 13px;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .filter-reset:hover {
          color: #ff6b6b;
        }

        .filter-apply {
          padding: 8px 24px;
          background: linear-gradient(135deg, #f7971e, #ffd200);
          border: none;
          border-radius: 8px;
          color: #1a1a2e;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-apply:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(247, 151, 30, 0.3);
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 992px) {
          .filter-panel {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            min-width: auto;
            width: 90%;
            max-width: 500px;
            max-height: 90vh;
            overflow-y: auto;
          }

          .filter-grid {
            grid-template-columns: 1fr;
          }

          .filter-group.full-width {
            grid-column: 1;
          }
        }

        @media (max-width: 480px) {
          .filter-panel {
            padding: 16px;
          }

          .filter-actions {
            flex-direction: column;
          }

          .filter-actions button {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}