// src/public/pages/Products/ProductDetails.jsx
import React, {
  useEffect,
  useState,
  useMemo,
  useCallback,
} from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  Star,
  StarHalf,
  Share2,
  ChevronLeft,
  Check,
  Truck,
  Shield,
  RotateCcw,
  Minus,
  Plus,
  AlertCircle,
  ShoppingBag,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  MessageCircle,
  MapPin,
  Clock,
  Info,
  X,
  ImageOff,
} from 'lucide-react';
import realApiService from '../../../services/realApiService';
import recommendationService from '../../../services/recommendationService';
import { useAuth } from '../../../shared/contexts/AuthContext';
import { useCart } from '../../../shared/contexts/CartContext';
import { useToast } from '../../../shared/contexts/ToastContext';
import { useWishlist } from '../../../shared/contexts/WishlistContext';
import { getSimilarProducts } from './similarProducts';
import Breadcrumb from '../../../shared/components/ui/Breadcrumb';
import Card from '../../../shared/components/ui/Card';
import Button from '../../../shared/components/ui/Button';
import Badge from '../../../shared/components/ui/Badge';
import Input from '../../../shared/components/ui/Input';
import Loader from '../../../shared/components/ui/Loader';
import EmptyState from '../../../shared/components/ui/EmptyState';
import ProductCard from '../../../shared/components/ui/ProductCard';
import PremiumCarousel from '../../../shared/components/ui/PremiumCarousel';
import { getCategoryBadgeConfig, normalizeCategoryName } from '../../../shared/config/badgeConfig';
import { formatPrice } from '../../../shared/utils/formatters';
import { normalizeImageUrl, getAllProductImages } from '../../../shared/utils/imageUtils';

// ============================================================
// 1.  UTILITAIRES
// ============================================================
// Composant d'image avec fallback
const ImageWithFallback = React.memo(({ src, alt, className, ...props }) => {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleError = () => {
    setError(true);
    setLoading(false);
  };

  const handleLoad = () => setLoading(false);

  if (!src || error) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100 text-gray-400`} role="img" aria-label={`${alt} - image indisponible`}>
        <ImageOff size={32} aria-hidden="true" />
      </div>
    );
  }

  return (
    <>
      {loading && <div className={`${className} bg-gray-200 animate-pulse`} />}
      <img
        src={src}
        alt={alt}
        className={`${className} ${loading ? 'hidden' : ''}`}
        onError={handleError}
        onLoad={handleLoad}
        loading="lazy"
        {...props}
      />
    </>
  );
});
ImageWithFallback.displayName = 'ImageWithFallback';

// ============================================================
// 2.  SOUS-COMPOSANTS (déclarés dans le même fichier)
// ============================================================

// ---- 2.1 Étoiles de notation ----
const RatingStars = React.memo(({ rating, count }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  return (
    <div className="flex items-center gap-1">
      {[...Array(fullStars)].map((_, i) => (
        <Star
          key={`full-${i}`}
          size={18}
          fill="var(--color-rating)"
          color="var(--color-rating)"
          aria-hidden="true"
        />
      ))}
      {hasHalfStar && (
        <StarHalf size={18} fill="var(--color-rating)" color="var(--color-rating)" aria-hidden="true" />
      )}
      {[...Array(emptyStars)].map((_, i) => (
        <Star key={`empty-${i}`} size={18} color="#dfe6e9" aria-hidden="true" />
      ))}
      {count !== undefined && (
        <span className="text-sm text-gray-500 ml-1">({count} avis)</span>
      )}
    </div>
  );
});
RatingStars.displayName = 'RatingStars';

// ---- 2.2 Sélecteur de quantité ----
const QuantitySelector = React.memo(({ quantity, onChange, max = 99, id }) => {
  const handleDecrement = () => quantity > 1 && onChange(quantity - 1);
  const handleIncrement = () => quantity < max && onChange(quantity + 1);
  const handleChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1 && val <= max) onChange(val);
  };

  return (
    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
      <button
        type="button"
        className="px-3 py-2 text-gray-500 hover:bg-gray-50 transition-colors"
        onClick={handleDecrement}
        disabled={quantity <= 1}
        aria-label="Diminuer la quantité"
      >
        <Minus size={16} />
      </button>
      <input
        id={id}
        type="number"
        value={quantity}
        onChange={handleChange}
        min="1"
        max={max}
        className="w-12 text-center border-none outline-none bg-transparent"
        aria-label="Quantité"
      />
      <button
        type="button"
        className="px-3 py-2 text-gray-500 hover:bg-gray-50 transition-colors"
        onClick={handleIncrement}
        disabled={quantity >= max}
        aria-label="Augmenter la quantité"
      >
        <Plus size={16} />
      </button>
    </div>
  );
});
QuantitySelector.displayName = 'QuantitySelector';

// ---- 2.3 Compte à rebours promotion ----
const CountdownTimer = React.memo(({ endDate }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const targetDate = new Date(endDate).getTime();
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [endDate]);

  const TimeUnit = ({ value, label }) => (
    <div className="bg-white px-3 py-2 rounded-lg shadow-sm border border-orange-200 min-w-[60px] text-center">
      <div className="text-2xl font-bold text-orange-600">{value}</div>
      <div className="text-xs text-gray-500 uppercase">{label}</div>
    </div>
  );

  return (
    <div className="flex items-center gap-2">
      <TimeUnit value={timeLeft.days} label="Jours" />
      <span className="text-2xl font-bold text-orange-600">:</span>
      <TimeUnit value={timeLeft.hours} label="Heures" />
      <span className="text-2xl font-bold text-orange-600">:</span>
      <TimeUnit value={timeLeft.minutes} label="Min" />
      <span className="text-2xl font-bold text-orange-600">:</span>
      <TimeUnit value={timeLeft.seconds} label="Sec" />
    </div>
  );
});
CountdownTimer.displayName = 'CountdownTimer';

// ---- 2.4 Boutons de partage social ----
const SocialShareButtons = React.memo(({ productName, productUrl, className = '' }) => {
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = productUrl || (typeof window !== 'undefined' ? window.location.href : '');

  const handleShare = async (platform) => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedName = encodeURIComponent(productName || 'Produit intéressant');
    
    const urls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedName}`,
      instagram: `https://www.instagram.com/`, // Instagram doesn't support direct sharing
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodedName}%20${encodedUrl}`,
    };

    if (platform === 'copy') {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else if (urls[platform]) {
      window.open(urls[platform], '_blank', 'width=600,height=400');
    }
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setShowShareMenu(!showShareMenu)}
        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        aria-label="Partager"
      >
        <Share2 size={18} />
        <span className="text-sm font-medium">Partager</span>
      </button>

      {showShareMenu && (
        <div className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 p-3 z-50 animate-fade-in">
          <div className="flex gap-2">
            <button
              onClick={() => handleShare('facebook')}
              className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              aria-label="Partager sur Facebook"
            >
              <Facebook size={18} />
            </button>
            <button
              onClick={() => handleShare('twitter')}
              className="p-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
              aria-label="Partager sur Twitter"
            >
              <Twitter size={18} />
            </button>
            <button
              onClick={() => handleShare('linkedin')}
              className="p-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
              aria-label="Partager sur LinkedIn"
            >
              <Linkedin size={18} />
            </button>
            <button
              onClick={() => handleShare('whatsapp')}
              className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              aria-label="Partager sur WhatsApp"
            >
              <MessageCircle size={18} />
            </button>
            <button
              onClick={() => handleShare('copy')}
              className={`p-2 rounded-lg transition-colors ${
                copied ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              aria-label="Copier le lien"
            >
              {copied ? <Check size={18} /> : <Info size={18} />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
SocialShareButtons.displayName = 'SocialShareButtons';

// ---- 2.5 Guide des tailles ----
const SizeGuide = React.memo(({ category }) => {
  const [showGuide, setShowGuide] = useState(false);

  const sizeCharts = {
    'vêtements': {
      title: 'Guide des tailles - Vêtements',
      columns: ['Taille', 'Tour de poitrine (cm)', 'Tour de taille (cm)', 'Tour de hanches (cm)'],
      sizes: [
        ['XS', '84-88', '64-68', '90-94'],
        ['S', '88-92', '68-72', '94-98'],
        ['M', '92-96', '72-76', '98-102'],
        ['L', '96-100', '76-80', '102-106'],
        ['XL', '100-104', '80-84', '106-110'],
        ['XXL', '104-108', '84-88', '110-114'],
      ]
    },
    'chaussures': {
      title: 'Guide des tailles - Chaussures',
      columns: ['Taille EU', 'Taille US', 'Taille UK', 'Longueur du pied (cm)'],
      sizes: [
        ['36', '6', '5.5', '23.3'],
        ['37', '6.5', '6', '23.8'],
        ['38', '7', '6.5', '24.5'],
        ['39', '8', '7', '25.1'],
        ['40', '8.5', '7.5', '25.7'],
        ['41', '9', '8', '26.3'],
        ['42', '9.5', '8.5', '26.8'],
        ['43', '10', '9', '27.5'],
        ['44', '10.5', '9.5', '28.1'],
        ['45', '11', '10.5', '28.7'],
      ]
    },
    'default': {
      title: 'Guide des tailles',
      columns: ['Taille', 'Description'],
      sizes: [
        ['XS', 'Extra Small'],
        ['S', 'Small'],
        ['M', 'Medium'],
        ['L', 'Large'],
        ['XL', 'Extra Large'],
        ['XXL', 'Double Extra Large'],
      ]
    }
  };

  const chart = sizeCharts[category?.toLowerCase()] || sizeCharts.default;

  return (
    <div className="relative">
      <button
        onClick={() => setShowGuide(!showGuide)}
        className="flex items-center gap-2 text-sm text-primary hover:text-primary-700 font-medium"
      >
        <Info size={16} />
        Guide des tailles
      </button>

      {showGuide && (
        <div className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 p-4 z-50 w-96 animate-fade-in">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-gray-900">{chart.title}</h4>
            <button
              onClick={() => setShowGuide(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={18} />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {chart.columns.map((col, idx) => (
                    <th key={idx} className="text-left py-2 px-2 font-semibold text-gray-700">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chart.sizes.map((row, rowIdx) => (
                  <tr key={rowIdx} className="border-b border-gray-100 last:border-0">
                    {row.map((cell, cellIdx) => (
                      <td key={cellIdx} className="py-2 px-2 text-gray-600">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
});
SizeGuide.displayName = 'SizeGuide';

// ---- 2.6 Disponibilité par magasin ----
const StoreAvailability = React.memo(({ stores = [] }) => {
  const [showMap, setShowMap] = useState(false);

  if (!stores || stores.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <span className="w-1 h-4 bg-primary rounded-full"></span>
          Disponibilité en magasin
        </label>
        <button
          onClick={() => setShowMap(!showMap)}
          className="text-sm text-primary hover:text-primary-700 font-medium flex items-center gap-1"
        >
          <MapPin size={16} />
          {showMap ? 'Masquer' : 'Voir la carte'}
        </button>
      </div>

      <div className="space-y-2">
        {stores.slice(0, showMap ? undefined : 2).map((store, idx) => (
          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-full">
                <Store size={18} className="text-gray-600" />
              </div>
              <div>
                <div className="font-medium text-gray-900">{store.name}</div>
                <div className="text-xs text-gray-500">{store.address}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {store.stock > 0 ? (
                <Badge variant="success" size="sm">
                  {store.stock} en stock
                </Badge>
              ) : (
                <Badge variant="danger" size="sm">
                  Rupture
                </Badge>
              )}
              {store.distance && (
                <span className="text-xs text-gray-500">{store.distance}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
StoreAvailability.displayName = 'StoreAvailability';

// ---- 2.7 Galerie d'images premium (version améliorée) ----
const ImageGallery = React.memo(({ images, selectedImage, onSelect, discount, isNew, isBestseller, productName }) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [touchStart, setTouchStart] = useState(null);
  const containerRef = React.useRef(null);

  const safeImages = useMemo(() => {
    if (!Array.isArray(images) || images.length === 0) {
      return [null];
    }
    return images.map(img => img || null);
  }, [images]);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePosition({ x, y });
  };

  const handleMouseEnter = () => setIsZoomed(true);
  const handleMouseLeave = () => setIsZoomed(false);

  const handleTouchStart = (e) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (!touchStart) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    if (Math.abs(diff) > 50) {
      if (diff > 0) handleNext();
      else handlePrevious();
    }
    setTouchStart(null);
  };

  const handlePrevious = () => {
    if (safeImages.length > 1) {
      onSelect(selectedImage > 0 ? selectedImage - 1 : safeImages.length - 1);
    }
  };

  const handleNext = () => {
    if (safeImages.length > 1) {
      onSelect(selectedImage < safeImages.length - 1 ? selectedImage + 1 : 0);
    }
  };

  const handleThumbnailClick = (idx) => onSelect(idx);

  const handleImageClick = () => setIsFullscreen(true);
  const handleCloseFullscreen = () => setIsFullscreen(false);

  // Navigation clavier (plein écran)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isFullscreen) {
        if (e.key === 'Escape') handleCloseFullscreen();
        if (e.key === 'ArrowLeft') handlePrevious();
        if (e.key === 'ArrowRight') handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, selectedImage, safeImages.length]);

  const currentSrc = safeImages[selectedImage] || null;

  return (
    <>
      <div className="flex gap-4 w-full items-start">
        {/* Miniatures verticales (Desktop) */}
        {safeImages.length > 1 && (
          <div className="hidden lg:flex flex-col gap-3 flex-shrink-0 pr-1">
            {safeImages.slice(0, 3).map((img, idx) => (
              <button
                key={idx}
                className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                  selectedImage === idx
                    ? 'border-primary shadow-lg ring-2 ring-primary ring-offset-2'
                    : 'border-gray-200 hover:border-gray-400 hover:shadow-md'
                }`}
                onClick={() => handleThumbnailClick(idx)}
                aria-label={`Voir l'image ${idx + 1}`}
                aria-pressed={selectedImage === idx}
              >
                <div className="w-full h-full flex items-center justify-center">
                  <ImageWithFallback
                    src={img}
                    alt={`${productName || 'Produit'} - vue ${idx + 1}`}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Conteneur principal */}
        <div className="relative flex-1 w-full">
          <div
            ref={containerRef}
            className="w-full max-w-[620px] aspect-square rounded-xl border border-gray-200 shadow-lg overflow-hidden relative group hover:shadow-xl transition-shadow duration-300"
            style={{
              cursor: isZoomed ? 'zoom-in' : 'pointer'
            }}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={handleImageClick}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <ImageWithFallback
                src={currentSrc}
                alt={`${productName || 'Produit'} - image ${selectedImage + 1}`}
                className={`max-w-full max-h-full object-contain transition-transform duration-300 ${
                  isZoomed ? 'scale-150' : 'scale-100'
                }`}
                style={{
                  transformOrigin: isZoomed ? `${mousePosition.x}% ${mousePosition.y}%` : 'center',
                }}
              />
            </div>

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-none">
              {isNew && <Badge variant="success" className="shadow-md">Nouveau</Badge>}
              {isBestseller && <Badge variant="warning" className="shadow-md">Bestseller</Badge>}
            </div>
            {discount > 0 && (
              <Badge variant="danger" className="absolute top-4 right-4 shadow-md">
                -{discount}%
              </Badge>
            )}

            {/* Flèches */}
            {safeImages.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); handlePrevious(); }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  aria-label="Image précédente"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleNext(); }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  aria-label="Image suivante"
                >
                  <ChevronLeft size={20} className="rotate-180" />
                </button>
              </>
            )}

            {/* Indicateur plein écran */}
            <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <div className="bg-black/50 text-white px-3 py-1 rounded-full text-xs flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
                Agrandir
              </div>
            </div>

            {/* Compteur */}
            {safeImages.length > 1 && (
              <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-xs">
                {selectedImage + 1} / {safeImages.length}
              </div>
            )}
          </div>

          {/* Miniatures horizontales (mobile) */}
          {safeImages.length > 1 && (
            <div className="lg:hidden flex gap-3 mt-4 overflow-x-auto pb-2 w-full scrollbar-hide">
              {safeImages.slice(0, 3).map((img, idx) => (
                <button
                  key={idx}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                    selectedImage === idx
                      ? 'border-primary shadow-lg ring-2 ring-primary ring-offset-2'
                      : 'border-gray-200 hover:border-gray-400 hover:shadow-md'
                  }`}
                  onClick={() => handleThumbnailClick(idx)}
                  aria-label={`Voir l'image ${idx + 1}`}
                >
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageWithFallback
                      src={img}
                      alt={`${productName || 'Produit'} - miniature ${idx + 1}`}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Plein écran */}
      {isFullscreen && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
          onClick={handleCloseFullscreen}
        >
          <button
            onClick={handleCloseFullscreen}
            className="absolute top-4 right-4 text-white hover:text-gray-300 p-2"
            aria-label="Fermer"
          >
            <X size={32} />
          </button>
          {safeImages.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); handlePrevious(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 p-3"
                aria-label="Précédente"
              >
                <ChevronLeft size={40} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleNext(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 p-3"
                aria-label="Suivante"
              >
                <ChevronLeft size={40} className="rotate-180" />
              </button>
            </>
          )}
          <ImageWithFallback
            src={currentSrc}
            alt={`${productName || 'Produit'} - plein écran`}
            className="max-w-[90vw] max-h-[90vh] object-cover"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {safeImages.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); handleThumbnailClick(idx); }}
                className={`w-2 h-2 rounded-full transition-all ${
                  selectedImage === idx ? 'bg-white scale-125' : 'bg-white/50'
                }`}
                aria-label={`Aller à l'image ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
});
ImageGallery.displayName = 'ImageGallery';

// ---- 2.8 Liste des avis ----
const ReviewList = React.memo(({ reviews }) => {
  if (!reviews?.length) {
    return <p className="text-gray-500">Aucun avis pour le moment.</p>;
  }
  return (
    <div className="space-y-4">
      {reviews.map((review, idx) => (
        <Card key={idx} className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900">{review.author}</span>
              <RatingStars rating={review.rating} />
            </div>
            <span className="text-sm text-gray-500">{review.date}</span>
          </div>
          <p className="text-gray-600">{review.comment}</p>
        </Card>
      ))}
    </div>
  );
});
ReviewList.displayName = 'ReviewList';

// ---- 2.10 Formulaire d'avis ----
const ReviewForm = ({ productId, setReviews, user, navigate }) => {
  const [form, setForm] = useState({ author: user?.name || '', rating: 5, comment: '' });
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setMessage('Veuillez vous connecter pour publier un avis.');
      navigate('/login', { state: { from: `/product/${productId}` } });
      return;
    }
    if (!form.comment.trim()) {
      setMessage('Veuillez écrire un commentaire.');
      return;
    }
    if (form.comment.trim().length < 10) {
      setMessage('Votre commentaire doit contenir au moins 10 caractères.');
      return;
    }
    if (form.comment.trim().length > 2000) {
      setMessage('Votre commentaire ne peut pas dépasser 2000 caractères.');
      return;
    }
    if (!form.author.trim()) {
      setMessage('Veuillez entrer votre nom.');
      return;
    }

    try {
      setSubmitting(true);
      setMessage('');
      const created = await realApiService.createReview({
        productId: Number(productId),
        rating: Number(form.rating),
        comment: form.comment.trim(),
      });

      const newReview = {
        id: created?.id || Date.now(),
        author: form.author.trim() || user.name || 'Client',
        rating: Number(form.rating),
        comment: form.comment.trim(),
        date: new Date().toLocaleDateString('fr-FR'),
      };

      setReviews((prev) => [newReview, ...prev]);
      setForm((prev) => ({ ...prev, comment: '', rating: 5 }));
      setMessage('Merci ! Votre avis a été ajouté.');
    } catch (err) {
      console.error('Erreur création avis', err);
      setMessage(err?.response?.data?.message || err?.message || 'Impossible d’envoyer votre avis.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRatingClick = (rating) => {
    setForm((prev) => ({ ...prev, rating }));
  };

  const handleRatingHover = (rating) => {
    setHoveredRating(rating);
  };

  const handleRatingLeave = () => {
    setHoveredRating(0);
  };

  const ratingLabels = {
    1: 'Médiocre',
    2: 'Décevant',
    3: 'Correct',
    4: 'Très bien',
    5: 'Excellent',
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-white to-gray-50 border border-gray-200 shadow-lg">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">Partager votre avis</h3>
        <p className="text-sm text-gray-600">Aidez les autres clients à faire leur choix</p>
        {!user && (
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800 flex items-center gap-2">
              <AlertCircle size={16} />
              Connectez-vous pour publier un avis
            </p>
          </div>
        )}
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="author" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <span className="w-1 h-4 bg-primary rounded-full"></span>
              Votre nom
            </label>
            <Input
              id="author"
              name="author"
              value={form.author}
              onChange={handleChange}
              placeholder="Entrez votre nom"
              className="border-gray-300 focus:border-primary focus:ring-primary rounded-lg"
              required
              disabled={!user}
            />
          </div>

          <div 
            className="flex items-center gap-3 pl-8"
            onMouseLeave={handleRatingLeave}
          >
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRatingClick(star)}
                  onMouseEnter={() => handleRatingHover(star)}
                  disabled={!user}
                  className={`transition-transform hover:scale-110 focus:outline-none transform active:scale-95 ${!user ? 'opacity-50 cursor-not-allowed' : ''}`}
                  aria-label={`Noter ${star} étoile${star > 1 ? 's' : ''}`}
                >
                  <Star
                    size={28}
                    fill={(hoveredRating || form.rating) >= star ? '#FDCB6E' : 'none'}
                    color={(hoveredRating || form.rating) >= star ? '#FDCB6E' : '#dfe6e9'}
                    className="transition-colors"
                  />
                </button>
              ))}
            </div>
            <span className="text-sm font-semibold text-primary min-w-[80px]">
              {ratingLabels[form.rating]}
            </span>
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="comment" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <span className="w-1 h-4 bg-primary rounded-full"></span>
            Votre commentaire
          </label>
          <textarea
            id="comment"
            name="comment"
            value={form.comment}
            onChange={handleChange}
            rows={5}
            maxLength={2000}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none transition-all focus:shadow-md ${!user ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            placeholder="Décrivez votre expérience avec ce produit..."
            disabled={!user}
          />
          <p className={`text-xs ${
            form.comment.length > 1950 ? 'text-orange-500 font-medium' : 
            form.comment.length > 1900 ? 'text-yellow-600' : 'text-gray-500'
          }`}>
            {form.comment.length}/2000 caractères
            {form.comment.length > 1950 && ' (limite approchée)'}
          </p>
        </div>
        <div className="flex justify-end items-center gap-4 pt-4">
          <Button 
            type="submit" 
            variant="primary" 
            disabled={submitting || !user}
            className="px-6 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg transition-all text-sm"
          >
            {submitting ? '⏳ Envoi...' : !user ? 'Connectez-vous pour publier' : 'Publier mon avis'}
          </Button>
          {message && (
            <div className={`text-sm font-medium px-4 py-2 rounded-lg animate-fade-in ${
              message.includes('Merci') 
                ? 'bg-green-100 text-green-800 border border-green-200' 
                : 'bg-red-100 text-red-800 border border-red-200'
            }`}>
              {message}
            </div>
          )}
        </div>
      </form>
    </Card>
  );
};

// ============================================================
// 3.  HOOKS PERSONNALISÉS
// ============================================================

const useProduct = (id) => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    realApiService
      .getProductById(id, { signal: controller.signal })
      .then((data) => setProduct(data))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Impossible de charger le produit');
          console.error(err);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [id]);

  return { product, loading, error, setError, setProduct };
};

const useSimilarProducts = (product) => {
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    if (!product?.id) return;
    const controller = new AbortController();

    recommendationService
      .getProductRecommendations(product.id, 8)
      .then((items) => {
        const normalized = items.map((item) => {
          const images = Array.isArray(item?.images)
            ? item.images
            : Array.isArray(item?.imageUrls)
              ? item.imageUrls
              : Array.isArray(item?.productImages)
                ? item.productImages
                : [];

          const imageUrl =
            images[0]?.imageUrl ||
            images[0]?.url ||
            images[0]?.image ||
            item?.thumbnailUrl ||
            item?.imageUrl ||
            item?.image ||
            null;

          return {
            id: item.id,
            name: item.name,
            price: item.promotionPrice ?? item.price,
            originalPrice: item.promotionPrice ? item.price : item.originalPrice,
            rating: item.ratingAvg ?? item.rating ?? 0,
            stock: item.stock ?? 0,
            category: item.category || item.categoryName || product.category,
            images,
            imageUrl,
            thumbnailUrl: imageUrl,
            discount: item.discountPercentage || 0,
            isNew: Boolean(item.isNew),
            badge: item.badge || null,
            badgeColor: item.badgeColor || null,
            badges: Array.isArray(item.badges) ? item.badges : [],
          };
        });

        if (normalized.length > 0) {
          setRelatedProducts(normalized);
          return;
        }

        return realApiService.getProducts(0, 50, { signal: controller.signal });
      })
      .then((response) => {
        if (!response) return;
        const items = Array.isArray(response?.content)
          ? response.content
          : Array.isArray(response)
          ? response
          : [];
        const similar = getSimilarProducts(product, items, { limit: 4 });
        const similarWithBadges = similar.map((item) => ({
          ...item,
          badge: item.badge || null,
          badgeColor: item.badgeColor || null,
          badges: Array.isArray(item.badges) ? item.badges : [],
        }));
        setRelatedProducts(similarWithBadges);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err);
      });

    return () => controller.abort();
  }, [product?.id, product?.category]);

  return { relatedProducts };
};

const useReviews = (productId) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productId) return;
    const controller = new AbortController();
    setLoading(true);

    realApiService
      .getReviews(0, 20, { productId: Number(productId), signal: controller.signal })
      .then((response) => {
        const items = Array.isArray(response?.content)
          ? response.content
          : Array.isArray(response?.items)
          ? response.items
          : [];
        const normalized = items.map((r) => ({
          id: r.id,
          author: r.userName || r.userEmail || r.author || 'Client',
          rating: Number(r.rating ?? 0),
          comment: r.comment || 'Aucun commentaire',
          date: r.createdAt ? new Date(r.createdAt).toLocaleDateString('fr-FR') : '—',
        }));
        setReviews(normalized);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [productId]);

  return { reviews, setReviews, loading };
};

const useCartActions = ({
  product,
  quantity,
  user,
  refreshCartCount,
  addItem,
  navigate,
  onSuccess,
}) => {
  const [adding, setAdding] = useState(false);

  const handleAddToCart = async () => {
    if (!product) return;
    try {
      setAdding(true);
      await addItem(product, quantity);
      await refreshCartCount();
      onSuccess?.();
    } catch (err) {
      console.error('Add to cart failed', err);
      throw err;
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!user?.id) {
      navigate('/login', { state: { from: `/product/${product?.id}` } });
      return;
    }
    try {
      setAdding(true);
      await userService.addToCart(user.id, product.id, quantity);
      await refreshCartCount();
      navigate('/checkout');
    } catch (err) {
      console.error('Buy now failed', err);
      throw err;
    } finally {
      setAdding(false);
    }
  };

  return { handleAddToCart, handleBuyNow, adding };
};

// ============================================================
// 4.  COMPOSANT PRINCIPAL
// ============================================================
export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshCartCount } = useAuth();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { isInWishlist, toggleWishlist } = useWishlist();

  // États locaux
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [errorMessage, setErrorMessage] = useState(null);

  // Hooks personnalisés
  const { product, loading, error, setError, setProduct } = useProduct(id);

  // Initialisation des variantes par défaut
  useEffect(() => {
    if (product?.colors?.length > 0 && !selectedColor) {
      setSelectedColor(product.colors[0]);
    }
    if (product?.sizes?.length > 0 && !selectedSize) {
      setSelectedSize(product.sizes[0]);
    }
  }, [product]);

  const { relatedProducts } = useSimilarProducts(product);
  const [frequentlyBoughtTogether, setFrequentlyBoughtTogether] = useState([]);
  const [fbtLoading, setFbtLoading] = useState(false);

  useEffect(() => {
    if (!product?.id) {
      setFrequentlyBoughtTogether([]);
      return;
    }

    let isActive = true;
    setFbtLoading(true);

    recommendationService
      .getProductRecommendations(product.id, 4)
      .then((items) => {
        if (!isActive) return;
        setFrequentlyBoughtTogether(items.filter((item) => Number(item.id) !== Number(product.id)));
      })
      .catch(() => {
        if (isActive) setFrequentlyBoughtTogether([]);
      })
      .finally(() => {
        if (isActive) setFbtLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [product?.id]);

  const { reviews, setReviews, loading: reviewsLoading } = useReviews(id);
  const handleWishlistToggle = async () => {
    if (!user?.id) {
      toast('Connectez-vous pour ajouter un produit aux favoris', 'info');
      navigate('/login', { state: { from: `/product/${product?.id}` } });
      return;
    }
    
    if (user?.role === 'ADMIN') {
      toast('Les administrateurs ne peuvent pas ajouter de produits aux favoris', 'info');
      return;
    }
    
    const wasInWishlist = isInWishlist(product?.id);
    const success = await toggleWishlist(product?.id);
    if (success) {
      toast(wasInWishlist ? 'Produit retiré de la liste de souhaits' : 'Produit ajouté à la liste de souhaits', 'success');
    } else {
      toast('Erreur lors de la mise à jour de la liste de souhaits', 'error');
    }
  };
  const { handleAddToCart, handleBuyNow, adding } = useCartActions({
    product,
    quantity,
    user,
    refreshCartCount,
    addItem,
    navigate,
    onSuccess: () => {
      setShowSuccessModal(true);
      setTimeout(() => setShowSuccessModal(false), 3000);
    },
  });

  // Mise à jour du produit avec la moyenne des avis (utilise la valeur du Backend)
  useEffect(() => {
    if (product && reviews.length) {
      setProduct((prev) => ({
        ...prev,
        reviewsCount: reviews.length,
        rating: product.ratingAvg || product.rating || 0,
      }));
    }
  }, [reviews, product]);

  // Gestion des erreurs globales
  useEffect(() => {
    if (error) {
      setErrorMessage(error);
      const timer = setTimeout(() => setErrorMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Récupération des images du produit
  const images = useMemo(() => {
    if (!product) return [];
    return getAllProductImages(product);
  }, [product]);

  // Calcul du prix et de la réduction (utilise calculatedPrice du backend)
  const priceInfo = useMemo(() => {
    if (!product) return { finalPrice: null, originalPrice: null, discount: 0 };
    const basePrice = Number(product.price) || 0;
    const calculatedPrice = Number(product.calculatedPrice) || Number(product.promotionPrice) || 0;
    const salePrice = Number(product.salePrice) || 0;
    const discountedPrice = Number(product.discountedPrice) || 0;
    const finalPrice = calculatedPrice || salePrice || discountedPrice || basePrice;
    const originalPrice = Number(product.originalPrice) || basePrice;
    const discount =
      finalPrice && originalPrice && originalPrice > finalPrice
        ? Math.round((1 - finalPrice / originalPrice) * 100)
        : 0;
    return { finalPrice, originalPrice, discount };
  }, [product]);

  // États de chargement et d'erreur
  if (loading) return (
    <div className="w-full pb-12 bg-gradient-to-b from-gray-50 to-white min-h-screen">
      <div className="container">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 lg:items-start">
          <div className="w-full lg:w-[30%]">
            <div className="aspect-square bg-gray-200 rounded-xl animate-pulse w-full max-w-[500px] md:max-w-[420px]" />
          </div>
          <div className="w-full lg:w-[70%] space-y-6">
            <div className="h-8 bg-gray-200 rounded-lg animate-pulse w-1/3" />
            <div className="h-12 bg-gray-200 rounded-lg animate-pulse w-3/4" />
            <div className="h-6 bg-gray-200 rounded-lg animate-pulse w-1/4" />
            <div className="h-24 bg-gray-200 rounded-2xl animate-pulse" />
            <div className="h-16 bg-gray-200 rounded-lg animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
  
  if (error || !product) {
    return (
      <div className="w-full pb-12 bg-gradient-to-b from-gray-50 to-white min-h-screen">
        <div className="container">
          <EmptyState
            icon={<AlertCircle size={64} className="text-gray-300" />}
            title="Produit non trouvé"
            description={error || 'Le produit que vous recherchez n\'existe pas.'}
            action={
              <Button
                variant="primary"
                icon={<ChevronLeft size={16} />}
                onClick={() => navigate('/products')}
              >
                Retour aux produits
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  // ============================================================
  // 5.  RENDU PRINCIPAL
  // ============================================================
  return (
    <div className="w-full pb-12 bg-gradient-to-b from-gray-50 to-white min-h-screen">
      <div className="container">
        <Breadcrumb
          items={[
            { label: 'Produits', path: '/products' },
            { label: product.name },
          ]}
        />

        {/* Toast de succès */}
        {showSuccessModal && (
          <div
            className="fixed top-28 right-4 max-w-sm bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 text-green-800 p-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 animate-slide-in-right"
            role="alert"
          >
            <div className="bg-green-100 p-2 rounded-full">
              <Check size={20} className="text-green-600" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <span className="font-semibold">Produit ajouté au panier !</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/cart')}
              className="text-green-700 hover:bg-green-100"
            >
              Voir le panier
            </Button>
          </div>
        )}

        {/* Message d'erreur global */}
        {errorMessage && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-danger-50 border border-danger text-danger text-sm mb-4 mt-4">
            <AlertCircle size={20} aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Grille principale */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 lg:items-start mt-4">
          {/* Colonne images - Galerie premium */}
          <div className="w-full lg:w-[35%] flex justify-center lg:justify-start lg:pr-4">
            <ImageGallery
              images={images}
              selectedImage={selectedImage}
              onSelect={setSelectedImage}
              discount={priceInfo.discount}
              isNew={product.isNew || false}
              isBestseller={product.isBestseller || false}
              productName={product.name}
            />
          </div>

          {/* Colonne informations produit */}
          <div className="w-full lg:w-[70%] space-y-6 lg:space-y-8">
            {/* Catégorie et stock badges */}
            <div className="flex items-center gap-3 flex-wrap justify-between">
              <div className="flex items-center gap-3 flex-wrap">
                {product.category && (
                  <Badge 
                    isCategory={true} 
                    categoryName={product.category}
                    size="md"
                  />
                )}
                <Badge
                  variant={product.stock > 0 ? 'success' : 'danger'}
                  size="md"
                  className={`px-3 py-1.5 rounded-full ${product.stock > 0 ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'}`}
                >
                  {product.stock > 0 ? '✓ En stock' : 'Rupture de stock'}
                </Badge>
                {product.brand && (
                  <span className="text-sm text-gray-500 font-medium">• {product.brand}</span>
                )}
              </div>
              <SocialShareButtons 
                productName={product.name}
                productUrl={typeof window !== 'undefined' ? window.location.href : ''}
              />
            </div>

            {/* Nom du produit */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">{product.name}</h1>

            {/* Avis et statut */}
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <RatingStars
                  rating={product.rating || 0}
                  count={product.reviewsCount ?? reviews.length}
                />
                {product.reviewsCount > 0 && (
                  <span className="text-sm text-gray-500">
                    {(product.rating || 0).toFixed(1)}/5
                  </span>
                )}
              </div>
              {product.verified && (
                <Badge variant="success" size="sm" className="flex items-center gap-1">
                  <Check size={12} />
                  Vérifié
                </Badge>
              )}
            </div>

            {/* Prix */}
            <div>
              <div className="flex items-baseline gap-4 flex-wrap">
                <span className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900">
                  {formatPrice(priceInfo.finalPrice, 'TND')}
                </span>
                {priceInfo.discount > 0 && (
                  <>
                    <span className="text-lg md:text-xl text-gray-400 line-through">
                      {formatPrice(priceInfo.originalPrice, 'TND')}
                    </span>
                    <Badge variant="danger" size="lg">-{priceInfo.discount}%</Badge>
                  </>
                )}
              </div>
              {product.pricePerUnit && (
                <div className="text-sm text-gray-500 mt-2">
                  {product.pricePerUnit} / {product.unit}
                </div>
              )}
            </div>

            {/* Description courte */}
            {product.description && (
              <div>
                <p className="text-gray-700 leading-relaxed break-words whitespace-pre-line text-lg">
                  {product.description}
                </p>
              </div>
            )}

            {/* Variantes de produit (Taille/Couleur) */}
            {(product.colors && product.colors.length > 0) && (
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <span className="w-1 h-4 bg-primary rounded-full"></span>
                  Couleur
                </label>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map((color, idx) => (
                    <button
                      key={idx}
                      className={`w-12 h-12 rounded-full border-2 transition-all hover:scale-110 ${
                        selectedColor === color ? 'border-primary ring-2 ring-primary ring-offset-2 shadow-lg' : 'border-gray-300 hover:border-gray-400'
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setSelectedColor(color)}
                      aria-label={`Couleur ${color}`}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            )}

            {(product.sizes && product.sizes.length > 0) && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <span className="w-1 h-4 bg-primary rounded-full"></span>
                    Taille
                  </label>
                  <SizeGuide category={product.category} />
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.sizes.map((size, idx) => (
                    <button
                      key={idx}
                      className={`px-5 py-3 rounded-xl border-2 font-medium transition-all hover:scale-105 ${
                        selectedSize === size 
                          ? 'border-primary bg-primary text-white shadow-lg' 
                          : 'border-gray-300 hover:border-gray-400 text-gray-700 hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedSize(size)}
                      aria-label={`Taille ${size}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Compte à rebours promotion */}
            {priceInfo.discount > 0 && product.promotionEnd && (
              <div className="bg-gradient-to-r from-orange-50 to-red-50 p-4 rounded-xl border border-orange-200">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">🔥</span>
                  <span className="font-bold text-orange-700">Offre limitée</span>
                </div>
                <div className="flex items-center gap-3">
                  <CountdownTimer endDate={product.promotionEnd} />
                </div>
              </div>
            )}

            {/* Sélecteur de quantité */}
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-1 h-4 bg-primary rounded-full"></span>
                Quantité
              </label>
              <QuantitySelector
                id="quantity"
                quantity={quantity}
                onChange={setQuantity}
                max={product.stock > 0 ? product.stock : 10}
              />
            </div>

            {/* Boutons d'action horizontaux */}
            <div className="flex items-center gap-3 flex-wrap">
              <Button
                variant="primary"
                size="lg"
                onClick={handleAddToCart}
                disabled={adding || product.stock <= 0}
                className="flex-1 min-w-[200px]"
              >
                {adding ? (
                  <>
                    <span className="spinner spinner-sm" /> Ajout en cours...
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} /> Ajouter au panier
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={handleBuyNow}
                disabled={adding || product.stock <= 0}
                className="flex-1 min-w-[180px]"
              >
                Acheter maintenant
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleWishlistToggle}
                className={isInWishlist(product?.id) ? 'bg-red-500 text-white border-red-500 hover:bg-red-600' : ''}
                aria-label={isInWishlist(product?.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              >
                <Heart size={20} fill={isInWishlist(product?.id) ? 'currentColor' : 'none'} />
              </Button>
            </div>

            {/* Disponibilité par magasin */}
            {product.stores && product.stores.length > 0 && (
              <StoreAvailability stores={product.stores} />
            )}


          </div>
        </div>

        {/* ====================== TABS ====================== */}
        <div className="mt-16 border-t border-gray-200 pt-10">
          <div className="flex gap-6 md:gap-8 border-b border-gray-200 mb-8 overflow-x-auto" role="tablist">
            {['description', 'specifications', 'reviews'].map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                className={`pb-4 px-2 transition-all border-b-2 whitespace-nowrap ${
                  activeTab === tab
                    ? 'border-primary text-primary font-bold'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab(tab)}
              >
                <span className="text-base md:text-lg">
                  {tab === 'description' && 'Description'}
                  {tab === 'specifications' && 'Spécifications'}
                  {tab === 'reviews' && `Avis (${product.reviewsCount ?? reviews.length})`}
                </span>
              </button>
            ))}
          </div>

          <div className="animate-fade-in">
            {activeTab === 'description' && (
              <div>
                <h4 className="text-xl font-bold text-gray-900 mb-4">À propos de ce produit</h4>
                <p className="text-gray-600 leading-relaxed break-words whitespace-pre-line text-lg">
                  {product.detailedDescription && product.detailedDescription.length > 0
                    ? product.detailedDescription
                    : (product.description || 'Aucune description disponible.')}
                </p>
              </div>
            )}

            {activeTab === 'specifications' && (
              <div>
                <h4 className="text-xl font-bold text-gray-900 mb-4">Spécifications techniques</h4>
                {product.specifications && Object.keys(product.specifications).length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between p-4 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-700">{key}</span>
                        <span className="text-gray-900">{value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">Aucune spécification disponible.</p>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-8">
                <ReviewForm
                  productId={product.id}
                  setReviews={setReviews}
                  user={user}
                  navigate={navigate}
                />
                <ReviewList reviews={reviews} />
              </div>
            )}
          </div>
        </div>

        {/* ====================== PRODUITS SIMILAIRES ====================== */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 border-t border-gray-200 pt-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Produits similaires</h3>
              <Link to="/products" className="text-primary hover:text-primary-700 font-medium text-sm flex items-center gap-1">
                Voir tout <ChevronLeft size={16} className="rotate-180" />
              </Link>
            </div>
            <PremiumCarousel
              itemsToShow={{ mobile: 2, tablet: 3, desktop: 4 }}
              gap={24}
              showArrows={true}
              showDots={true}
              autoPlay={false}
            >
              {relatedProducts.map((related) => (
                <ProductCard
                  key={related.id}
                  product={related}
                  userRole={user?.role || 'USER'}
                />
              ))}
            </PremiumCarousel>
          </div>
        )}

        {frequentlyBoughtTogether.length > 0 && (
          <div className="mt-16 border-t border-gray-200 pt-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Souvent achetés ensemble</h3>
            </div>
            {fbtLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, index) => (
                  <div key={index} className="h-72 rounded-2xl bg-gray-100 animate-pulse" />
                ))}
              </div>
            ) : (
              <PremiumCarousel
                itemsToShow={{ mobile: 2, tablet: 3, desktop: 4 }}
                gap={24}
                showArrows={true}
                showDots={true}
                autoPlay={false}
              >
                {frequentlyBoughtTogether.map((related) => (
                  <ProductCard
                    key={related.id}
                    product={related}
                    userRole={user?.role || 'USER'}
                  />
                ))}
              </PremiumCarousel>
            )}
          </div>
        )}

      </div>
    </div>
  );
}