// src/public/pages/Products/ProductsPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShoppingBag, Heart, Star, SlidersHorizontal } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import realApiService from '../../../services/realApiService';
import { useCart } from '../../../shared/contexts/CartContext';
import { useWishlist } from '../../../shared/contexts/WishlistContext';
import { useToast } from '../../../shared/contexts/ToastContext';
import { formatPrice } from '../../../shared/utils/formatters';
import { getMainProductImage } from '../../../shared/utils/imageUtils';
import { getNoProductsMessage, getProductLoadErrorMessage } from '../../../utils/errorMessages';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [promoOnly, setPromoOnly] = useState(searchParams.get('promo') === 'true');
  const [sortBy, setSortBy] = useState('featured');

  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { toast } = useToast();

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
    setPromoOnly(searchParams.get('promo') === 'true');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        setError('');
        const [prodRes, catRes] = await Promise.all([
          realApiService.getProducts({ size: 100 }),
          realApiService.getCategories().catch(() => []),
        ]);
        if (!active) return;
        const list = Array.isArray(prodRes?.items) ? prodRes.items : Array.isArray(prodRes) ? prodRes : [];
        setProducts(list);
        setCategories(Array.isArray(catRes) ? catRes : []);
      } catch (err) {
        if (active) setError(getProductLoadErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchQuery =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q);
      const matchCategory =
        selectedCategory === 'all' ||
        String(p.category || '').toLowerCase().includes(selectedCategory.toLowerCase());
      const matchPromo = !promoOnly || (p.promotionPrice && p.promotionPrice < p.price);
      return matchQuery && matchCategory && matchPromo;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.promotionPrice ?? a.price) - (b.promotionPrice ?? b.price));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (b.promotionPrice ?? b.price) - (a.promotionPrice ?? a.price));
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => (b.ratingAvg || 0) - (a.ratingAvg || 0));
    }
    return list;
  }, [products, query, selectedCategory, promoOnly, sortBy]);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Nos Produits</h1>
            <p className="text-sm text-slate-500 mt-1">{filtered.length} produit(s) disponibles</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrer par mot-clé..."
                className="pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-primary"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSearchParams((prev) => {
                  const next = new URLSearchParams(prev);
                  if (e.target.value === 'all') next.delete('category');
                  else next.set('category', e.target.value);
                  return next;
                });
              }}
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
            >
              <option value="all">Toutes les catégories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
            >
              <option value="featured">Pertinence</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
              <option value="rating">Mieux notés</option>
            </select>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer px-3 py-2 rounded-lg border border-slate-200 bg-white">
              <input
                type="checkbox"
                checked={promoOnly}
                onChange={(e) => setPromoOnly(e.target.checked)}
                className="rounded text-primary"
              />
              <SlidersHorizontal size={14} /> Promos
            </label>
          </div>
        </div>

        {loading ? (
          <div className="loading-container"><div className="loading-spinner" /><p>Chargement du catalogue...</p></div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
            {getNoProductsMessage(query)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((product) => {
              const price = product.promotionPrice ?? product.price;
              const liked = isInWishlist(product.id);
              return (
                <div key={product.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <Link to={`/products/${product.id}`}>
                      <img src={getMainProductImage(product)} alt={product.name} className="w-full h-full object-cover" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className={`absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 shadow-sm ${liked ? 'text-red-500' : 'text-slate-500'}`}
                      aria-label="Favoris"
                    >
                      <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <span className="text-xs text-slate-500">{product.category}</span>
                    <Link to={`/products/${product.id}`} className="font-semibold text-slate-900 hover:text-primary mt-1 line-clamp-2">
                      {product.name}
                    </Link>
                    <div className="flex items-center gap-1 text-xs text-amber-500 my-2">
                      <Star size={14} fill="currentColor" />
                      <span className="font-semibold text-slate-700">{Number(product.ratingAvg || 4.7).toFixed(1)}</span>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100">
                      <div>
                        <span className="text-lg font-bold text-slate-900">{formatPrice(price)}</span>
                        {product.promotionPrice && product.promotionPrice < product.price && (
                          <span className="block text-xs text-slate-400 line-through">{formatPrice(product.price)}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={product.stock === 0}
                        onClick={async () => {
                          await addItem(product, 1);
                          toast(`${product.name} ajouté au panier`, 'success');
                        }}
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
      </div>
    </PublicLayout>
  );
}
