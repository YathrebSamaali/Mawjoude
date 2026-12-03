// src/admin/pages/Products/ProductDetail.jsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  Package,
  ShoppingBag,
  Star,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  TrendingUp,
  Clock,
  Truck,
  Tag,
  Calendar,
  Box,
  BarChart3,
  Zap,
  AlertTriangle,
  Archive,
  RefreshCw,
  Percent,
  Target,
  Activity,
  Database,
  PieChart,
  ClipboardList,
  MapPin,
  Weight,
  Ruler,
  Shield,
  Image as ImageIcon,
  Gift,
  CalendarDays,
  BadgePercent,
  PlusCircle,
} from 'lucide-react';
import AdminModal from '../../components/shared/AdminModal';
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import AdminStockBadge from '../../components/shared/AdminStockBadge';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import adminService from '../../../services/adminService';
import { formatCurrency } from '../../utils/adminFormatters';
import { API_BASE_URL } from '../../../shared/config/api';
import { useProductImages } from '../../hooks/products/useProductImages';
import { getAllProductImages, normalizeImageUrl } from '../../../shared/utils/imageUtils';

export default function ProductDetail({ product: initialProduct, categoryTree = [] }) {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const fileInputRef = React.useRef(null);
  const [product, setProduct] = useState(initialProduct || null);
  const [loading, setLoading] = useState(!initialProduct);
  const [confirmingImage, setConfirmingImage] = useState(null);

  const {
    images: productImages,
    selectedImageIndex,
    selectImage,
    uploadImage,
    deleteImage,
  } = useProductImages(product?.id, { autoLoad: true });

  useEffect(() => {
    const loadProduct = async () => {
      if (initialProduct) {
        setProduct(initialProduct);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const response = await adminService.getProducts(0, 100);
        const firstProduct = response?.items?.[0];
        setProduct(firstProduct || null);
      } catch (error) {
        console.error('Failed to load product detail', error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [initialProduct]);

  const normalizedProduct = useMemo(() => {
    if (!product) return null;

    const imagesFromProduct = getAllProductImages(product);
    const imagesFromService = Array.isArray(productImages)
      ? productImages.map((img) => normalizeImageUrl(img?.imageUrl)).filter(Boolean)
      : [];

    const resolveUrl = (url) => {
      if (!url) return null;
      if (/^https?:\/\//i.test(url)) return url;
      const base = API_BASE_URL;
      return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    const images =
      imagesFromService.length > 0
        ? imagesFromService.map(resolveUrl)
        : imagesFromProduct.map(resolveUrl);

    const specifications = Array.isArray(product.specifications)
      ? product.specifications.map((spec) => ({
          label: spec?.specKey || spec?.name || 'Détail',
          value: spec?.specValue || spec?.value || '—',
        }))
      : [];

    const parseNumericValue = (value) => {
      if (typeof value === 'number' && Number.isFinite(value)) return value;
      if (typeof value === 'string') {
        const cleaned = value.replace(/[^0-9.,-]/g, '').replace(',', '.');
        const parsed = Number(cleaned);
        return Number.isFinite(parsed) ? parsed : null;
      }
      return null;
    };

    const resolvedPriceValue = product.priceValue ?? parseNumericValue(product.price) ?? parseNumericValue(product.priceValue) ?? 0;
    const resolvedPromotionPriceValue = product.promotionPriceValue ?? parseNumericValue(product.promotionPrice) ?? parseNumericValue(product.promotionPriceValue);
    const hasPromotion = resolvedPromotionPriceValue != null && resolvedPromotionPriceValue > 0 && resolvedPromotionPriceValue < resolvedPriceValue;
    const formattedPrice = hasPromotion ? formatCurrency(resolvedPromotionPriceValue) : formatCurrency(resolvedPriceValue);
    const formattedOriginalPrice = hasPromotion ? formatCurrency(resolvedPriceValue) : null;
    const discount = hasPromotion
      ? `${Math.round(((resolvedPriceValue - resolvedPromotionPriceValue) / resolvedPriceValue) * 100)}%`
      : null;

    return {
      ...product,
      id: product.id,
      name: product.name || 'Produit sans nom',
      description: product.description || product.shortDescription || 'Aucune description disponible.',
      category: product.category || 'Électronique',
      subcategory: product.subcategory || 'Accessoires',
      brand: product.brand || 'Marque inconnue',
      price: formattedPrice,
      originalPrice: formattedOriginalPrice,
      discount,
      stock: product.stock ?? 0,
      minStock: 5,
      maxStock: Math.max(product.stock ?? 0, 20),
      status: product.isAvailable ? 'Actif' : 'Inactif',
      rating: product.ratingAvg ?? 0,
      reviews: product.ratingCount ?? 0,
      sales: product.sales ?? 0,
      views: product.views ?? 0,
      weight: product.weight || '2.5 kg',
      dimensions: product.dimensions || '30 x 20 x 15 cm',
      color: product.color || '—',
      sku: product.sku || `SKU-${product.id}`,
      supplier: product.supplier || 'Fournisseur standard',
      location: product.location || 'Entrepôt principal - Aisle 4',
      createdAt: product.createdAt ? new Date(product.createdAt).toLocaleDateString('fr-FR') : '—',
      updatedAt: product.updatedAt ? new Date(product.updatedAt).toLocaleDateString('fr-FR') : '—',
      tags: Array.isArray(product.tags) ? product.tags : ['populaire', 'nouveauté'],
      images: images.length > 0 ? images : ['/assets/images/img2.jpg'],
      specifications,
      variants: Array.isArray(product.variants) ? product.variants : [],
      relatedProducts: Array.isArray(product.relatedProducts) ? product.relatedProducts : [],
      // Données enrichies
      conversionRate: 3.8,
      returnRate: 1.2,
      avgOrderValue: 89.99,
      reorderPoint: 15,
      leadTime: '3-5 jours',
      supplierRating: 4.5,
      lastRestock: '15/06/2024',
      nextRestock: '30/07/2024',
      imagesCount: images.length,
      videosCount: 1,
      documentsCount: 2,
      // Promotions
      promoActive: product.promoActive ?? true,
      promoCode: product.promoCode || 'SUMMER24',
      promoStart: product.promoStart || '01/07/2024',
      promoEnd: product.promoEnd || '31/08/2024',
      promoDescription: product.promoDescription || 'Réduction d\'été sur toute la collection',
      promoType: product.promoType || 'Pourcentage',
      promoValue: product.promoValue || '20%',
    };
  }, [product, productImages]);

  const currentProduct = normalizedProduct || product;

  // Determine if category is parent or subcategory
  const getCategoryDisplay = () => {
    if (!currentProduct.category || !categoryTree.length) {
      return { isParent: false, parentName: null, subcategoryName: currentProduct.subcategory || '—' };
    }

    // Find if the product's category is a parent category (has subCategories)
    const parentCategory = categoryTree.find(cat => cat.name === currentProduct.category);
    
    if (parentCategory && parentCategory.subCategories && parentCategory.subCategories.length > 0) {
      // This is a parent category
      return { isParent: true, parentName: currentProduct.category, subcategoryName: '—' };
    } else {
      // This might be a subcategory, find its parent
      for (const parent of categoryTree) {
        if (parent.subCategories && parent.subCategories.some(sub => sub.name === currentProduct.category)) {
          return { isParent: false, parentName: parent.name, subcategoryName: currentProduct.category };
        }
      }
      // Fallback: treat as subcategory with no parent found
      return { isParent: false, parentName: null, subcategoryName: currentProduct.category };
    }
  };

  const categoryDisplay = getCategoryDisplay();

  const handleDeleteImage = (image) => {
    if (!product?.id) return;
    setConfirmingImage(image);
  };

  const confirmDeleteImage = async () => {
    if (!product?.id || !confirmingImage) return;
    await deleteImage(confirmingImage.id);
    setConfirmingImage(null);
  };

  const getStatusBadge = () => null;

  const getStockBadge = (stock) => {
    if (stock === 0) return <span className="badge admin-stock-badge badge-stock-out">Rupture</span>;
    if (stock < (currentProduct?.minStock ?? 5)) return <span className="badge admin-stock-badge badge-stock-low">Stock bas</span>;
    if (currentProduct?.maxStock && stock > currentProduct.maxStock) return <span className="badge admin-stock-badge badge-stock-over">Surstock</span>;
    return <span className="badge admin-stock-badge badge-stock-ok">En stock</span>;
  };

  const stockPercent = currentProduct ? Math.min((currentProduct.stock / currentProduct.maxStock) * 100, 100) : 0;

  if (loading) {
    return (
      <div className="product-detail-page">
        <div className="loading-spinner">Chargement du produit…</div>
      </div>
    );
  }

  if (!currentProduct) {
    return (
      <div className="product-detail-page">
        <AdminEmptyState 
          icon="package"
          title="Aucun produit disponible"
          message="Le produit demandé n'existe pas ou a été supprimé"
        />
      </div>
    );
  }

  return (
    <div className="product-detail-page">
      <AdminConfirmDialog
        isOpen={!!confirmingImage}
        title="Supprimer l'image"
        message="Êtes-vous sûr de vouloir supprimer cette image ?"
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
        onConfirm={confirmDeleteImage}
        onCancel={() => setConfirmingImage(null)}
      />

      <div className="drawer-shell">
        <section className="drawer-hero">
          <div className="drawer-hero-copy">
            <div className="drawer-pill-row">
              <span className="drawer-pill drawer-pill-primary">
                <Package size={12} style={{ marginRight: '4px' }} />
                Gestion produit
              </span>
              <span className="drawer-pill drawer-pill-muted">#{currentProduct.id}</span>
              <span className="drawer-pill drawer-pill-accent">
                {currentProduct.status === 'Actif' ? (
                  <CheckCircle size={12} style={{ marginRight: '4px' }} />
                ) : (
                  <XCircle size={12} style={{ marginRight: '4px' }} />
                )}
                {currentProduct.status}
              </span>
            </div>
            <h1>{currentProduct.name}</h1>
            <p>{currentProduct.description}</p>
          </div>

          <div className="drawer-pricing-card">
            <div className="pricing-top">
              <span className="pricing-title">Valeur commerciale</span>
              <span className="pricing-status">
                <Activity size={10} style={{ marginRight: '4px' }} />
                En ligne
              </span>
            </div>
            <div className="pricing-row">
              <span className="current-price">{currentProduct.price}</span>
              {currentProduct.originalPrice && (
                <span className="original-price">{currentProduct.originalPrice}</span>
              )}
              {currentProduct.discount && (
                <span className="discount-badge">{currentProduct.discount}</span>
              )}
            </div>
            <div className="pricing-meta">
              <div className="pricing-meta-item">
                <Database size={12} style={{ marginRight: '6px' }} />
                <span>Stock : {currentProduct.stock}</span>
              </div>
              <div className="pricing-meta-item">
                <ClipboardList size={12} style={{ marginRight: '6px' }} />
                <span>SKU : {currentProduct.sku}</span>
              </div>
            </div>
          </div>
        </section>

        <div className="drawer-grid">
          <section className="drawer-card gallery-card">
            <div className="card-heading">
              <h3>
                <ImageIcon size={18} style={{ marginRight: '8px', color: '#f7971e' }} />
                Galerie média
              </h3>
              <span className="subtle-pill">{currentProduct.imagesCount} images</span>
            </div>
            <div className="gallery-main">
              <img
                src={currentProduct.images[selectedImageIndex]}
                alt={currentProduct.name}
                loading="lazy"
                onClick={() => setIsLightboxOpen(true)}
                onError={(e) => {
                  e.currentTarget.src = '/assets/images/img2.jpg';
                }}
              />
              <div className="gallery-overlay">
                <Eye size={20} />
                <span>Agrandir</span>
              </div>
            </div>
            <div className="gallery-thumbs">
              {currentProduct.images.map((img, index) => (
                <div key={index} className="thumb-wrapper">
                  <button
                    className={`thumbnail ${selectedImageIndex === index ? 'active' : ''}`}
                    onClick={() => selectImage(index)}
                  >
                    <img
                      src={img}
                      alt={`${currentProduct.name} ${index + 1}`}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = '/assets/images/img2.jpg';
                      }}
                    />
                  </button>
                  {productImages[index] && (
                    <button className="delete-thumb" onClick={() => handleDeleteImage(productImages[index])}>
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
              <div className="thumb-wrapper">
                <button className="thumbnail add-thumb" onClick={() => fileInputRef.current?.click()}>
                  <PlusCircle size={24} />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file || !product?.id) return;
                    try {
                      await uploadImage(file, false);
                    } catch (err) {
                      console.error('Upload failed', err);
                    } finally {
                      if (fileInputRef.current) fileInputRef.current.value = null;
                    }
                  }}
                />
              </div>
            </div>
            <AdminModal
              isOpen={isLightboxOpen}
              onClose={() => setIsLightboxOpen(false)}
              title={currentProduct.name}
              size="xl"
              className="p-0"
            >
              <div className="lightbox-content">
                <img
                  src={currentProduct.images[selectedImageIndex]}
                  alt={currentProduct.name}
                  style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: '12px' }}
                  onError={(e) => {
                    e.currentTarget.src = '/assets/images/img2.jpg';
                  }}
                />
              </div>
            </AdminModal>
          </section>

          <section className="drawer-card info-card">
            <div className="card-heading">
              <h3>
                <Package size={18} style={{ marginRight: '8px', color: '#f7971e' }} />
                Informations principales
              </h3>
              <span className="subtle-pill">Admin</span>
            </div>
            <div className="info-list">
              <div className="info-item">
                <Tag size={15} />
                <span>Catégorie</span>
                <strong>{categoryDisplay.isParent ? 'Parent' : categoryDisplay.parentName || '—'}</strong>
              </div>
              <div className="info-item">
                <Box size={15} />
                <span>Sous-catégorie</span>
                <strong>{categoryDisplay.isParent ? '—' : categoryDisplay.subcategoryName}</strong>
              </div>
              <div className="info-item">
                <ShoppingBag size={15} />
                <span>Prix</span>
                <strong>{currentProduct.price}</strong>
              </div>
              {currentProduct.originalPrice && (
                <div className="info-item">
                  <Gift size={15} />
                  <span>Prix original</span>
                  <strong>{currentProduct.originalPrice}</strong>
                </div>
              )}
              <div className="info-item">
                <Star size={15} />
                <span>Marque</span>
                <strong>{currentProduct.brand}</strong>
              </div>
              <div className="info-item">
                <Truck size={15} />
                <span>Livraison</span>
                <strong>24h</strong>
              </div>
            </div>

            <div className="description-block">
              <h4>
                <ClipboardList size={14} style={{ marginRight: '6px', color: '#64748b' }} />
                Description
              </h4>
              <p>{currentProduct.description}</p>
            </div>

            <div className="meta-tags">
              <span className="tags-label">
                <Tag size={12} style={{ marginRight: '4px' }} />
                Tags :
              </span>
              {currentProduct.tags.map((tag, index) => (
                <span key={index} className="tag">{tag}</span>
              ))}
            </div>

            <div className="info-actions">
              <button className="action-btn primary">
                <Edit size={16} /> Modifier
              </button>
              <button className="action-btn secondary">
                <Eye size={16} /> Prévisualiser
              </button>
            </div>
          </section>
        </div>

        <section className="drawer-card details-card">
          <div className="section-heading">
            <div>
              <h3>
                <ClipboardList size={20} style={{ marginRight: '8px', color: '#f7971e' }} />
                Fiche technique
              </h3>
              <p>Vue synthétique de supervision du produit</p>
            </div>
            <span className="section-badge">Administration</span>
          </div>
          <div className="details-grid">
            <div className="detail-block">
              <h4>
                <Database size={14} style={{ marginRight: '6px', color: '#f7971e' }} />
                Stock & disponibilité
              </h4>
              <ul>
                <li><span>Quantité</span><strong>{currentProduct.stock}</strong></li>
                <li><span>Seuil d’alerte</span><strong>{currentProduct.minStock}</strong></li>
                <li><span>Stock max</span><strong>{currentProduct.maxStock}</strong></li>
              </ul>
            </div>
            <div className="detail-block">
              <h4>
                <BadgePercent size={14} style={{ marginRight: '6px', color: '#dc2626' }} />
                Promotion
              </h4>
              <ul>
                <li><span>Réduction</span><strong>{currentProduct.discount ? currentProduct.discount : '0%'}</strong></li>
                <li><span>Code promo</span><strong>{currentProduct.discount ? (currentProduct.promoCode || 'n\'est pas défini') : '—'}</strong></li>
                <li><span>Période</span><strong>{currentProduct.discount ? (currentProduct.promoStart || 'n\'est pas défini') + ' → ' + (currentProduct.promoEnd || 'n\'est pas défini') : '—'}</strong></li>
              </ul>
            </div>
            <div className="detail-block">
              <h4>
                <TrendingUp size={14} style={{ marginRight: '6px', color: '#2563eb' }} />
                Performance
              </h4>
              <ul>
                <li><span>Ventes</span><strong>{currentProduct.sales}</strong></li>
                <li><span>Vues</span><strong>{currentProduct.views}</strong></li>
                <li><span>Avis</span><strong>{currentProduct.reviews}</strong></li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* ===== STYLES ===== */}
      <style>{`
        /* --- Conteneur principal --- */
        .product-detail-page {
          max-width: 1200px;
          width: 100%;
          max-height: 90vh;
          height: 90vh;
          overflow-y: auto;
          padding: 24px;
          margin: 0 auto;
          background:
            radial-gradient(circle at top right, rgba(247, 151, 30, 0.10), transparent 18%),
            linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
          border-radius: 26px;
          box-sizing: border-box;
          scroll-behavior: smooth;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          animation: fadeIn 0.4s ease-out;
        }
        .product-detail-page::-webkit-scrollbar { width: 8px; }
        .product-detail-page::-webkit-scrollbar-track { background: #e2e8f0; border-radius: 10px; }
        .product-detail-page::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .product-detail-page::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

        /* --- Layout dashboard --- */
        .dashboard-layout {
          display: flex;
          gap: 20px;
          height: 100%;
          align-items: stretch;
        }

        /* --- Sidebar --- */
        .sidebar {
          flex: 0 0 230px;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border-radius: 20px;
          padding: 18px 14px;
          box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
          display: flex;
          flex-direction: column;
          gap: 16px;
          border: 1px solid rgba(226, 232, 240, 0.9);
        }
        .sidebar-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-bottom: 12px;
          border-bottom: 1px solid #e2e8f0;
        }
        .sidebar-icon { color: #f7971e; }
        .sidebar-title {
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
        }

        /* --- Bloc Général : badges colorés --- */
        .sidebar-general {
          display: flex;
          flex-direction: column;
          gap: 8px;
          background: transparent;
          padding: 0;
        }
        .general-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 12px;
          background: #f8fafc;
          transition: all 0.2s ease;
          border-left: 4px solid transparent;
        }
        .general-item:hover {
          transform: translateX(4px);
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }
        .general-category { border-left-color: #3b82f6; }
        .general-subcategory { border-left-color: #22c55e; }
        .general-brand { border-left-color: #f59e0b; }

        .general-item .general-label {
          font-size: 12px;
          font-weight: 500;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.3px;
          min-width: 80px;
        }
        .general-item .general-value {
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
          padding: 2px 14px;
          border-radius: 20px;
          background: #ffffff;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
          margin-left: auto;
          transition: all 0.2s;
        }
        .general-category .general-value {
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
        }
        .general-subcategory .general-value {
          color: #15803d;
          border: 1px solid #bbf7d0;
        }
        .general-brand .general-value {
          color: #b45309;
          border: 1px solid #fde68a;
        }
        .general-item:hover .general-value {
          transform: scale(1.02);
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
        }

        /* --- Navigation sidebar --- */
        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin-top: 4px;
        }
        .sidebar-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 14px;
          border: none;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          color: #475569;
          background: transparent;
          cursor: pointer;
          transition: all 0.2s ease;
          width: 100%;
          text-align: left;
        }
        .sidebar-btn:hover {
          background: #fff7ed;
          color: #0f172a;
          transform: translateX(2px);
        }
        .sidebar-btn.active {
          background: linear-gradient(135deg, #f7971e 0%, #ffb13d 100%);
          color: #ffffff;
          box-shadow: 0 10px 22px rgba(247, 151, 30, 0.26);
        }
        .sidebar-count {
          margin-left: auto;
          background: rgba(255,255,255,0.2);
          padding: 0 10px;
          border-radius: 20px;
          font-size: 11px;
        }
        .sidebar-btn.active .sidebar-count {
          background: rgba(255,255,255,0.25);
        }

        /* --- Main content --- */
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 18px;
          overflow-y: auto;
          padding-right: 4px;
        }
        .main-content::-webkit-scrollbar { width: 4px; }
        .main-content::-webkit-scrollbar-track { background: #e2e8f0; border-radius: 10px; }
        .main-content::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 10px; }

        /* --- Content header --- */
        .content-header {
          background: linear-gradient(180deg, #ffffff 0%, #fffdf8 100%);
          padding: 18px 20px;
          border-radius: 18px;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          border: 1px solid rgba(226, 232, 240, 0.9);
        }
        .content-header h1 {
          font-size: 24px;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 4px 0;
          letter-spacing: -0.02em;
        }
        .header-meta {
          display: flex;
          gap: 16px;
          font-size: 13px;
          color: #64748b;
        }
        .header-meta span { font-family: 'SF Mono', monospace; }
        .header-horizontal {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .header-horizontal h1 {
          margin: 0;
        }
        .header-badges {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        /* --- Badges (pour usage interne) --- */
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 0;
          border-radius: 0;
          font-size: 0;
          font-weight: 400;
          color: transparent;
          text-transform: none;
          letter-spacing: 0;
          box-shadow: none;
          background: transparent;
        }
        .badge-active,
        .badge-inactive,
        .badge-stock-ok,
        .badge-stock-low,
        .badge-stock-out,
        .badge-stock-over,
        .badge-discount,
        .badge-promo {
          background: transparent;
          color: transparent;
        }

        /* --- Statistiques --- */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        .stat-card {
          background: #ffffff;
          padding: 16px 20px;
          border-radius: 16px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
          display: flex;
          align-items: center;
          gap: 14px;
          transition: transform 0.2s;
        }
        .stat-card:hover { transform: translateY(-2px); }
        .stat-icon-wrapper {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .stat-content {
          display: flex;
          flex-direction: column;
        }
        .stat-label {
          font-size: 11px;
          font-weight: 500;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .stat-value {
          font-size: 22px;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.2;
        }
        .stat-trend {
          font-size: 11px;
          color: #64748b;
        }

        /* --- Product section (galerie + infos) --- */
        .product-section {
          display: flex;
          gap: 20px;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border-radius: 22px;
          padding: 20px;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
          border: 1px solid rgba(226, 232, 240, 0.9);
        }
        .product-gallery {
          flex: 1 1 32%;
          min-width: 220px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .main-image {
          width: 100%;
          aspect-ratio: 1/1;
          border-radius: 18px;
          overflow: hidden;
          background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
          border: 1px solid rgba(226, 232, 240, 0.95);
        }
        .main-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        .main-image img:hover { transform: scale(1.02); }
        .thumbnails {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .thumb-wrapper { position: relative; }
        .thumbnail {
          width: 64px;
          height: 64px;
          border-radius: 12px;
          overflow: hidden;
          border: 2px solid transparent;
          cursor: pointer;
          padding: 0;
          background: #f1f5f9;
          transition: all 0.2s;
        }
        .thumbnail img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .thumbnail.active {
          border-color: #f7971e;
          box-shadow: 0 0 0 3px rgba(247,151,30,0.15);
        }
        .add-thumb {
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          font-weight: 300;
          color: #94a3b8;
          border: 2px dashed #cbd5e1;
          background: transparent;
        }
        .add-thumb:hover { border-color: #f7971e; color: #f7971e; }
        .delete-thumb {
          position: absolute;
          top: -4px;
          right: -4px;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(0,0,0,0.6);
          color: white;
          border: none;
          cursor: pointer;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .product-info-panel {
          flex: 1 1 60%;
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 4px 4px 0 4px;
        }
        .price-block {
          display: flex;
          align-items: baseline;
          gap: 12px;
          padding: 14px 16px;
          background: linear-gradient(135deg, #fff7ed 0%, #ffffff 100%);
          border-radius: 16px;
          border: 1px solid rgba(253, 186, 116, 0.55);
        }
        .current-price {
          font-size: 30px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.03em;
        }
        .original-price {
          font-size: 18px;
          color: #94a3b8;
          text-decoration: line-through;
        }
        .product-meta-info {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 14px;
          background: #f8fafc;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
        }
        .meta-info-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          background: #ffffff;
          border-radius: 12px;
          padding: 10px 12px;
          border: 1px solid rgba(226, 232, 240, 0.9);
        }
        .meta-info-item svg {
          color: #64748b;
          flex-shrink: 0;
        }
        .meta-label {
          color: #64748b;
          font-weight: 700;
          min-width: 108px;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          font-size: 11px;
        }
        .meta-value {
          color: #0f172a;
          font-weight: 600;
        }
        .stock-indicator {
          background: #f8fafc;
          padding: 12px 16px;
          border-radius: 12px;
        }
        .stock-bar-bg {
          height: 6px;
          background: #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
        }
        .stock-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #22c55e, #f59e0b, #ef4444);
          border-radius: 10px;
          transition: width 0.4s ease;
        }
        .stock-label {
          display: flex;
          justify-content: space-between;
          margin-top: 6px;
          font-size: 13px;
          color: #475569;
        }
        .stock-status .badge { font-size: 11px; padding: 2px 12px; }
        .description-block {
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          padding: 14px 16px;
          overflow-wrap: anywhere;
          word-wrap: break-word;
          word-break: break-word;
        }
        .description-block p {
          margin: 0;
          color: #334155;
          line-height: 1.7;
          font-size: 15px;
          white-space: pre-line;
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        .meta-tags {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .tag {
          padding: 5px 12px;
          background: linear-gradient(135deg, #fff7ed 0%, #f1f5f9 100%);
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          color: #9a5a00;
          border: 1px solid rgba(253, 186, 116, 0.45);
        }
        .quick-info {
          display: flex;
          gap: 14px;
          padding: 14px 16px;
          border-radius: 14px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          flex-wrap: wrap;
        }
        .quick-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #475569;
          font-weight: 600;
        }

        /* --- Tab content container --- */
        .tab-content-container {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border-radius: 22px;
          padding: 20px;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
          border: 1px solid rgba(226, 232, 240, 0.9);
        }

        /* --- Informations --- */
        .info-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        .info-card {
          background: #f8fafc;
          border-radius: 14px;
          padding: 16px 18px;
          transition: all 0.2s;
        }
        .info-card:hover {
          background: #f1f5f9;
        }
        .info-card h4 {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
          margin: 0 0 12px 0;
          padding-bottom: 8px;
          border-bottom: 1px solid #e2e8f0;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 5px 0;
          font-size: 13px;
          gap: 12px;
        }
        .info-row span:first-child {
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .info-row span:last-child {
          font-weight: 500;
          color: #0f172a;
          text-align: right;
        }
        .stock-highlight {
          font-weight: 700;
          color: #f7971e;
        }

        /* --- Stock --- */
        .stock-tab {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .stock-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 14px;
          border-bottom: 2px solid #f1f5f9;
        }
        .stock-header h3 {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 18px;
          font-weight: 600;
          color: #0f172a;
          margin: 0;
        }
        .stock-status-badge .badge {
          font-size: 14px;
          padding: 6px 20px;
        }
        .stock-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        .stock-card {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border-radius: 16px;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 14px;
          transition: all 0.2s ease;
          border: 1px solid #e2e8f0;
        }
        .stock-card:hover {
          background: #f1f5f9;
          transform: translateY(-2px);
        }
        .stock-card-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .stock-card-content {
          display: flex;
          flex-direction: column;
        }
        .stock-card-label {
          font-size: 12px;
          font-weight: 500;
          color: #64748b;
        }
        .stock-card-value {
          font-size: 20px;
          font-weight: 700;
          color: #0f172a;
        }
        .stock-actions {
          display: flex;
          gap: 12px;
          padding-top: 16px;
          border-top: 1px solid #e2e8f0;
          flex-wrap: wrap;
        }
        .stock-action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border: none;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        .stock-action-btn.primary {
          background: #f7971e;
          color: #ffffff;
          box-shadow: 0 2px 8px rgba(247,151,30,0.25);
        }
        .stock-action-btn.primary:hover {
          background: #e0881a;
          transform: translateY(-2px);
        }
        .stock-action-btn.secondary {
          background: #f1f5f9;
          color: #475569;
        }
        .stock-action-btn.secondary:hover {
          background: #e2e8f0;
        }

        /* --- Promotions --- */
        .promotions-tab {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .promotions-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 14px;
          border-bottom: 2px solid #f1f5f9;
        }
        .promotions-header h3 {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 18px;
          font-weight: 600;
          color: #0f172a;
          margin: 0;
        }
        .promo-status-badge .badge {
          font-size: 14px;
          padding: 6px 20px;
        }
        .promotions-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .promo-card {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border-radius: 16px;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 14px;
          transition: all 0.2s ease;
          border: 1px solid #e2e8f0;
        }
        .promo-card:hover {
          background: #f1f5f9;
          transform: translateY(-2px);
        }
        .promo-card.full-width {
          grid-column: 1 / -1;
        }
        .promo-card-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .promo-card-content {
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .promo-card-label {
          font-size: 12px;
          font-weight: 500;
          color: #64748b;
        }
        .promo-card-value {
          font-size: 18px;
          font-weight: 600;
          color: #0f172a;
        }
        .promo-highlight {
          color: #dc2626;
          font-size: 22px;
        }
        .promo-code {
          font-family: 'SF Mono', monospace;
          background: #ffffff;
          padding: 2px 12px;
          border-radius: 8px;
          font-weight: 700;
          color: #f7971e;
          border: 1px dashed #f7971e;
        }
        .promo-description {
          font-weight: 400;
          font-size: 15px;
          color: #475569;
        }
        .promo-actions {
          display: flex;
          gap: 12px;
          padding-top: 16px;
          border-top: 1px solid #e2e8f0;
          flex-wrap: wrap;
        }
        .promo-action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border: none;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        .promo-action-btn.primary {
          background: #f7971e;
          color: #ffffff;
          box-shadow: 0 2px 8px rgba(247,151,30,0.25);
        }
        .promo-action-btn.primary:hover {
          background: #e0881a;
          transform: translateY(-2px);
        }
        .promo-action-btn.secondary {
          background: #f1f5f9;
          color: #475569;
        }
        .promo-action-btn.secondary:hover {
          background: #e2e8f0;
        }

        /* --- Responsive --- */
        @media (max-width: 1200px) {
          .info-grid { grid-template-columns: repeat(3, 1fr); }
          .stock-grid { grid-template-columns: repeat(3, 1fr); }
          .promotions-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 1024px) {
          .dashboard-layout { flex-direction: column; }
          .sidebar {
            flex: none;
            flex-direction: row;
            flex-wrap: wrap;
            padding: 12px 16px;
            gap: 8px;
          }
          .sidebar-header { display: none; }
          .sidebar-general {
            flex-direction: row;
            gap: 16px;
            background: transparent;
            padding: 0;
            flex-wrap: wrap;
          }
          .general-item .general-label { display: none; }
          .sidebar-nav {
            flex-direction: row;
            flex-wrap: wrap;
            gap: 4px;
          }
          .sidebar-btn {
            flex: 1 0 auto;
            justify-content: center;
            padding: 8px 12px;
            font-size: 13px;
          }
          .sidebar-count { display: none; }
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .product-section { flex-direction: column; }
          .info-grid { grid-template-columns: repeat(2, 1fr); }
          .stock-grid { grid-template-columns: repeat(2, 1fr); }
          .promotions-grid { grid-template-columns: 1fr; }
        }

        @media (max-width: 768px) {
          .product-detail-page {
            padding: 12px;
            height: auto;
            max-height: none;
          }
          .stats-grid { grid-template-columns: 1fr; }
          .info-grid { grid-template-columns: 1fr; }
          .stock-grid { grid-template-columns: 1fr; }
          .promotions-grid { grid-template-columns: 1fr; }
          .content-header { flex-direction: column; align-items: flex-start; }
          .sidebar {
            flex-direction: column;
            padding: 12px;
          }
          .sidebar-general {
            flex-direction: column;
            gap: 4px;
            background: #f8fafc;
            padding: 10px 14px;
            border-radius: 12px;
          }
          .general-item .general-label { display: inline; }
          .sidebar-nav { flex-direction: column; }
          .sidebar-btn { justify-content: flex-start; }
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .drawer-shell {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .drawer-hero {
          display: flex;
          justify-content: space-between;
          gap: 24px;
          padding: 24px;
          border-radius: 24px;
          background: linear-gradient(135deg, #ffffff 0%, #fffaf2 100%);
          border: 1px solid rgba(247, 151, 30, 0.16);
          box-shadow: 0 16px 36px rgba(15, 23, 42, 0.06);
        }

        .drawer-hero-copy {
          flex: 1;
        }

        .drawer-pill-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 10px;
        }

        .drawer-pill {
          display: inline-flex;
          align-items: center;
          padding: 6px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .drawer-pill-primary {
          background: rgba(247, 151, 30, 0.14);
          color: #b45309;
        }

        .drawer-pill-accent {
          background: rgba(22, 163, 74, 0.14);
          color: #166534;
        }

        .drawer-pill-muted {
          background: #f8fafc;
          color: #475569;
        }

        .drawer-hero h1 {
          margin: 0 0 8px;
          font-size: 28px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.02em;
        }

        .drawer-hero p {
          margin: 0;
          color: #475569;
          line-height: 1.7;
          max-width: 760px;
        }

        .hero-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 14px;
        }

        .hero-tag {
          padding: 6px 12px;
          border-radius: 999px;
          background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
          color: #334155;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 4px;
          transition: all 0.2s ease;
        }

        .hero-tag:hover {
          border-color: #f7971e;
          color: #0f172a;
          transform: translateY(-1px);
        }

        .drawer-pricing-card {
          min-width: 280px;
          padding: 20px;
          border-radius: 20px;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #fff;
          box-shadow: 0 12px 24px rgba(15, 23, 42, 0.16);
          transition: all 0.3s ease;
        }

        .drawer-pricing-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 16px 32px rgba(15, 23, 42, 0.2);
        }

        .pricing-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .pricing-status {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          background: rgba(255,255,255,0.15);
          padding: 5px 8px;
          border-radius: 999px;
        }

        .pricing-title {
          display: block;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: rgba(255, 255, 255, 0.72);
        }

        .pricing-row {
          display: flex;
          align-items: baseline;
          gap: 10px;
          margin-bottom: 12px;
        }

        .pricing-row .current-price {
          font-size: 26px;
          font-weight: 800;
          color: #fff;
        }

        .pricing-row .original-price {
          font-size: 15px;
          color: rgba(255,255,255,0.7);
          text-decoration: line-through;
        }

        .discount-badge {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
        }

        .pricing-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 13px;
          color: rgba(255,255,255,0.8);
        }

        .pricing-meta-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .drawer-grid {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 20px;
        }

        .compact-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .drawer-card {
          background: linear-gradient(180deg, #ffffff 0%, #fbfdff 100%);
          border-radius: 22px;
          padding: 20px;
          border: 1px solid rgba(226, 232, 240, 0.9);
          box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
          transition: all 0.3s ease;
        }

        .drawer-card:hover {
          box-shadow: 0 14px 32px rgba(15, 23, 42, 0.08);
          transform: translateY(-2px);
        }

        .gallery-card {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .gallery-main {
          aspect-ratio: 16 / 10;
          border-radius: 18px;
          overflow: hidden;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          position: relative;
          cursor: pointer;
        }

        .gallery-main img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }

        .gallery-main:hover img {
          transform: scale(1.05);
        }

        .gallery-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.4);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: white;
          opacity: 0;
          transition: opacity 0.3s ease;
          gap: 8px;
        }

        .gallery-main:hover .gallery-overlay {
          opacity: 1;
        }

        .gallery-overlay span {
          font-size: 13px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .gallery-thumbs {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .thumb-wrapper {
          position: relative;
        }

        .thumbnail {
          width: 64px;
          height: 64px;
          border-radius: 12px;
          overflow: hidden;
          border: 2px solid transparent;
          padding: 0;
          cursor: pointer;
          background: #f1f5f9;
        }

        .thumbnail img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .thumbnail.active {
          border-color: #f7971e;
          box-shadow: 0 0 0 3px rgba(247,151,30,0.15);
        }

        .add-thumb {
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: #94a3b8;
          border: 2px dashed #cbd5e1;
          background: transparent;
        }

        .delete-thumb {
          position: absolute;
          top: -4px;
          right: -4px;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: none;
          background: rgba(15, 23, 42, 0.7);
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .card-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .card-heading h3,
        .section-heading h3 {
          margin: 0;
          font-size: 18px;
          color: #0f172a;
        }

        .subtle-pill,
        .section-badge {
          padding: 5px 10px;
          border-radius: 999px;
          background: #fff7ed;
          color: #c2410c;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .info-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 14px;
        }

        .info-item {
          display: grid;
          grid-template-columns: 16px 1fr auto;
          gap: 10px;
          align-items: center;
          background: #f8fafc;
          border-radius: 12px;
          padding: 10px 12px;
          color: #475569;
          font-size: 13px;
        }

        .info-item strong {
          color: #0f172a;
          font-weight: 700;
        }

        .description-block {
          background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 14px 16px;
          margin-bottom: 12px;
          overflow-wrap: anywhere;
          word-wrap: break-word;
          word-break: break-word;
        }

        .description-block h4 {
          margin: 0 0 8px 0;
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .description-block p {
          margin: 0;
          color: #334155;
          line-height: 1.7;
          font-size: 14px;
          white-space: pre-line;
          overflow-wrap: anywhere;
          word-break: break-word;
        }

        .meta-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 14px;
          align-items: center;
        }

        .tags-label {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .tag {
          padding: 6px 12px;
          border-radius: 999px;
          background: linear-gradient(135deg, #fff7ed 0%, #f8fafc 100%);
          color: #9a5a00;
          border: 1px solid rgba(253, 186, 116, 0.45);
          font-size: 12px;
          font-weight: 700;
          transition: all 0.2s ease;
        }

        .tag:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(247, 151, 30, 0.15);
        }

        .info-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .action-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: none;
          border-radius: 12px;
          padding: 10px 14px;
          font-weight: 700;
          cursor: pointer;
        }

        .action-btn.primary {
          background: #f7971e;
          color: #fff;
        }

        .action-btn.secondary {
          background: #f1f5f9;
          color: #334155;
        }

        .details-card {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .section-heading p {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 13px;
        }

        .details-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .detail-block {
          padding: 14px;
          border-radius: 16px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
        }

        .detail-block h4 {
          margin: 0 0 10px;
          font-size: 14px;
          color: #0f172a;
        }

        .detail-block ul {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-block li {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #475569;
        }

        .detail-block li strong {
          color: #0f172a;
          font-weight: 700;
          text-align: right;
        }

        .metric-card {
          display: flex;
          flex-direction: column;
          gap: 14px;
          transition: all 0.3s ease;
        }

        .metric-card:hover {
          transform: translateY(-2px);
        }

        .metric-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .metric-card-header h3 {
          margin: 0;
          font-size: 16px;
          color: #0f172a;
          font-weight: 700;
        }

        .metric-card-header p {
          margin: 2px 0 0;
          font-size: 13px;
          color: #64748b;
        }

        .metric-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .metric-body {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .metric-value-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .metric-value {
          font-size: 26px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.02em;
        }

        .metric-pill {
          padding: 6px 12px;
          background: #f8fafc;
          color: #64748b;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          border: 1px solid #e2e8f0;
        }

        .progress-bar {
          height: 8px;
          border-radius: 999px;
          background: #e2e8f0;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #f7971e 0%, #22c55e 100%);
          transition: width 0.4s ease;
        }

        .metric-foot {
          color: #64748b;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        @media (max-width: 1200px) {
          .drawer-grid {
            grid-template-columns: 1fr;
          }

          .compact-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 1024px) {
          .drawer-grid,
          .compact-grid,
          .details-grid {
            grid-template-columns: 1fr;
          }

          .drawer-hero {
            flex-direction: column;
            gap: 20px;
          }

          .drawer-pricing-card {
            min-width: 0;
          }

          .gallery-main {
            aspect-ratio: 16 / 9;
          }
        }

        @media (max-width: 768px) {
          .product-detail-page {
            padding: 12px;
          }

          .drawer-hero {
            padding: 16px;
          }

          .drawer-hero h1 {
            font-size: 22px;
          }

          .gallery-main {
            aspect-ratio: 1 / 1;
          }

          .gallery-thumbs {
            gap: 8px;
          }

          .thumbnail {
            width: 56px;
            height: 56px;
          }

          .drawer-card {
            padding: 16px;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }

          .compact-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 480px) {
          .drawer-hero h1 {
            font-size: 18px;
          }

          .drawer-hero p {
            font-size: 14px;
          }

          .pricing-row .current-price {
            font-size: 20px;
          }

          .metric-value {
            font-size: 20px;
          }

          .thumbnail {
            width: 48px;
            height: 48px;
          }
        }
      `}</style>
    </div>
  );
}