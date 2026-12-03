// src/admin/components/shared/AdminActionButtons.jsx
// Composant réutilisable pour les boutons d'action standardisés dans les tableaux admin
import React, { memo } from 'react';
import { Eye, Edit, Trash2, RotateCcw } from 'lucide-react';
import './AdminActionButtons.css';

const AdminActionButtons = memo(function AdminActionButtons({
  onView,
  onEdit,
  onDelete,
  viewTooltip = 'Voir',
  editTooltip = 'Modifier',
  deleteTooltip = 'Supprimer',
  showView = true,
  showEdit = true,
  showDelete = true,
  showRestore = false,
  disabled = false,
  size = 'md', // sm, md, lg
  className = '',
  // Actions supplémentaires pour le menu déroulant
  onDuplicate,
  onToggleActive,
  onFeature,
  onExport,
  onDownload,
  onPrint,
  onReset,
  onHistory,
  onCopyLink,
  onArchive,
  onRestore,
  restoreTooltip = 'Restaurer',
  onShare,
  onFlag,
  onFavorite,
  onSettings,
  onComment,
  onSecure,
  onNotify,
  onTimestamp,
  onFileDownload,
  onFileUpload,
  onLock,
  onUnlock,
  onHide,
  onValidate,
  onCancel,
  onOpenExternal,
  // Configuration des actions supplémentaires
  showDuplicate = false,
  showToggleActive = false,
  showFeature = false,
  showExport = false,
  showDownload = false,
  showPrint = false,
  showReset = false,
  showHistory = false,
  showCopyLink = false,
  showArchive = false,
  showShare = false,
  showFlag = false,
  showFavorite = false,
  showSettings = false,
  showComment = false,
  showSecure = false,
  showNotify = false,
  showTimestamp = false,
  showFileDownload = false,
  showFileUpload = false,
  showLock = false,
  showUnlock = false,
  showHide = false,
  showValidate = false,
  showCancel = false,
  showOpenExternal = false,
  isActive = true,
  isFeatured = false,
  isArchived = false,
  isFavorite = false,
  isLocked = false,
  isHidden = false,
}) {
  const sizeClass = `action-buttons-${size}`;

  return (
    <div className={`admin-action-buttons ${sizeClass} ${className}`}>
      {showView && onView && (
        <button
          type="button"
          className="action-button action-view"
          onClick={onView}
          disabled={disabled}
          aria-label={viewTooltip}
          title={viewTooltip}
        >
          <Eye size={16} className="action-icon" />
        </button>
      )}
      
      {showEdit && onEdit && (
        <button
          type="button"
          className="action-button action-edit"
          onClick={onEdit}
          disabled={disabled}
          aria-label={editTooltip}
          title={editTooltip}
        >
          <Edit size={16} className="action-icon" />
        </button>
      )}
      
      {showDelete && onDelete && (
        <button
          type="button"
          className="action-button action-delete"
          onClick={onDelete}
          disabled={disabled}
          aria-label={deleteTooltip}
          title={deleteTooltip}
        >
          <Trash2 size={16} className="action-icon" />
        </button>
      )}

      {showRestore && onRestore && (
        <button
          type="button"
          className="action-button action-restore"
          onClick={onRestore}
          disabled={disabled}
          aria-label={restoreTooltip}
          title={restoreTooltip}
        >
          <RotateCcw size={16} className="action-icon" />
        </button>
      )}
    </div>
  );
});

export default AdminActionButtons;
