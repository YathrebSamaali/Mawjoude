// src/admin/components/widgets/QuickActions.jsx
import React from 'react';
import { PlusCircle, ShoppingBag, UserPlus, Package, FileText, Settings, Mail, Truck } from 'lucide-react';

export default function QuickActions({ 
  actions = [],
  className = '',
  columns = 3
}) {
  const defaultActions = [
    { label: 'Nouveau produit', icon: <Package size={20} />, onClick: () => {} },
    { label: 'Nouvelle commande', icon: <ShoppingBag size={20} />, onClick: () => {} },
    { label: 'Nouvel utilisateur', icon: <UserPlus size={20} />, onClick: () => {} },
    { label: 'Exporter rapport', icon: <FileText size={20} />, onClick: () => {} },
    { label: 'Paramètres', icon: <Settings size={20} />, onClick: () => {} },
    { label: 'Envoyer email', icon: <Mail size={20} />, onClick: () => {} },
  ];

  const displayActions = actions.length > 0 ? actions : defaultActions;

  return (
    <div className={`quick-actions ${className}`}>
      <div className="quick-actions-grid" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {displayActions.map((action, index) => (
          <button key={index} className="action-btn" onClick={action.onClick}>
            <span className="action-icon">{action.icon}</span>
            <span className="action-label">{action.label}</span>
          </button>
        ))}
      </div>

      <style>{`
        .quick-actions {
          width: 100%;
        }
        .quick-actions-grid {
          display: grid;
          gap: 12px;
        }
        .action-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 16px 12px;
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: inherit;
          text-align: center;
        }
        .action-btn:hover {
          background: #fff8f0;
          border-color: #f7971e;
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }
        .action-btn:active {
          transform: translateY(0);
        }
        .action-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: #fff;
          color: #f7971e;
          transition: all 0.2s ease;
        }
        .action-btn:hover .action-icon {
          background: #f7971e;
          color: #fff;
        }
        .action-label {
          font-size: 13px;
          font-weight: 500;
          color: #495057;
        }
        @media (max-width: 768px) {
          .quick-actions-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (max-width: 480px) {
          .quick-actions-grid {
            grid-template-columns: 1fr 1fr !important;
          }
          .action-btn {
            padding: 12px 8px;
          }
          .action-label {
            font-size: 12px;
          }
          .action-icon {
            width: 32px;
            height: 32px;
          }
        }
      `}</style>
    </div>
  );
}