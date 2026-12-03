// src/admin/components/shared/AdminConfirmDialog.jsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, X } from 'lucide-react';
import AdminButton from './AdminButton';

export default function AdminConfirmDialog({ 
  isOpen, 
  title,
  message,
  confirmText,
  cancelText,
  variant = 'danger',
  onConfirm, 
  onCancel,
  loading = false
}) {
  const { t } = useTranslation();
  
  const defaultTitle = title || t('common.confirmTitle');
  const defaultMessage = message || t('common.confirmMessage');
  const defaultConfirmText = confirmText || t('common.confirm');
  const defaultCancelText = cancelText || t('common.cancel');
  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      icon: 'bg-danger-50 text-danger',
      confirm: 'danger'
    },
    warning: {
      icon: 'bg-warning-50 text-warning',
      confirm: 'warning'
    },
    info: {
      icon: 'bg-info-50 text-info',
      confirm: 'primary'
    }
  };

  const styles = variantStyles[variant] || variantStyles.danger;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <div className={`flex items-center justify-center w-12 h-12 rounded-full flex-shrink-0 ${styles.icon}`}>
            <AlertTriangle size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900">{defaultTitle}</h3>
            <p className="text-sm text-gray-500 mt-1">{defaultMessage}</p>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label={t('common.close')}
          >
            <X size={20} />
          </button>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <AdminButton
            variant="ghost"
            size="md"
            onClick={onCancel}
            disabled={loading}
          >
            {defaultCancelText}
          </AdminButton>
          <AdminButton
            variant={styles.confirm}
            size="md"
            onClick={onConfirm}
            disabled={loading}
            loading={loading}
          >
            {defaultConfirmText}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}
