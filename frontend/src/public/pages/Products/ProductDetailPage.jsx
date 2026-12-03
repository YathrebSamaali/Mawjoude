// src/public/pages/Products/ProductDetailPage.jsx
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Heart, Star, Check, Store } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import realApiService from '../../../services/realApiService';
import { useCart } from '../../../shared/contexts/CartContext';
import { useWishlist } from '../../../shared/contexts/WishlistContext';
import { useToast } from '../../../shared/contexts/ToastContext';
import { formatPrice } from '../../../shared/utils/formatters';
import { getAllProductImages, getMainProductImage } from '../../../shared/utils/imageUtils';
import { getSimilarProducts } from './similarProducts';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { toast } = useToast();

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const [prod, allProds, prodReviews] = await Promise.all([
          realApiService.getProductById(id),
          realApiService.getProducts({ size: 50 }).catch(() => ({ items: [] })),
          realApiService.getProductReviews(id).catch(() => []),
        ]);
        if (!mounted) return;
        setProduct(prod);
        const imgs = getAllProductImages(prod);
        setActiveImage(imgs[0] || getMainProductImage(prod));
        const candidates = Array.isArray(allProds?.items) ? allProds.items : Array.isArray(allProds) ? allProds : [];
        setSimilar(getSimilarProducts(prod, candidates, { limit: 4 }));
        setReviews(Array.isArray(prodReviews) ? prodReviews : []);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="loading-container"><div className="loading-spinner" /><p>Chargement du produit...</p></div>
      </PublicLayout>
    );
  }

  if (!product) {
    return (
      <PublicLayout>
        <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold">Produit introuvable</h1>
          <Link to="/products" className="text-primary font-semibold hover:underline">Retour au catalogue</Link>
        </div>
      </PublicLayout>
    );
  }

  const images = getAllProductImages(product);
  const price = product.promotionPrice ?? product.price;
  const liked = isInWishlist(product.id);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
        <Link to="/products" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-primary">
          <ArrowLeft size={16} /> Retour aux produits
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200">
          <div className="space-y-4">
            <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-100">
              <img src={activeImage || getMainProductImage(product)} alt={product.name} className="w-full h-full object-cover" />
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto">
                {images.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 shrink-0 ${
                      activeImage === img ? 'border-primary' : 'border-slate-200'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold">
                {product.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                <Store size={15} /> {product.vendorName || 'Mawjoud'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{product.name}</h1>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-amber-500">
                <Star size={16} fill="currentColor" />
                <span className="font-bold text-slate-900">{Number(product.ratingAvg || 4.8).toFixed(1)}</span>
              </div>
              <span className="text-sm text-slate-500">({reviews.length || product.ratingCount || 0} avis)</span>
              <span className="text-slate-300">•</span>
              <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.stock > 0 ? `En stock (${product.stock})` : 'Rupture de stock'}
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate-900">{formatPrice(price)}</span>
              {product.promotionPrice && product.promotionPrice < product.price && (
                <span className="text-lg text-slate-400 line-through">{formatPrice(product.price)}</span>
              )}
            </div>

            <p className="text-slate-600 leading-relaxed">{product.detailedDescription || product.description}</p>

            {Array.isArray(product.features) && product.features.length > 0 && (
              <ul className="space-y-2 pt-2">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-sm text-slate-700">
                    <Check size={16} className="text-green-500 shrink-0" /> {feat}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
              <div className="flex items-center border border-slate-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-slate-600 hover:bg-slate-50"
                >
                  -
                </button>
                <span className="px-4 py-2 font-semibold text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock || 10), q + 1))}
                  className="px-3 py-2 text-slate-600 hover:bg-slate-50"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={async () => {
                  await addItem(product, quantity);
                  toast(`${product.name} ajouté au panier`, 'success');
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark disabled:opacity-50"
              >
                <ShoppingBag size={18} /> Ajouter au panier
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`p-3 rounded-xl border ${liked ? 'border-red-200 bg-red-50 text-red-500' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                aria-label="Favoris"
              >
                <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </div>

        {/* Similar products */}
        {similar.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Produits similaires</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {similar.map((item) => (
                <Link
                  key={item.id}
                  to={`/products/${item.id}`}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <img src={getMainProductImage(item)} alt={item.name} className="w-full h-40 object-cover bg-slate-100" />
                  <div className="p-3">
                    <h3 className="font-semibold text-sm text-slate-900 truncate">{item.name}</h3>
                    <p className="text-sm font-bold text-primary-dark mt-1">{formatPrice(item.promotionPrice ?? item.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicLayout>
  );
}
