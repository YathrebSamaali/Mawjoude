// src/admin/pages/Inventory/InventoryStats.jsx
import React from 'react';
import { 
  Package, AlertTriangle, TrendingUp, TrendingDown,
  Warehouse, Layers, ShoppingBag, DollarSign,
  Clock, CheckCircle, XCircle, AlertCircle,
  BarChart3, PieChart, ArrowUp, ArrowDown
} from 'lucide-react';
import AdminEmptyState from '../../components/shared/AdminEmptyState';

export default function InventoryStats({ 
  stats = null,
  loading = false,
  className = ''
}) {
  const data = stats || null;

  if (loading) {
    return (
      <div className="inventory-stats-loading">
        <div className="loading-spinner" />
        <p>Chargement des statistiques...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={`inventory-stats ${className}`}>
        <AdminEmptyState 
          icon="box"
          title="Aucune statistique disponible"
          message="Les statistiques de stock apparaîtront ici"
        />
      </div>
    );
  }

  // Calcul des pourcentages
  const totalValue = data.totalValue || 0;
  const totalItems = data.totalItems || 0;
  const totalProducts = data.totalProducts || 0;
  const lowStockPercent = totalProducts > 0 ? Math.round((data.lowStock / totalProducts) * 100) : 0;
  const outOfStockPercent = totalProducts > 0 ? Math.round((data.outOfStock / totalProducts) * 100) : 0;

  return (
    <div className={`inventory-stats ${className}`}>
      {/* ===== STATS PRINCIPALES ===== */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon gold">
              <Package size={22} />
            </div>
            <span className="stat-trend up">
              <TrendingUp size={14} />
              +5.2%
            </span>
          </div>
          <p className="stat-value">{data.totalItems.toLocaleString()}</p>
          <p className="stat-label">Stock total</p>
          <p className="stat-subtitle">+432 ce mois</p>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon emerald">
              <Layers size={22} />
            </div>
            <span className="stat-trend up">
              <TrendingUp size={14} />
              +8.7%
            </span>
          </div>
          <p className="stat-value">{data.totalProducts.toLocaleString()}</p>
          <p className="stat-label">Produits actifs</p>
          <p className="stat-subtitle">85% du total</p>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon red">
              <AlertTriangle size={22} />
            </div>
            <span className="stat-trend down">
              <TrendingDown size={14} />
              -3.1%
            </span>
          </div>
          <p className="stat-value">{data.lowStock}</p>
          <p className="stat-label">Stock critique</p>
          <p className="stat-subtitle">{lowStockPercent}% du stock</p>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon purple">
              <DollarSign size={22} />
            </div>
            <span className="stat-trend up">
              <TrendingUp size={14} />
              +12.5%
            </span>
          </div>
          <p className="stat-value">TND {data.totalValue.toLocaleString()}</p>
          <p className="stat-label">Valeur du stock</p>
          <p className="stat-subtitle">+8.2% vs mois dernier</p>
        </div>
      </div>

      {/* ===== STATS DÉTAILLÉES ===== */}
      <div className="stats-details">
        {/* Catégories */}
        <div className="stats-card">
          <div className="stats-card-header">
            <h3>
              <BarChart3 size={18} />
              Répartition par catégorie
            </h3>
          </div>
          <div className="category-list">
            {data.categories.map((category, index) => {
              const percentage = totalItems > 0 ? Math.round((category.count / totalItems) * 100) : 0;
              const valuePercentage = totalValue > 0 ? Math.round((category.value / totalValue) * 100) : 0;
              const colors = ['#f7971e', '#3a7bd5', '#22c55e', '#7b61ff', '#ff6b6b'];
              const color = colors[index % colors.length];

              return (
                <div key={index} className="category-item">
                  <div className="category-header">
                    <div className="category-info">
                      <span className="category-dot" style={{ background: color }} />
                      <span className="category-name">{category.name}</span>
                    </div>
                    <span className="category-count">{category.count} produits</span>
                  </div>
                  <div className="category-bars">
                    <div className="category-bar">
                      <div 
                        className="category-bar-fill"
                        style={{ 
                          width: `${percentage}%`,
                          background: color
                        }}
                      />
                    </div>
                    <span className="category-percentage">{percentage}%</span>
                  </div>
                  <div className="category-value">
                    <span className="value-label">Valeur:</span>
                    <span className="value-amount">TND {category.value.toLocaleString()}</span>
                    <span className="value-percentage">({valuePercentage}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mouvements récents */}
        <div className="stats-card">
          <div className="stats-card-header">
            <h3>
              <Clock size={18} />
              Mouvements récents
            </h3>
            <button className="btn-link">Voir tout →</button>
          </div>
          <div className="movement-list">
            {data.recentMovements.map((movement, index) => {
              const isEntry = movement.type === 'entrée';
              return (
                <div key={index} className="movement-item">
                  <div className="movement-icon">
                    {isEntry ? 
                      <ArrowUp size={16} className="entry" /> : 
                      <ArrowDown size={16} className="exit" />
                    }
                  </div>
                  <div className="movement-info">
                    <p className="movement-product">{movement.product}</p>
                    <span className="movement-date">{movement.date}</span>
                  </div>
                  <div className="movement-details">
                    <span className={`movement-type ${isEntry ? 'entry' : 'exit'}`}>
                      {isEntry ? '➕ Entrée' : '➖ Sortie'}
                    </span>
                    <span className="movement-quantity">{movement.quantity} unités</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===== STYLES ===== */}
      <style>{`
        .inventory-stats {
          padding: 0;
        }

        .inventory-stats-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px;
          gap: 16px;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #e9ecef;
          border-top-color: #f7971e;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* ===== STATS GRID ===== */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 24px;
        }

        .stat-card {
          background: #fff;
          border-radius: 16px;
          padding: 22px 24px;
          border: 1px solid #e9ecef;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #f7971e, #ffd200);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .stat-card:hover::before {
          opacity: 1;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.06);
        }

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-icon.gold {
          background: rgba(247, 151, 30, 0.12);
          color: #f7971e;
        }

        .stat-icon.emerald {
          background: rgba(34, 197, 94, 0.12);
          color: #22c55e;
        }

        .stat-icon.red {
          background: rgba(255, 107, 107, 0.12);
          color: #ff6b6b;
        }

        .stat-icon.purple {
          background: rgba(123, 97, 255, 0.12);
          color: #7b61ff;
        }

        .stat-trend {
          font-size: 12px;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .stat-trend.up {
          background: rgba(34, 197, 94, 0.12);
          color: #22c55e;
        }

        .stat-trend.down {
          background: rgba(255, 107, 107, 0.12);
          color: #ff6b6b;
        }

        .stat-value {
          font-size: 30px;
          font-weight: 700;
          color: #1a1a2e;
          margin: 0;
        }

        .stat-label {
          font-size: 14px;
          color: #6c757d;
          margin: 4px 0 0 0;
        }

        .stat-subtitle {
          font-size: 12px;
          color: #adb5bd;
          margin: 4px 0 0 0;
        }

        /* ===== STATS DETAILS ===== */
        .stats-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        .stats-card {
          background: #fff;
          border-radius: 16px;
          border: 1px solid #e9ecef;
          padding: 24px;
          transition: all 0.3s ease;
        }

        .stats-card:hover {
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
        }

        .stats-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .stats-card-header h3 {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 16px;
          font-weight: 600;
          color: #1a1a2e;
          margin: 0;
        }

        .btn-link {
          background: none;
          border: none;
          color: #f7971e;
          font-weight: 500;
          font-size: 13px;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .btn-link:hover {
          color: #e0891e;
        }

        /* ===== CATEGORIES ===== */
        .category-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .category-item {
          padding: 8px 0;
        }

        .category-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }

        .category-info {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .category-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          display: inline-block;
        }

        .category-name {
          font-size: 14px;
          font-weight: 500;
          color: #495057;
        }

        .category-count {
          font-size: 13px;
          color: #6c757d;
        }

        .category-bars {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .category-bar {
          flex: 1;
          height: 6px;
          background: #f1f3f5;
          border-radius: 3px;
          overflow: hidden;
        }

        .category-bar-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .category-percentage {
          font-size: 12px;
          font-weight: 600;
          color: #6c757d;
          min-width: 36px;
          text-align: right;
        }

        .category-value {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 4px;
          font-size: 12px;
          color: #6c757d;
        }

        .value-amount {
          font-weight: 600;
          color: #1a1a2e;
        }

        .value-percentage {
          color: #adb5bd;
        }

        /* ===== MOVEMENTS ===== */
        .movement-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .movement-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 10px 14px;
          border-radius: 10px;
          background: #f8f9fa;
          transition: background 0.2s ease;
        }

        .movement-item:hover {
          background: #f1f3f5;
        }

        .movement-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: #fff;
        }

        .movement-icon .entry {
          color: #22c55e;
        }

        .movement-icon .exit {
          color: #ff6b6b;
        }

        .movement-info {
          flex: 1;
          min-width: 0;
        }

        .movement-product {
          margin: 0;
          font-size: 14px;
          font-weight: 500;
          color: #1a1a2e;
        }

        .movement-date {
          font-size: 12px;
          color: #6c757d;
        }

        .movement-details {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          flex-shrink: 0;
        }

        .movement-type {
          font-size: 12px;
          font-weight: 600;
        }

        .movement-type.entry {
          color: #22c55e;
        }

        .movement-type.exit {
          color: #ff6b6b;
        }

        .movement-quantity {
          font-size: 12px;
          color: #6c757d;
        }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 1200px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 992px) {
          .stats-details {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }

          .stat-card {
            padding: 16px 18px;
          }

          .stat-value {
            font-size: 24px;
          }

          .category-item {
            padding: 6px 0;
          }

          .movement-item {
            flex-wrap: wrap;
            padding: 8px 12px;
          }

          .movement-details {
            flex-direction: row;
            gap: 12px;
            width: 100%;
            padding-left: 46px;
          }
        }

        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .stats-card {
            padding: 16px;
          }

          .category-value {
            flex-wrap: wrap;
          }

          .movement-details {
            flex-direction: column;
            align-items: flex-start;
            gap: 2px;
          }
        }
      `}</style>
    </div>
  );
}