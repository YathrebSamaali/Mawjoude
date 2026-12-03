// src/admin/components/widgets/RecentOrders.jsx
import React from 'react';
import { Eye, Clock, Package, Truck, CheckCircle, XCircle } from 'lucide-react';

export default function RecentOrders({ 
  orders = [],
  limit = 5,
  onView,
  className = ''
}) {
  const getStatusIcon = (status) => {
    const icons = {
      'En attente': <Clock size={14} />,
      'En préparation': <Package size={14} />,
      'Expédiée': <Truck size={14} />,
      'Livrée': <CheckCircle size={14} />,
      'Annulée': <XCircle size={14} />,
    };
    return icons[status] || <Clock size={14} />;
  };

  const getStatusColor = (status) => {
    const colors = {
      'En attente': 'pending',
      'En préparation': 'preparing',
      'Expédiée': 'shipped',
      'Livrée': 'delivered',
      'Annulée': 'cancelled',
    };
    return colors[status] || 'pending';
  };

  const displayOrders = orders.slice(0, limit);

  if (orders.length === 0) {
    return (
      <div className="recent-orders-empty">
        <Package size={32} className="empty-icon" />
        <p>Aucune commande récente</p>
      </div>
    );
  }

  return (
    <div className={`recent-orders ${className}`}>
      <div className="orders-header">
        <h3>Dernières commandes</h3>
        <span className="orders-count">{orders.length} commandes</span>
      </div>
      
      <div className="orders-list">
        {displayOrders.map((order, index) => (
          <div key={index} className="order-item">
            <div className="order-info">
              <span className="order-id">{order.id}</span>
              <span className="order-customer">{order.customer}</span>
              <span className={`order-status ${getStatusColor(order.status)}`}>
                {getStatusIcon(order.status)}
                {order.status}
              </span>
            </div>
            <div className="order-meta">
              <span className="order-total">{order.total}</span>
              <span className="order-date">{order.date}</span>
              <button 
                className="view-btn"
                onClick={() => onView?.(order)}
              >
                <Eye size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .recent-orders {
          width: 100%;
        }
        .orders-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .orders-header h3 {
          font-size: 16px;
          font-weight: 600;
          color: #1a1a2e;
          margin: 0;
        }
        .orders-count {
          font-size: 12px;
          color: #6c757d;
          background: #f8f9fa;
          padding: 2px 12px;
          border-radius: 20px;
        }
        .orders-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .order-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          background: #f8f9fa;
          border-radius: 10px;
          transition: background 0.2s ease;
          flex-wrap: wrap;
          gap: 8px;
        }
        .order-item:hover {
          background: #f1f3f5;
        }
        .order-info {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .order-id {
          font-weight: 600;
          color: #1a1a2e;
          font-family: monospace;
          font-size: 13px;
        }
        .order-customer {
          font-size: 14px;
          color: #495057;
        }
        .order-status {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
        }
        .order-status.pending {
          background: rgba(245,158,11,0.12);
          color: #f59e0b;
        }
        .order-status.preparing {
          background: rgba(123,97,255,0.12);
          color: #7b61ff;
        }
        .order-status.shipped {
          background: rgba(58,123,213,0.12);
          color: #3a7bd5;
        }
        .order-status.delivered {
          background: rgba(34,197,94,0.12);
          color: #22c55e;
        }
        .order-status.cancelled {
          background: rgba(255,107,107,0.12);
          color: #ff6b6b;
        }
        .order-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }
        .order-total {
          font-weight: 600;
          color: #1a1a2e;
        }
        .order-date {
          font-size: 12px;
          color: #6c757d;
        }
        .view-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          background: transparent;
          border: none;
          color: #adb5bd;
          cursor: pointer;
          transition: color 0.2s ease;
        }
        .view-btn:hover {
          color: #3a7bd5;
        }
        .recent-orders-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          color: #adb5bd;
        }
        .recent-orders-empty .empty-icon {
          margin-bottom: 8px;
        }
        .recent-orders-empty p {
          margin: 0;
          font-size: 14px;
        }
        @media (max-width: 768px) {
          .order-item {
            flex-direction: column;
            align-items: flex-start;
          }
          .order-meta {
            width: 100%;
            justify-content: flex-start;
          }
        }
      `}</style>
    </div>
  );
}