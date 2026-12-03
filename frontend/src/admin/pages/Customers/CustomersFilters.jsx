// src/admin/pages/Customers/CustomersFilters.jsx
import React, { useState } from 'react';
import { 
  Filter, X, ChevronDown, ChevronUp, 
  Calendar, Users, UserCheck, UserX,
  Star, TrendingUp, Clock
} from 'lucide-react';

export default function CustomersFilters({ 
  onApply,
  onReset,
  initialFilters = {},
  className = ''
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState({
    status: initialFilters.status || 'all',
    tier: initialFilters.tier || 'all',
    dateRange: initialFilters.dateRange || '',
    minOrders: initialFilters.minOrders || '',
    maxOrders: initialFilters.maxOrders || '',
    minSpent: initialFilters.minSpent || '',
    maxSpent: initialFilters.maxSpent || '',
    rating: initialFilters.rating || 'all',
    joinedDate: initialFilters.joinedDate || '',
  });

  const [activeFilters, setActiveFilters] = useState({});

  const statusOptions = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'active', label: 'Actifs', icon: <UserCheck size={14} /> },
    { value: 'inactive', label: 'Inactifs', icon: <UserX size={14} /> },
  ];

  const tierOptions = [
    { value: 'all', label: 'Tous les niveaux' },
    { value: 'bronze', label: 'Bronze' },
    { value: 'silver', label: 'Argent' },
    { value: 'gold', label: 'Or' },
    { value: 'platinum', label: 'Platine' },
  ];

  const ratingOptions = [
    { value: 'all', label: 'Toutes les notes' },
    { value: '5', label: '⭐ 5 étoiles' },
    { value: '4', label: '⭐ 4 étoiles+' },
    { value: '3', label: '⭐ 3 étoiles+' },
    { value: '2', label: '⭐ 2 étoiles+' },
  ];

  const dateOptions = [
    { value: '', label: 'Toutes les dates' },
    { value: 'today', label: 'Aujourd\'hui' },
    { value: 'week', label: 'Cette semaine' },
    { value: 'month', label: 'Ce mois' },
    { value: 'quarter', label: 'Ce trimestre' },
    { value: 'year', label: 'Cette année' },
  ];

  const handleChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    const active = Object.keys(filters).reduce((acc, key) => {
      if (filters[key] && filters[key] !== '' && filters[key] !== 'all') {
        acc[key] = filters[key];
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
      tier: 'all',
      dateRange: '',
      minOrders: '',
      maxOrders: '',
      minSpent: '',
      maxSpent: '',
      rating: 'all',
      joinedDate: '',
    };
    setFilters(resetFilters);
    setActiveFilters({});
    onReset?.();
    setIsExpanded(false);
  };

  const activeCount = Object.keys(activeFilters).length;

  return (
    <div className={`customers-filters ${className}`}>
      {/* ===== TOGGLE BUTTON ===== */}
      <button 
        className="filter-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <Filter size={18} />
        <span>Filtres avancés</span>
        {activeCount > 0 && (
          <span className="filter-badge">{activeCount}</span>
        )}
        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {/* ===== FILTERS PANEL ===== */}
      {isExpanded && (
        <div className="filter-panel">
          <div className="filter-header">
            <h3>Filtres avancés</h3>
            <button className="close-btn" onClick={() => setIsExpanded(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="filter-grid">
            {/* Statut */}
            <div className="filter-group">
              <label className="filter-label">
                <Users size={16} />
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

            {/* Niveau */}
            <div className="filter-group">
              <label className="filter-label">
                <Star size={16} />
                Niveau
              </label>
              <select
                value={filters.tier}
                onChange={(e) => handleChange('tier', e.target.value)}
                className="filter-select"
              >
                {tierOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Note */}
            <div className="filter-group">
              <label className="filter-label">
                <Star size={16} />
                Note minimale
              </label>
              <select
                value={filters.rating}
                onChange={(e) => handleChange('rating', e.target.value)}
                className="filter-select"
              >
                {ratingOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Période d'inscription */}
            <div className="filter-group">
              <label className="filter-label">
                <Calendar size={16} />
                Inscription
              </label>
              <select
                value={filters.joinedDate}
                onChange={(e) => handleChange('joinedDate', e.target.value)}
                className="filter-select"
              >
                {dateOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Nombre de commandes */}
            <div className="filter-group range">
              <label className="filter-label">
                <ShoppingBag size={16} />
                Nombre de commandes
              </label>
              <div className="range-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minOrders}
                  onChange={(e) => handleChange('minOrders', e.target.value)}
                  className="range-input"
                  min="0"
                />
                <span className="range-separator">à</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxOrders}
                  onChange={(e) => handleChange('maxOrders', e.target.value)}
                  className="range-input"
                  min="0"
                />
              </div>
            </div>

            {/* Dépenses */}
            <div className="filter-group range">
              <label className="filter-label">
                <DollarSign size={16} />
                Dépenses totales
              </label>
              <div className="range-inputs">
                <input
                  type="number"
                  placeholder="Min TND"
                  value={filters.minSpent}
                  onChange={(e) => handleChange('minSpent', e.target.value)}
                  className="range-input"
                  min="0"
                />
                <span className="range-separator">à</span>
                <input
                  type="number"
                  placeholder="Max TND"
                  value={filters.maxSpent}
                  onChange={(e) => handleChange('maxSpent', e.target.value)}
                  className="range-input"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Active filters */}
          {activeCount > 0 && (
            <div className="active-filters">
              <span className="active-filters-label">Filtres actifs :</span>
              {Object.keys(activeFilters).map((key) => (
                <span key={key} className="active-filter-tag">
                  {key}: {activeFilters[key]}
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

          {/* Actions */}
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
        .customers-filters {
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
          min-width: 680px;
          max-width: 800px;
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
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .filter-group.range {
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

        .filter-select {
          padding: 8px 12px;
          border: 1.5px solid #e9ecef;
          border-radius: 8px;
          font-size: 13px;
          background: #f8f9fa;
          color: #1a1a2e;
          transition: all 0.2s ease;
          width: 100%;
        }

        .filter-select:focus {
          outline: none;
          border-color: #f7971e;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(247, 151, 30, 0.1);
        }

        .range-inputs {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .range-input {
          flex: 1;
          padding: 8px 12px;
          border: 1.5px solid #e9ecef;
          border-radius: 8px;
          font-size: 13px;
          background: #f8f9fa;
          transition: all 0.2s ease;
          width: 100%;
        }

        .range-input:focus {
          outline: none;
          border-color: #f7971e;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(247, 151, 30, 0.1);
        }

        .range-separator {
          color: #6c757d;
          font-size: 13px;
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

          .filter-group.range {
            grid-column: 1;
          }

          .range-inputs {
            flex-direction: row;
          }
        }

        @media (max-width: 480px) {
          .filter-panel {
            padding: 16px;
          }

          .range-inputs {
            flex-direction: column;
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