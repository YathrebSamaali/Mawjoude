// src/admin/components/widgets/ActivityTimeline.jsx
import React from 'react';
import { Clock, ShoppingBag, User, DollarSign, Star, Package, Truck } from 'lucide-react';

export default function ActivityTimeline({ 
  activities = [],
  limit = 5,
  showAll = false,
  className = ''
}) {
  const getIcon = (type) => {
    const icons = {
      order: <ShoppingBag size={16} />,
      user: <User size={16} />,
      payment: <DollarSign size={16} />,
      review: <Star size={16} />,
      product: <Package size={16} />,
      shipping: <Truck size={16} />,
    };
    return icons[type] || <Clock size={16} />;
  };

  const getColor = (type) => {
    const colors = {
      order: 'blue',
      user: 'purple',
      payment: 'gold',
      review: 'amber',
      product: 'emerald',
      shipping: 'indigo',
    };
    return colors[type] || 'gray';
  };

  const displayActivities = showAll ? activities : activities.slice(0, limit);

  if (activities.length === 0) {
    return (
      <div className="activity-empty">
        <Clock size={24} className="empty-icon" />
        <p>Aucune activité récente</p>
      </div>
    );
  }

  return (
    <div className={`activity-timeline ${className}`}>
      {displayActivities.map((activity, index) => (
        <div key={index} className="activity-item">
          <div className={`activity-icon ${getColor(activity.type)}`}>
            {getIcon(activity.type)}
          </div>
          <div className="activity-content">
            <p className="activity-title">{activity.title}</p>
            {activity.detail && (
              <span className="activity-detail">{activity.detail}</span>
            )}
            <span className="activity-time">{activity.time}</span>
          </div>
        </div>
      ))}
      
      <style>{`
        .activity-timeline {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .activity-item {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 12px 16px;
          border-radius: 10px;
          transition: background 0.2s ease;
          cursor: pointer;
        }
        .activity-item:hover {
          background: #f8f9fa;
        }
        .activity-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .activity-icon.blue {
          background: rgba(58,123,213,0.12);
          color: #3a7bd5;
        }
        .activity-icon.purple {
          background: rgba(123,97,255,0.12);
          color: #7b61ff;
        }
        .activity-icon.gold {
          background: rgba(247,151,30,0.12);
          color: #f7971e;
        }
        .activity-icon.amber {
          background: rgba(245,158,11,0.12);
          color: #f59e0b;
        }
        .activity-icon.emerald {
          background: rgba(34,197,94,0.12);
          color: #22c55e;
        }
        .activity-icon.indigo {
          background: rgba(99,102,241,0.12);
          color: #6366f1;
        }
        .activity-icon.gray {
          background: rgba(108,117,125,0.12);
          color: #6c757d;
        }
        .activity-content {
          flex: 1;
          min-width: 0;
        }
        .activity-title {
          margin: 0;
          font-size: 14px;
          font-weight: 500;
          color: #1a1a2e;
        }
        .activity-detail {
          font-size: 13px;
          color: #6c757d;
          display: block;
        }
        .activity-time {
          font-size: 11px;
          color: #adb5bd;
          display: block;
          margin-top: 2px;
        }
        .activity-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          color: #adb5bd;
        }
        .activity-empty .empty-icon {
          margin-bottom: 8px;
        }
        .activity-empty p {
          margin: 0;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
}