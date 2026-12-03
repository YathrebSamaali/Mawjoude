// src/admin/pages/Reviews/Reviews.jsx
import React, { useEffect, useState } from "react";
import {
  MessageCircle,
  Star,
  ThumbsUp,
  Flag,
  Search,
  Eye,
  CheckCircle,
  X,
  XCircle,
  Clock,
  User,
  Calendar,
  Award,
  TrendingUp,
  Package,
  MoreVertical,
  Trash2,
  Edit,
  AlertTriangle,
  RefreshCw,
  Download,
} from "lucide-react";
import { useToast } from '../../../shared/contexts/ToastContext';
import adminService from "../../../services/adminService";
import { downloadCsv } from "../../utils/tableActions";
import AdminHeader from "../../components/shared/AdminHeader";
import AdminToolbar from "../../components/shared/AdminToolbar";
import AdminFilterButton from "../../components/shared/AdminFilterButton";
import AdminFilterPanel from "../../components/shared/AdminFilterPanel";
import AdminTable from "../../components/shared/AdminTable";
import AdminLoading from "../../components/shared/AdminLoading";
import AdminError from "../../components/shared/AdminError";
import AdminPagination from "../../components/shared/AdminPagination";
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminNotes from '../../components/shared/AdminNotes';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import useReviews from '../../hooks/reviews/useReviews';
import "./Reviews.css";

export default function Reviews() {
  const {
    filterStatus,
    setFilterStatus,
    filterRating,
    setFilterRating,
    searchTerm,
    setSearchTerm,
    reviews,
    setReviews,
    loading,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    feedback,
    setFeedback,
    showFilters,
    toggleFilters,
    filteredReviews,
    pagination,
    loadReviews,
  } = useReviews();

  const [sortBy, setSortBy] = useState("date");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingReview, setPendingReview] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const { toast } = useToast();

  const handleApproveReview = async (reviewId) => {
    try {
      await adminService.approveReview(reviewId);
      setReviews((prev) =>
        prev.map((review) =>
          review.id === reviewId ? { ...review, status: "Approuvé" } : review,
        ),
      );
      toast("Avis approuvé avec succès", "success");
    } catch (error) {
      toast(
        error.message || "Échec de l’approbation.",
        "error",
      );
    }
  };

  const handleRejectReview = async (reviewId) => {
    try {
      await adminService.rejectReview(reviewId);
      setReviews((prev) =>
        prev.map((review) =>
          review.id === reviewId ? { ...review, status: "Rejeté" } : review,
        ),
      );
      toast("Avis rejeté avec succès", "success");
    } catch (error) {
      toast(
        error.message || "Échec du rejet.",
        "error",
      );
    }
  };

  const handleDeleteReview = (review) => {
    setPendingReview(review);
    setConfirmOpen(true);
  };

  const confirmDeleteReview = async () => {
    if (!pendingReview) return;

    try {
      setConfirmLoading(true);
      await adminService.deleteReview(pendingReview.id);
      setReviews((prev) =>
        prev.filter((review) => review.id !== pendingReview.id),
      );
      toast("Avis supprimé avec succès", "success");
    } catch (error) {
      toast(
        error.message || "Échec de la suppression.",
        "error",
      );
    } finally {
      setConfirmLoading(false);
      setConfirmOpen(false);
      setPendingReview(null);
    }
  };

  const handleViewReview = (review) => {
    setSelectedReview(review);
  };

  const getAvatarColor = (name) => {
    if (!name) return "#6c757d";
    let hash = 0;
    for (let i = 0; i < name.length; i += 1) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const avatarColors = [
      "#f7971e",
      "#24eddc",
      "#fb0b0b",
      "#f47575",
      "#ffa845",
      "#46ffc4",
      "#bfbcf6",
      "#eb76c4",
      "#6af163",
      "#d3eb38",
      "#83e1f9",
      "#9333ea",
    ];
    return avatarColors[Math.abs(hash) % avatarColors.length];
  };

  const lightenColor = (hex, percent) => {
    const normalized = hex.replace("#", "");
    const value =
      normalized.length === 3
        ? normalized
            .split("")
            .map((char) => char + char)
            .join("")
        : normalized;
    const number = parseInt(value, 16);

    let red = (number >> 16) & 255;
    let green = (number >> 8) & 255;
    let blue = number & 255;

    const step = percent / 100;
    red = Math.round(red + (255 - red) * step);
    green = Math.round(green + (255 - green) * step);
    blue = Math.round(blue + (255 - blue) * step);

    return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
  };

  const getAvatarStyle = (name) => {
    const baseColor = getAvatarColor(name);
    const highlightColor = lightenColor(baseColor, 18);
    return {
      background: `linear-gradient(135deg, ${baseColor} 0%, ${highlightColor} 100%)`,
    };
  };

  const getInitials = (name) => {
    if (!name) return "?";
    const parts = String(name).trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  // toggleFilters est déjà fourni par useReviews

  const handleExport = (format) => {
    const rows = filteredReviews.map((review) => ({
      product: review.product,
      author: review.author,
      rating: review.rating,
      comment: review.comment,
      status: review.status,
      date: review.date,
    }));

    const headers = [
      { key: "product", label: "Produit" },
      { key: "author", label: "Client" },
      { key: "rating", label: "Note" },
      { key: "comment", label: "Avis" },
      { key: "status", label: "Statut" },
      { key: "date", label: "Date" },
    ];

    if (format === 'csv') {
      downloadCsv("avis.csv", rows, headers);
    } else if (format === 'excel') {
      const { downloadExcel } = require('../../utils/tableActions');
      downloadExcel('avis.xls', rows, headers, 'Avis');
    } else if (format === 'json') {
      const { downloadJson } = require('../../utils/tableActions');
      downloadJson('avis.json', rows);
    } else if (format === 'pdf') {
      console.log('PDF export not yet implemented');
    }
  };

  const refreshReviews = () => {
    toast('Liste des avis rafraîchie avec succès', 'success');
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const activeFilterCount = [
    filterStatus !== "all" ? 1 : 0,
    filterRating !== "all" ? 1 : 0,
  ].reduce((sum, value) => sum + value, 0);

  const getStatusBadge = (status) => {
    const badges = {
      Approuvé: {
        className: "status-approved",
        icon: <CheckCircle size={12} />,
      },
      "En attente": { className: "status-pending", icon: <Clock size={12} /> },
      Signalé: { className: "status-reported", icon: <Flag size={12} /> },
      Rejeté: { className: "status-rejected", icon: <XCircle size={12} /> },
    };
    const badge = badges[status] || badges["En attente"];
    return (
      <span className={`status-badge ${badge.className}`}>
        {badge.icon}
        {status}
      </span>
    );
  };

  const getRatingStars = (rating) => {
    return (
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={star <= rating ? "star-filled" : "star-empty"}
          />
        ))}
        <span className="rating-value">{rating}.0</span>
      </div>
    );
  };

  return (
    <div className="reviews-page">
      {/* ===== HEADER ===== */}
      <AdminHeader
        title="Avis"
        description="Modérez les avis clients et suivez le retour utilisateur"
        icon={MessageCircle}
        actions={[
          {
            label: "Actualiser",
            icon: <RefreshCw size={16} />,
            onClick: refreshReviews,
            className: "btn-export",
          },
          <AdminExportDropdown
            key="export"
            onExport={handleExport}
            formats={['csv', 'excel', 'json', 'pdf']}
          />,
        ]}
      />

      {/* Notes Section */}
      <AdminNotes
        warning="Supprimez uniquement les avis inappropriés ou contraires aux règles de la plateforme afin de préserver la crédibilité des évaluations."
        variant="warning"
      />

      {feedback.message && (
        <div className={`feedback-banner ${feedback.type}`}>
          {feedback.message}
        </div>
      )}

      {loading && <AdminLoading message="Chargement des avis..." />}

      <AdminConfirmDialog
        isOpen={confirmOpen}
        title="Supprimer l'avis"
        message={`Êtes-vous sûr de vouloir supprimer l'avis de "${pendingReview?.author || "ce client"}" ?`}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
        onConfirm={confirmDeleteReview}
        onCancel={() => {
          setConfirmOpen(false);
          setPendingReview(null);
        }}
        loading={confirmLoading}
      />

      {/* Toolbar */}
      <AdminToolbar
        searchPlaceholder="Rechercher par produit ou client..."
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterButton={
          <AdminFilterButton
            activeFilterCount={
              (filterStatus !== "all" ? 1 : 0) +
              (filterRating !== "all" ? 1 : 0)
            }
            onClick={() => setShowFilterPanel(true)}
            isActive={filterStatus !== "all" || filterRating !== "all"}
          />
        }
        sortOptions={[
          { value: "date", label: "Date (récent)" },
          { value: "date_desc", label: "Date (ancien)" },
          { value: "rating", label: "Note (élevée)" },
          { value: "rating_desc", label: "Note (basse)" },
          { value: "status", label: "Statut" },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        rightContent={
          <div className="pagination-info">
            <span>{filteredReviews.length} avis</span>
          </div>
        }
      />

      <AdminFilterPanel
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        onApply={(values) => {
          if (values.status) setFilterStatus(values.status);
          if (values.rating) setFilterRating(values.rating);
        }}
        onReset={() => {
          setFilterStatus("all");
          setFilterRating("all");
        }}
        filters={[
          {
            key: 'status',
            label: 'Statut',
            type: 'select',
            options: [
              { value: 'all', label: 'Tous les statuts' },
              { value: 'Approuvé', label: 'Approuvés' },
              { value: 'En attente', label: 'En attente' },
              { value: 'Rejeté', label: 'Rejetés' }
            ],
            placeholder: 'Tous les statuts'
          },
          {
            key: 'rating',
            label: 'Note',
            type: 'select',
            options: [
              { value: 'all', label: 'Toutes les notes' },
              { value: '5', label: '5 étoiles' },
              { value: '4', label: '4 étoiles' },
              { value: '3', label: '3 étoiles' },
              { value: '2', label: '2 étoiles' },
              { value: '1', label: '1 étoile' }
            ],
            placeholder: 'Toutes les notes'
          }
        ]}
        title="Filtrer les avis"
      />

      {/* Table */}
      <div className="reviews-table-card">
        {/* Table */}
        <AdminTable
          columns={[
            {
              key: "author",
              label: "Client / Produit",
              sortable: false,
              render: (value, row) => (
                <div className="review-cell">
                  <div
                    className="review-avatar"
                    style={getAvatarStyle(row.author)}
                  >
                    {getInitials(row.author)}
                  </div>
                  <div className="review-info">
                    <p className="review-author">{row.author}</p>
                    <span className="review-product">{row.product}</span>
                  </div>
                </div>
              ),
            },
            {
              key: "rating",
              label: "Note",
              sortable: true,
              render: (value) => getRatingStars(value),
            },
            {
              key: "comment",
              label: "Avis",
              sortable: false,
              render: (value, row) => (
                <div className="review-comment">
                  <p className="comment-text">{row.comment}</p>
                  <span className="comment-helpful">
                    👍 {row.helpful} utile
                  </span>
                </div>
              ),
            },
            {
              key: "status",
              label: "Statut",
              sortable: true,
              render: (value) => getStatusBadge(value),
            },
            {
              key: "date",
              label: "Date",
              sortable: true,
              render: (value) => <span className="review-date">{value}</span>,
            },
          ]}
          data={pagination.items}
          sortField={null}
          sortDirection="asc"
          onSort={() => {}}
          actions={[
            {
              label: "Voir",
              icon: <Eye size={16} />,
              onClick: handleViewReview,
              className: "view",
            },
            {
              label: "Approuver",
              icon: <CheckCircle size={16} />,
              onClick: (row) => handleApproveReview(row.id),
              className: "approve",
            },
            {
              label: "Rejeter",
              icon: <XCircle size={16} />,
              onClick: (row) => handleRejectReview(row.id),
              className: "reject",
            },
            {
              label: "Supprimer",
              icon: <Trash2 size={16} />,
              onClick: (row) => handleDeleteReview(row),
              className: "delete",
            },
          ]}
          emptyMessage="Aucun avis à afficher"
          emptyIcon="star"
        />

        {/* ===== PAGINATION ===== */}
        {!loading && (
          <div className="custom-pagination">
            <div className="page-size-selector">
              <label htmlFor="page-size">Afficher</label>
              <select
                id="page-size"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
              <span>{pageSize} / page</span>
            </div>
            {pagination.totalPages > 1 && (
              <AdminPagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={setCurrentPage}
                totalItems={filteredReviews.length}
                pageSize={pageSize}
                showInfo
              />
            )}
          </div>
        )}
      </div>
      {selectedReview && (
        <>
          <div
            className="drawer-backdrop"
            onClick={() => setSelectedReview(null)}
          />
          <aside
            className="subcategory-drawer review-detail-drawer"
            role="dialog"
            aria-label="Détails de l'avis"
          >
            <div className="drawer-header">
              <div>
                <h3>Détails de l'avis</h3>
                <p>
                  {selectedReview.product} • {selectedReview.author}
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSelectedReview(null)}
                aria-label="Fermer le panneau"
              >
                <X size={16} />
              </button>
            </div>

            <div className="review-detail-drawer-body">
              <section className="drawer-surface">
                <div className="drawer-card-header">
                  <div>
                    <span className="eyebrow">Informations de l'avis</span>
                    <h4>{selectedReview.product}</h4>
                  </div>
                  <div className="drawer-status-stack">
                    {getStatusBadge(selectedReview.status)}
                    <span className="rating-pill">
                      {getRatingStars(selectedReview.rating)}
                    </span>
                  </div>
                </div>

                <div className="drawer-grid">
                  <div className="drawer-section-card">
                    <div className="section-title">
                      <User size={16} />
                      <span>Client</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row">
                        <span>Nom</span>
                        <strong>{selectedReview.author}</strong>
                      </div>
                      <div className="detail-row">
                        <span>Email</span>
                        <strong>{selectedReview.raw?.userEmail || "—"}</strong>
                      </div>
                      <div className="detail-row">
                        <span>ID client</span>
                        <strong>{selectedReview.raw?.userId ?? "—"}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="drawer-section-card">
                    <div className="section-title">
                      <Package size={16} />
                      <span>Produit</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row">
                        <span>Nom</span>
                        <strong>{selectedReview.product}</strong>
                      </div>
                      <div className="detail-row">
                        <span>ID produit</span>
                        <strong>{selectedReview.raw?.productId ?? "—"}</strong>
                      </div>
                      <div className="detail-row">
                        <span>Référence</span>
                        <strong>{selectedReview.raw?.productSku || "—"}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="drawer-section-card full-width">
                    <div className="section-title">
                      <MessageCircle size={16} />
                      <span>Commentaire</span>
                    </div>
                    <p className="review-detail-text">
                      {selectedReview.comment}
                    </p>
                  </div>

                  <div className="drawer-section-card">
                    <div className="section-title">
                      <Calendar size={16} />
                      <span>Détails</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row">
                        <span>Date</span>
                        <strong>{selectedReview.date}</strong>
                      </div>
                      <div className="detail-row">
                        <span>Approuvé</span>
                        <strong>
                          {selectedReview.raw?.approved ? "Oui" : "Non"}
                        </strong>
                      </div>
                      <div className="detail-row">
                        <span>Signalé</span>
                        <strong>
                          {selectedReview.raw?.reported ? "Oui" : "Non"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="drawer-section-card">
                    <div className="section-title">
                      <TrendingUp size={16} />
                      <span>Engagement</span>
                    </div>
                    <div className="detail-list">
                      <div className="detail-row">
                        <span>Utile</span>
                        <strong>
                          {selectedReview.raw?.helpful ??
                            selectedReview.helpful}
                        </strong>
                      </div>
                      <div className="detail-row">
                        <span>Réponses</span>
                        <strong>{selectedReview.raw?.responses ?? "—"}</strong>
                      </div>
                      <div className="detail-row">
                        <span>Source</span>
                        <strong>{selectedReview.raw?.source || "—"}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
