// src/admin/pages/Products/ProductActions.jsx
import React, { useState } from 'react';
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import { 
  Edit, Trash2, Copy, Eye, Download,
  MoreVertical, CheckCircle,
  XCircle, AlertCircle, PlusCircle,
  Archive, RefreshCw, Star
} from 'lucide-react';

export default function ProductActions({ 
  product,
  onEdit,
  onDelete,
  onDuplicate,
  onView,
  onArchive,
  onToggleStatus,
  className = ''
}) {
  const [showMore, setShowMore] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  if (!product) {
    return (
      <div className="product-actions-empty">
        <p>Aucun produit sélectionné</p>
      </div>
    );
  }

  // Actions principales
  const mainActions = [
    {
      id: 'edit',
      label: 'Modifier',
      icon: <Edit size={18} />,
      onClick: () => onEdit?.(product),
      color: 'primary'
    },
    {
      id: 'duplicate',
      label: 'Dupliquer',
      icon: <Copy size={18} />,
      onClick: () => onDuplicate?.(product),
      color: 'secondary'
    },
    {
      id: 'view',
      label: 'Voir en boutique',
      icon: <Eye size={18} />,
      onClick: () => onView?.(product),
      color: 'secondary'
    },
  ];

  // Actions secondaires
  const secondaryActions = [
    {
      id: 'toggle-status',
      label: product?.status === 'Actif' ? 'Désactiver' : 'Activer',
      icon: product?.status === 'Actif' ? <XCircle size={16} /> : <CheckCircle size={16} />,
      onClick: () => onToggleStatus?.(product),
      color: product?.status === 'Actif' ? 'danger' : 'success'
    },
    {
      id: 'archive',
      label: 'Archiver',
      icon: <Archive size={16} />,
      onClick: () => onArchive?.(product),
      color: 'secondary'
    },
    {
      id: 'export',
      label: 'Exporter',
      icon: <Download size={16} />,
      onClick: () => console.log('Exporter produit', product.id),
      color: 'secondary'
    },
    {
      id: 'delete',
      label: 'Supprimer',
      icon: <Trash2 size={16} />,
      onClick: () => {
        setPendingDelete(product);
        setConfirmOpen(true);
      },
      color: 'danger'
    },
  ];

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    onDelete?.(pendingDelete);
    setConfirmOpen(false);
    setPendingDelete(null);
  };

  return (
    <div className={`product-actions-wrapper ${className}`}>
      {/* ===== STATUT ===== */}
      <div className="product-status-section">
        <div className="status-indicator">
          <span className={`status-dot ${product.status === 'Actif' ? 'active' : 'inactive'}`} />
          <span className="status-label">{product.status}</span>
        </div>
        <div className="stock-indicator">
          <span className={`stock-dot ${product.stock === 0 ? 'out-of-stock' : product.maxStock && product.stock > product.maxStock ? 'over-stock' : 'in-stock'}`} />
          <span className="stock-label">
            {product.stock === 0 ? 'Rupture' : product.maxStock && product.stock > product.maxStock ? 'Surstock' : `${product.stock} en stock`}
          </span>
        </div>
      </div>

      {/* ===== ACTIONS PRINCIPALES ===== */}
      <div className="actions-grid">
        {mainActions.map((action) => (
          <button
            key={action.id}
            className={`action-btn ${action.color}`}
            onClick={action.onClick}
            title={action.label}
          >
            <span className="action-icon">{action.icon}</span>
            <span className="action-label">{action.label}</span>
          </button>
        ))}

        {/* Bouton Plus */}
        <button
          className="action-btn secondary more-btn"
          onClick={() => setShowMore(!showMore)}
        >
          <MoreVertical size={18} />
          <span className="action-label">Plus</span>
        </button>
      </div>

      {/* ===== ACTIONS SECONDAIRES ===== */}
      {showMore && (
        <div className="secondary-actions">
          <div className="secondary-actions-grid">
            {secondaryActions.map((action) => (
              <button
                key={action.id}
                className={`secondary-action-btn ${action.color}`}
                onClick={() => {
                  action.onClick();
                  setShowMore(false);
                }}
              >
                <span className="action-icon">{action.icon}</span>
                <span className="action-label">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ===== STATISTIQUES RAPIDES ===== */}
      <div className="product-quick-stats">
        <div className="quick-stat">
          <span>{product.sales || 0} vendus</span>
        </div>
        <div className="quick-stat">
          <Star size={14} className="gold" />
          <span>{product.rating || 0}</span>
        </div>
        <div className="quick-stat">
          <span>{product.views || 0} vues</span>
        </div>
      </div>

      <AdminConfirmDialog
        isOpen={confirmOpen}
        title="Supprimer le produit"
        message={`Êtes-vous sûr de vouloir supprimer ${pendingDelete?.name || 'ce produit'} ?`}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmOpen(false);
          setPendingDelete(null);
        }}
      />

      {/* ===== STYLES ===== */}
      <style>{`
        .product-actions-wrapper {
          background: #fff;
          border-radius: 12px;
          border: 1px solid #e9ecef;
          padding: 16px 20px;
          transition: all 0.2s ease;
          max-width: 500px;
          margin: 16px auto;
        }

        .product-actions-wrapper:hover {
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
        }

        .product-actions-empty {
          padding: 20px;
          text-align: center;
          color: #6c757d;
        }

        /* ===== STATUS ===== */
        .product-status-section {
          display: flex;
          gap: 16px;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 1px solid #f1f3f5;
        }

        .status-indicator,
        .stock-indicator {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }

        .status-dot.active {
          background: #22c55e;
        }

        .status-dot.inactive {
          background: #ff6b6b;
        }

        .stock-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }

        .stock-dot.in-stock {
          background: #22c55e;
        }

        .stock-dot.out-of-stock {
          background: #ff6b6b;
        }

        .stock-dot.over-stock {
          background: #3b82f6;
        }

        .status-label,
        .stock-label {
          color: #495057;
        }

        /* ===== ACTIONS GRID ===== */
        .actions-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
        }

        .action-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          padding: 10px 8px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: inherit;
          background: #f8f9fa;
          color: #495057;
        }

        .action-btn:hover {
          transform: translateY(-2px);
        }

        .action-btn .action-icon {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .action-btn .action-label {
          font-size: 11px;
          font-weight: 500;
        }

        .action-btn.primary {
          background: linear-gradient(135deg, #f7971e, #ffd200);
          color: #1a1a2e;
        }

        .action-btn.primary:hover {
          box-shadow: 0 4px 15px rgba(247, 151, 30, 0.3);
        }

        .action-btn.secondary {
          background: #f8f9fa;
          color: #495057;
        }

        .action-btn.secondary:hover {
          background: #f1f3f5;
        }

        .action-btn.danger {
          background: #fff5f5;
          color: #ff6b6b;
        }

        .action-btn.danger:hover {
          background: #ff6b6b;
          color: #fff;
        }

        .action-btn.success {
          background: #f0fdf4;
          color: #22c55e;
        }

        .action-btn.success:hover {
          background: #22c55e;
          color: #fff;
        }

        .action-btn.more-btn {
          background: #f8f9fa;
          color: #6c757d;
        }

        .action-btn.more-btn:hover {
          background: #e9ecef;
        }

        /* ===== SECONDARY ACTIONS ===== */
        .secondary-actions {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #f1f3f5;
          animation: slideDown 0.2s ease-out;
        }

        .secondary-actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          gap: 6px;
        }

        .secondary-action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: inherit;
          background: #f8f9fa;
          color: #495057;
          font-size: 13px;
        }

        .secondary-action-btn:hover {
          background: #f1f3f5;
        }

        .secondary-action-btn .action-icon {
          display: flex;
          align-items: center;
        }

        .secondary-action-btn.danger {
          color: #ff6b6b;
        }

        .secondary-action-btn.danger:hover {
          background: #fff5f5;
        }

        .secondary-action-btn.success {
          color: #22c55e;
        }

        .secondary-action-btn.success:hover {
          background: #f0fdf4;
        }

        /* ===== QUICK STATS ===== */
        .product-quick-stats {
          display: flex;
          gap: 16px;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #f1f3f5;
          flex-wrap: wrap;
        }

        .quick-stat {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: #6c757d;
        }

        .quick-stat .gold {
          color: #f59e0b;
        }

        .quick-stat .green {
          color: #22c55e;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 768px) {
          .actions-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .secondary-actions-grid {
            grid-template-columns: 1fr 1fr;
          }

          .product-status-section {
            flex-wrap: wrap;
          }

          .product-quick-stats {
            justify-content: space-between;
          }
        }

        @media (max-width: 480px) {
          .actions-grid {
            grid-template-columns: 1fr 1fr;
          }

          .secondary-actions-grid {
            grid-template-columns: 1fr;
          }

          .action-btn {
            padding: 8px 6px;
          }

          .action-btn .action-label {
            font-size: 10px;
          }
        }
      `}</style>
    </div>
  );
}