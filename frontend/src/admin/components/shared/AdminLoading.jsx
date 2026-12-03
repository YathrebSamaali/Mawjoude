// src/admin/components/common/AdminLoading.jsx
// Composant de chargement standardisé pour les pages admin

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';

export default function AdminLoading({ message, size = 'medium' }) {
  const { t } = useTranslation();
  const defaultMessage = message || t('common.loading');
  
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
  };

  return (
    <div className="admin-loading">
      <Loader2 className={`admin-loading-spinner ${sizeClasses[size]}`} />
      <p className="admin-loading-message">{defaultMessage}</p>
    </div>
  );
}
