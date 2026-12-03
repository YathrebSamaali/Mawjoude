// src/admin/components/shared/AdminToast.jsx
import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import '../../styles/admin-standard.css';

export default function AdminToast({
  type = 'info',
  message,
  duration = 4000,
  onClose,
  position = 'top-right'
}) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onClose?.(), 300);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose?.(), 300);
  };

  const icons = {
    success: <CheckCircle size={20} />,
    error: <XCircle size={20} />,
    warning: <AlertCircle size={20} />,
    info: <Info size={20} />
  };

  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
    'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2'
  };

  if (!isVisible) return null;

  return (
    <div className={`admin-toast admin-toast-${type} ${positionClasses[position] || positionClasses['top-right']}`}>
      <div className="admin-toast-icon">
        {icons[type] || icons.info}
      </div>
      <div className="admin-toast-content">
        {message}
      </div>
      <button
        className="admin-toast-close"
        onClick={handleClose}
        aria-label="Fermer"
      >
        <X size={16} />
      </button>
    </div>
  );
}
