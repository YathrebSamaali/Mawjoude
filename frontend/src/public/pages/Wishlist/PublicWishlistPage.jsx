// src/public/pages/Wishlist/PublicWishlistPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import { useWishlist } from '../../../shared/contexts/WishlistContext';
import { useCart } from '../../../shared/contexts/CartContext';
import { useToast } from '../../../shared/contexts/ToastContext';
import { formatPrice } from '../../../shared/utils/formatters';
import { getMainProductImage } from '../../../shared/utils/imageUtils';

export default function PublicWishlistPage() {
  const { wishlistItems, toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const { toast } = useToast();

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">Mes Favoris</h1>

        {wishlistItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
            <Heart size={44} className="mx-auto text-slate-300" />
            <h2 className="text-xl font-semibold text-slate-800">Aucun favori enregistré</h2>
            <Link to="/products" className="inline-block px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark">
              Découvrir le catalogue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistItems.map((product) => (
              <div key={product.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
                <Link to={`/products/${product.id}`}>
                  <img src={getMainProductImage(product)} alt={product.name} className="w-full h-44 object-cover bg-slate-100" />
                </Link>
                <div className="p-4 flex-1 flex flex-col">
                  <Link to={`/products/${product.id}`} className="font-semibold text-slate-900 hover:text-primary line-clamp-2">
                    {product.name || `Produit #${product.id}`}
                  </Link>
                  <p className="font-bold text-primary-dark mt-2">{formatPrice(product.promotionPrice ?? product.price ?? 0)}</p>
                  <div className="mt-auto pt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await addItem(product, 1);
                        toast('Ajouté au panier', 'success');
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-dark"
                    >
                      <ShoppingBag size={14} /> Panier
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className="p-2 rounded-lg border border-slate-200 text-red-500 hover:bg-red-50"
                      aria-label="Retirer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
