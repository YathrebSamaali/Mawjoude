// src/admin/components/common/AdminModal.jsx
// Composant de modal standardisé pour les pages admin

import React, { useEffect, useRef, memo } from 'react';
import { X } from 'lucide-react';

const AdminModal = memo(function AdminModal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'medium',
  showCloseButton = true,
}) {
  const modalRef = useRef(null);
  const previousActiveElement = useRef(null);

  // Gestion du focus trap
  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement;
      modalRef.current?.focus();
      
      // Empêcher le scroll du body
      document.body.style.overflow = 'hidden';
      
      // Focus trap
      const handleTab = (e) => {
        if (e.key !== 'Tab') return;
        
        const focusableElements = modalRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (!focusableElements?.length) return;
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      };
      
      document.addEventListener('keydown', handleTab);
      
      return () => {
        document.removeEventListener('keydown', handleTab);
        document.body.style.overflow = '';
        previousActiveElement.current?.focus();
      };
    }
  }, [isOpen]);

  // Gestion de la touche Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    small: 'max-w-md',
    medium: 'max-w-lg',
    large: 'max-w-2xl',
    xlarge: 'max-w-4xl',
  };

  return (
    <div 
      className="admin-modal-backdrop" 
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby={description ? 'modal-description' : undefined}
    >
      <div 
        ref={modalRef}
        className={`admin-modal ${sizeClasses[size]}`}
        onClick={(e) => e.stopPropagation()}
        role="document"
        tabIndex={-1}
      >
        <div className="admin-modal-header">
          <div className="admin-modal-header-content">
            <h3 id="modal-title" className="admin-modal-title">{title}</h3>
            {description && (
              <p id="modal-description" className="admin-modal-description">{description}</p>
            )}
          </div>
          {showCloseButton && (
            <button 
              className="admin-modal-close" 
              onClick={onClose}
              aria-label="Fermer la modale"
            >
              <X size={20} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="admin-modal-body">
          {children}
        </div>
      </div>
    </div>
  );
});

export default AdminModal;
