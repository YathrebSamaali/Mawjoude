// src/public/pages/Promotions/PromotionsPage.jsx
import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, AlertCircle, BadgePercent, Bell,
  Diamond, Eye, Facebook, Flame, Gift, Heart,
  Instagram, Mail, MapPin, Phone, Package,
  Percent, ShoppingBag, Sparkle, Star, Timer,
  Twitter, Youtube, TrendingUp, Tag, Check, Search, X, Grid3X3, List, ChevronDown, ChevronUp
} from 'lucide-react';
import { useAuth } from '../../../shared/hooks/useAuth';
import { useCart } from '../../../shared/contexts/CartContext';
import { useToast } from '../../../shared/contexts/ToastContext';
import { useWishlist } from '../../../shared/contexts/WishlistContext';
import userService from '../../../services/userService';
import realApiService from '../../../services/realApiService';
import { mapApiProductToPromotion, normalizeApiItems } from '../../../shared/utils/promotionUtils';
import PageState from '../../../shared/components/ui/PageState';
import Breadcrumb from "../../../shared/components/ui/Breadcrumb";
import ProductCard from '../../../shared/components/ui/ProductCard';
import Button from '../../../shared/components/ui/Button';
import Badge from '../../../shared/components/ui/Badge';
import Pagination from '../../../shared/components/ui/Pagination';
import CategoryHeader from '../Categories/Category/components/CategoryHeader/CategoryHeader';

// ============================================================
// ANIMATION HOOK
// ============================================================
const useIntersectionObserver = (options = {}) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px', ...options }
    );
    const currentRef = ref.current;
    if (currentRef) observer.observe(currentRef);
    return () => { if (currentRef) observer.unobserve(currentRef); };
  }, [options]);

  return [ref, isVisible];
};

// ============================================================
// COUNTDOWN TIMER
// ============================================================
const CountdownTimer = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const diff = new Date(targetDate) - now;
      if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60)
      };
    };
    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <div className="flex items-center gap-1 text-sm font-mono text-gray-600">
      <div className="flex flex-col items-center bg-gray-100 px-2 py-1 rounded min-w-32">
        <span className="font-bold">{String(timeLeft.days).padStart(2, '0')}</span>
        <span className="text-[10px] uppercase">J</span>
      </div>
      <span>:</span>
      <div className="flex flex-col items-center bg-gray-100 px-2 py-1 rounded min-w-32">
        <span className="font-bold">{String(timeLeft.hours).padStart(2, '0')}</span>
        <span className="text-[10px] uppercase">H</span>
      </div>
      <span>:</span>
      <div className="flex flex-col items-center bg-gray-100 px-2 py-1 rounded min-w-32">
        <span className="font-bold">{String(timeLeft.minutes).padStart(2, '0')}</span>
        <span className="text-[10px] uppercase">M</span>
      </div>
      <span>:</span>
      <div className="flex flex-col items-center bg-gray-100 px-2 py-1 rounded min-w-32">
        <span className="font-bold">{String(timeLeft.seconds).padStart(2, '0')}</span>
        <span className="text-[10px] uppercase">S</span>
      </div>
    </div>
  );
};

// ============================================================
// PROMOTION BANNER
// ============================================================
const PromotionBanner = ({ banner }) => {
  return (
    <div className="rounded-2xl p-6 md:p-8 text-white relative overflow-hidden bg-gradient-primary">
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex-1">
          <Badge variant="primary" className="mb-2">
            {banner.badge}
          </Badge>
          <h2 className="text-2xl md:text-3xl font-bold">{banner.title}</h2>
          <p className="opacity-90 max-w-md">{banner.subtitle}</p>
          {banner.countdown && <div className="mt-3"><CountdownTimer targetDate={banner.countdown} /></div>}
          <Link to={banner.ctaLink} className="inline-flex items-center gap-2 mt-4 bg-white/20 hover:bg-white/30 px-5 py-2 rounded-full text-sm font-semibold transition-colors">
            {banner.ctaText} <ArrowRight size={16} />
          </Link>
        </div>
        <div className="text-6xl md:text-8xl flex-shrink-0">
          {banner.emoji}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// PROMOTIONS SIDEBAR
// ============================================================
const PromotionsSidebar = ({ filters = {}, onChange }) => {
  const [expandedSections, setExpandedSections] = useState({
    price: true,
    rating: true,
    availability: true,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const update = (changes) => {
    onChange?.({
      ...filters,
      ...changes,
    });
  };

  const hasActiveFilters = () => {
    return filters.minPrice ||
           filters.maxPrice ||
           filters.minRating > 0 ||
           filters.available;
  };

  return (
    <aside className="flex-shrink-0 w-64">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">
            Filtres
          </h3>
          {hasActiveFilters() && (
            <button
              onClick={() => onChange({ minPrice: '', maxPrice: '', minRating: 0, available: false })}
              className="flex items-center gap-1 text-xs text-primary hover:text-primary-dark transition-colors"
            >
              <X size={14} />
              Réinitialiser
            </button>
          )}
        </div>

        <div className="p-5 space-y-4">
          {/* Prix */}
          <div className="border-b border-gray-100 pb-4">
            <button
              onClick={() => toggleSection('price')}
              className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-3 hover:text-gray-900 transition-colors"
            >
              Prix
              {expandedSections.price ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {expandedSections.price && (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice || ""}
                  onChange={(e) => update({ minPrice: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                />
                <span className="text-gray-400">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice || ""}
                  onChange={(e) => update({ maxPrice: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                />
              </div>
            )}
          </div>

          {/* Note */}
          <div className="border-b border-gray-100 pb-4">
            <button
              onClick={() => toggleSection('rating')}
              className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-3 hover:text-gray-900 transition-colors"
            >
              Note
              {expandedSections.rating ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {expandedSections.rating && (
              <div className="space-y-2">
                {[4, 3, 2, 1].map((rating) => (
                  <label key={rating} className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={filters.minRating >= rating}
                      onChange={(e) => update({ minRating: e.target.checked ? rating : 0 })}
                      className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary transition-all"
                    />
                    <span className="group-hover:text-gray-900 transition-colors">
                      {rating}★ & above
                    </span>
                  </label>
                ))}
                <label className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={filters.minRating === 5}
                    onChange={(e) => update({ minRating: e.target.checked ? 5 : 0 })}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary transition-all"
                  />
                  <span className="group-hover:text-gray-900 transition-colors">
                    5★ only
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* Disponibilité */}
          <div>
            <button
              onClick={() => toggleSection('availability')}
              className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-3 hover:text-gray-900 transition-colors"
            >
              Disponibilité
              {expandedSections.availability ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {expandedSections.availability && (
              <div className="space-y-3">
                <label className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={Boolean(filters.available)}
                    onChange={(e) => update({ available: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary transition-all"
                  />
                  <span className="group-hover:text-gray-900 transition-colors">
                    Disponible uniquement
                  </span>
                </label>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};

// ============================================================
// MAIN PAGE
// ============================================================
export default function PromotionsPage() {
  const { user, refreshCartCount } = useAuth();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [promotions, setPromotions] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [promotionsError, setPromotionsError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [heroRef, heroVisible] = useIntersectionObserver({ threshold: 0.2 });
  const [promotionsRef, promotionsVisible] = useIntersectionObserver();
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    minRating: 0,
    available: false,
  });

  const itemsPerPage = 9;

  useEffect(() => {
    loadPromotions();
  }, []);

  const bannersData = [
    {
      id: 1,
      title: 'Soldes d\'été',
      subtitle: 'Profitez de réductions exceptionnelles jusqu\'à -50%',
      badge: '🔥 Offres limitées',
      ctaText: 'Découvrir les offres',
      ctaLink: '/promotions',
      emoji: '☀️',
      background: 'linear-gradient(135deg, #FF6B6B, #EE5A24)',
      countdown: '2026-08-15T23:59:59'
    },
    {
      id: 2,
      title: 'Flash Sale',
      subtitle: 'Des offres éphémères à ne pas manquer !',
      badge: '⚡ Vente flash',
      ctaText: 'Voir les offres flash',
      ctaLink: '/promotions?filter=flash',
      emoji: '⚡',
      background: 'linear-gradient(135deg, #6C5CE7, #A29BFE)',
      countdown: '2026-07-10T23:59:59'
    }
  ];

  const loadPromotions = async () => {
    setLoading(true);
    setPromotionsError(null);
    try {
      let items = [];
      // Utiliser directement l'endpoint products comme fallback car l'endpoint search/advanced a des erreurs backend
      const fallbackResponse = await realApiService.getProducts(0, 100);
      items = normalizeApiItems(fallbackResponse).filter(p => {
        const orig = Number(p.price ?? 0);
        const disc = Number(p.promotionPrice ?? p.price ?? 0);
        return disc > 0 && orig > disc;
      });
      const promotionsList = items.map(mapApiProductToPromotion).filter(p => p.discount > 0);
      setPromotions(promotionsList);
    } catch (err) {
      console.error('Erreur chargement promotions', err);
      setPromotionsError('Impossible de charger les promotions pour le moment.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (product) => {
    try {
      await addItem(product, 1);
      await refreshCartCount();
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (err) {
      console.error('Erreur ajout panier', err);
      toast('Erreur lors de l\'ajout au panier', 'error');
    }
  };

  const handleToggleWishlist = async (product) => {
    if (!user?.id) {
      toast('Connectez-vous pour ajouter un produit aux favoris', 'info');
      navigate('/login', { state: { from: '/promotions' } });
      return;
    }
    
    if (user?.role === 'ADMIN') {
      toast('Les administrateurs ne peuvent pas ajouter de produits aux favoris', 'info');
      return;
    }
    
    const wasInWishlist = isInWishlist(product.id);
    const success = await toggleWishlist(product.id);
    if (success) {
      toast(wasInWishlist ? 'Produit retiré de la liste de souhaits' : 'Produit ajouté à la liste de souhaits', 'success');
    } else {
      toast('Erreur lors de la mise à jour de la liste de souhaits', 'error');
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters({ minPrice: '', maxPrice: '', minRating: 0, available: false });
    setSearchQuery('');
    setCurrentPage(1);
  };

  const getFilteredPromotions = () => {
    let filtered = [...promotions];
    
    // Apply active filter
    switch (activeFilter) {
      case 'flash': filtered = filtered.filter(p => p.isFlashSale); break;
      case 'new': filtered = filtered.filter(p => p.isNew); break;
      case 'best': filtered = [...filtered].sort((a, b) => b.discount - a.discount); break;
      default: break;
    }
    
    // Apply search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.name?.toLowerCase().includes(q) || 
        p.category?.toLowerCase().includes(q)
      );
    }
    
    // Apply price filters
    if (filters.minPrice) {
      filtered = filtered.filter(p => p.price >= Number(filters.minPrice));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(p => p.price <= Number(filters.maxPrice));
    }
    
    // Apply rating filter
    if (filters.minRating > 0) {
      filtered = filtered.filter(p => p.rating >= filters.minRating);
    }
    
    // Apply availability filter
    if (filters.available) {
      filtered = filtered.filter(p => p.stock > 0);
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'price-asc': filtered.sort((a, b) => a.price - b.price); break;
      case 'price-desc': filtered.sort((a, b) => b.price - a.price); break;
      case 'rating': filtered.sort((a, b) => b.rating - a.rating); break;
      case 'discount': filtered.sort((a, b) => b.discount - a.discount); break;
      default: filtered.sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));
    }
    
    return filtered;
  };

  const filteredPromotions = getFilteredPromotions();
  const totalPages = Math.max(1, Math.ceil(filteredPromotions.length / itemsPerPage));
  const currentPromotions = filteredPromotions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  return (
    <>
      {/* Toast de succès */}
      {showSuccessToast && (
        <div
          className="fixed top-28 right-0 max-w-sm bg-success-50 border border-success text-success p-4 rounded-lg shadow-xl flex items-center gap-3 z-50"
          role="alert"
        >
          <Check size={20} aria-hidden="true" />
          <span className="flex-1">Produit ajouté au panier !</span>
          <Button variant="ghost" size="sm" onClick={() => navigate('/cart')}>
            Voir le panier
          </Button>
        </div>
      )}
      
      <div className="w-full min-h-screen bg-gray-50 pb-8">
        <div className="container">
          <Breadcrumb items={[{ label: 'Promotions' }]} />

          <CategoryHeader
            title="Nos Promotions"
            description="Découvrez tous nos produits en promotion avec des réductions exceptionnelles"
            productCount={filteredPromotions.length}
            className="mt-4"
          />

          <div className="flex flex-col lg:flex-row gap-4 items-start">
            <PromotionsSidebar
              filters={filters}
              onChange={handleFilterChange}
            />

            <section className="flex-1 w-full">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                <form className="search-input-with-icon rounded-full" onSubmit={(e) => e.preventDefault()}>
                  <Search size={16} className="search-icon-inside" />
                  <input
                    type="text"
                    placeholder="Rechercher des promotions..."
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                    aria-label="Recherche de promotions"
                  />
                  {searchQuery && (
                    <button type="button" className="clear-button" onClick={() => { setSearchQuery(''); setCurrentPage(1); }}>
                      <X size={14} />
                    </button>
                  )}
                </form>
                
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 whitespace-nowrap">Trier par</span>
                  <select
                    value={sortBy}
                    onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  >
                    <option value="featured">Sélection</option>
                    <option value="price-asc">Prix croissant</option>
                    <option value="price-desc">Prix décroissant</option>
                    <option value="discount">Réduction</option>
                    <option value="rating">Meilleures notes</option>
                  </select>
                  
                  <div className="flex gap-1 p-1 bg-gray-100 rounded-lg ml-2">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                      aria-label="Vue grille"
                    >
                      <Grid3X3 size={18} />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                      aria-label="Vue liste"
                    >
                      <List size={18} />
                    </button>
                  </div>
                </div>
              </div>
              
              {(searchQuery || filters.minPrice || filters.maxPrice || filters.minRating > 0 || filters.available) && (
                <div className="mb-4">
                  <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                    Effacer les filtres <X size={14} />
                  </Button>
                </div>
              )}

              <div ref={promotionsRef}>
                <PageState
                  loading={loading}
                  error={promotionsError}
                  empty={!loading && !promotionsError && filteredPromotions.length === 0}
                  emptyTitle="Aucune promotion trouvée"
                  emptyDescription="Revenez bientôt pour découvrir nos nouvelles offres."
                  emptyAction={<Button variant="primary" as={Link} to="/products">Parcourir les produits <ArrowRight size={16} /></Button>}
                  onRetry={loadPromotions}
                  onGoHome={() => navigate('/')}
                  loadingTitle="Chargement des promotions"
                  loadingDescription="Nous préparons les meilleures offres pour vous."
                >
                  <>
                    <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 lg:gap-6' : 'grid-cols-1 gap-6'} transition-all duration-700 ${promotionsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                      {currentPromotions.map((promotion, index) => (
                        <ProductCard
                          key={promotion.id}
                          product={promotion}
                          onAddToCart={handleAddToCart}
                          onToggleWishlist={handleToggleWishlist}
                          index={index}
                          viewMode={viewMode}
                          userRole={user?.role || 'USER'}
                        />
                      ))}
                    </div>

                    {totalPages > 1 && (
                      <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        totalItems={filteredPromotions.length}
                        itemsPerPage={itemsPerPage}
                      />
                    )}
                  </>
                </PageState>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}