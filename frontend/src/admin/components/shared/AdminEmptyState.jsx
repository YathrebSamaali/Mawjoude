// src/admin/components/shared/AdminEmptyState.jsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Package, Tag, Users, ShoppingCart, Star, Box, PlusCircle, Ticket, ShoppingBag, Gift, Bell } from 'lucide-react';
import './AdminEmptyState.css';

const AdminEmptyState = ({ 
  icon = 'package',
  title,
  message,
  actionLabel = null,
  onAction = null,
  className = ''
}) => {
  const { t } = useTranslation();
  
  const defaultTitle = title || t('common.noDataFound');
  const defaultMessage = message || t('common.addFirstElement');
  const getIcon = () => {
    const iconProps = { size: 48, className: 'empty-state-icon' };
    switch (icon) {
      case 'package':
        return <Package {...iconProps} />;
      case 'tag':
        return <Tag {...iconProps} />;
      case 'users':
        return <Users {...iconProps} />;
      case 'shopping':
        return <ShoppingBag {...iconProps} />;
      case 'star':
        return <Star {...iconProps} />;
      case 'box':
        return <Box {...iconProps} />;
      case 'ticket':
        return <Ticket {...iconProps} />;
      case 'gift':
        return <Gift {...iconProps} />;
      case 'bell':
        return <Bell {...iconProps} />;
      default:
        return <Package {...iconProps} />;
    }
  };

  return (
    <div className={`admin-empty-state ${className}`}>
      <div className="empty-state-icon-wrapper">
        {getIcon()}
      </div>
      <div className="empty-state-content">
        <h3 className="empty-state-title">{defaultTitle}</h3>
        <p className="empty-state-message">{defaultMessage}</p>
        {actionLabel && onAction && (
          <button className="empty-state-action" onClick={onAction}>
            <PlusCircle size={16} />
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export default AdminEmptyState;