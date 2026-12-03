// src/admin/components/common/AdminError.jsx
// Composant d'erreur standardisé pour les pages admin

import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function AdminError({ message, onRetry, title }) {
  const { t } = useTranslation();
  const defaultTitle = title || t('common.error');
  
  return (
    <div className="admin-error">
      <div className="admin-error-content">
        <AlertCircle size={48} className="admin-error-icon" />
        <h3 className="admin-error-title">{defaultTitle}</h3>
        <p className="admin-error-message">{message}</p>
        {onRetry && (
          <button className="admin-error-retry" onClick={onRetry}>
            <RefreshCw size={16} />
            {t('common.retry')}
          </button>
        )}
      </div>
    </div>
  );
}
