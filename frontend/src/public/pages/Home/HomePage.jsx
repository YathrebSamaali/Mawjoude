// src/public/pages/Home/HomePage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Tag, ShoppingBag, Star, Heart, Truck, ShieldCheck, Store } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import realApiService from '../../../services/realApiService';
import { useCart } from '../../../shared/contexts/CartContext';
import { useWishlist } from '../../../shared/contexts/WishlistContext';
import { useToast } from '../../../shared/contexts/ToastContext';
import { formatPrice } from '../../../shared/utils/formatters';
import { getMainProductImage } from '../../../shared/utils/imageUtils';
import { mapApiProductToPromotion } from '../../../shared/utils/promotionUtils';

const FALLBACK_CATEGORIES = [
  { id: 1, name: 'High-Tech & Électronique', imageUrl: '/assets/categories/high.jpg' },
  { id: 2, name: 'Mode & Accessoires', imageUrl: '/assets/categories/mode.jpg' },
  { id: 3, name: 'Maison & Décoration', imageUrl: '/assets/categories/maison.jpg' },
  { id: 4, name: 'Beauté & Soins', imageUrl: '/assets/categories/beauté.jpg' },
  { id: 5, name: 'Électroménager', imageUrl: '/assets/categories/electromanger.jpg' },
  { id: 6, name: 'Jeux & Sport', imageUrl: '/assets/categories/jeux.jpg' },
];

export default function HomePage() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [recommended, setRecommended] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { toast } = useToast();

  useEffect(() => {
    let mounted = true;
    async function loadHome() {
      try {
        const [catRes, recRes, promoRes] = await Promise.all([
          realApiService.getCategories().catch(() => []),
          realApiService.getRecommendationsForYou(8).catch(() => []),
          realApiService.getPromotions().catch(() => []),
        ]);
        if (!mounted) return;
        const cats = Array.isArray(catRes) ? catRes.filter((c) => !c.parentId) : [];
        if (cats.length) setCategories(cats);
        if (Array.isArray(recRes)) setRecommended(recRes);
        if (Array.isArray(promoRes)) setPromotions(promoRes.map(mapApiProductToPromotion));
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadHome();
    return () => {
      mounted = false;
    };
  }, []);

  const handleAddToCart = async (product) => {
    await addItem(product, 1);
    toast(`${product.name} ajouté au panier`, 'success');
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-secondary via-secondary-light to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary-light text-xs font-semibold">
              <Sparkles size={14} /> Marketplace Intelligente Multi-Vendeurs
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
              Découvrez des produits adaptés à vos envies
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-xl">
              Explorez des milliers d’articles vérifiés auprès de vendeurs locaux et profitez de recommandations intelligentes et d’offres exclusives.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition-all shadow-lg shadow-primary/25"
              >
                Explorer le catalogue <ArrowRight size={18} />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 text-white font-semibold hover:bg-white/20 transition-all"
              >
                Créer un compte
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 text-xs sm:text-sm text-slate-300">
              <div className="flex items-center gap-2"><Truck size={16} className="text-primary-light" /> Livraison 48h</div>
              <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-primary-light" /> Vendeurs vérifiés</div>
              <div className="flex items-center gap-2"><Store size={16} className="text-primary-light" /> Retours faciles</div>
            </div>
          </div>
          <div className="hidden lg:flex justify-center">
            <img
              src="/assets/images/hero.png"
              alt="Mawjoud Shopping"
              className="max-h-96 w-auto rounded-2xl object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Catégories populaires</h2>
          <Link to="/products" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            Tout voir <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-primary hover:shadow-md transition-all"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={cat.imageUrl || '/assets/categories/high.jpg'}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-3 text-center">
                <p className="text-sm font-semibold text-slate-800 truncate">{cat.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <Sparkles size={22} className="text-primary" />
            <h2 className="text-2xl font-bold text-slate-900">Produits recommandés</h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            Voir plus <ArrowRight size={15} />
          </Link>
        </div>

        {loading && recommended.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 bg-white rounded-xl border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommended.slice(0, 8).map((product) => {
              const price = product.promotionPrice ?? product.price;
              const liked = isInWishlist(product.id);
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <Link to={`/products/${product.id}`}>
                      <img
                        src={getMainProductImage(product)}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className={`absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 shadow-sm ${
                        liked ? 'text-red-500' : 'text-slate-500 hover:text-red-500'
                      }`}
                      aria-label="Ajouter aux favoris"
                    >
                      <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
                    </button>
                    {product.promotionPrice && product.promotionPrice < product.price && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold">
                        -{Math.round(((product.price - product.promotionPrice) / product.price) * 100)}%
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <span className="text-xs text-slate-500 mb-1">{product.category}</span>
                    <Link
                      to={`/products/${product.id}`}
                      className="font-semibold text-slate-900 hover:text-primary line-clamp-2 mb-2"
                    >
                      {product.name}
                    </Link>
                    <div className="flex items-center gap-1 text-xs text-amber-500 mb-3">
                      <Star size={14} fill="currentColor" />
                      <span className="font-semibold text-slate-700">{Number(product.ratingAvg || 4.8).toFixed(1)}</span>
                      <span className="text-slate-400">({product.ratingCount || 12})</span>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-lg font-bold text-slate-900">{formatPrice(price)}</span>
                        {product.promotionPrice && product.promotionPrice < product.price && (
                          <span className="block text-xs text-slate-400 line-through">{formatPrice(product.price)}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock === 0}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-dark disabled:opacity-50"
                      >
                        <ShoppingBag size={14} /> Ajouter
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Promotions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-amber-200 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2.5">
              <Tag size={22} className="text-primary" />
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Promotions du moment</h2>
                <p className="text-sm text-slate-600">Profitez de nos meilleures réductions avant épuisement</p>
              </div>
            </div>
            <Link to="/products?promo=true" className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark">
              Toutes les promotions
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {promotions.slice(0, 4).map((promo) => (
              <Link
                key={promo.id}
                to={`/products/${promo.id}`}
                className="bg-white rounded-xl border border-amber-100 p-3 flex items-center gap-3 hover:shadow-md transition-shadow"
              >
                <img
                  src={getMainProductImage({ thumbnailUrl: promo.imageUrl })}
                  alt={promo.name}
                  className="w-16 h-16 rounded-lg object-cover shrink-0 bg-slate-100"
                />
                <div className="min-w-0 flex-1">
                  <span className="inline-block px-2 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold mb-1">
                    -{promo.discount}%
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 truncate">{promo.name}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-bold text-primary-dark">{formatPrice(promo.price)}</span>
                    {promo.originalPrice && (
                      <span className="text-xs text-slate-400 line-through">{formatPrice(promo.originalPrice)}</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
