// src/public/pages/Cart/CartPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import { useCart } from '../../../shared/contexts/CartContext';
import { formatPrice } from '../../../shared/utils/formatters';
import { getMainProductImage } from '../../../shared/utils/imageUtils';
import { validateCouponCode } from '../../../shared/utils/promoUtils';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, totalPrice, updateQuantity, removeItem, clearCart } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [couponResult, setCouponResult] = useState(null);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const res = validateCouponCode(couponInput, totalPrice);
    setCouponResult(res);
  };

  const finalTotal = couponResult?.valid ? couponResult.totalAfterDiscount : totalPrice;

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">Mon Panier</h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
            <ShoppingBag size={44} className="mx-auto text-slate-300" />
            <h2 className="text-xl font-semibold text-slate-800">Votre panier est vide</h2>
            <p className="text-sm text-slate-500">Découvrez nos produits et ajoutez vos favoris.</p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark"
            >
              Parcourir la boutique <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => {
                const pid = item.productId ?? item.id;
                const unit = Number(item.unitPrice ?? item.price ?? 0);
                return (
                  <div
                    key={pid}
                    className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4"
                  >
                    <img
                      src={getMainProductImage(item)}
                      alt={item.name}
                      className="w-20 h-20 rounded-lg object-cover bg-slate-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <Link to={`/products/${pid}`} className="font-semibold text-slate-900 hover:text-primary block truncate">
                        {item.name}
                      </Link>
                      <span className="text-sm text-slate-500">{formatPrice(unit)} / unité</span>
                    </div>
                    <div className="flex items-center border border-slate-200 rounded-lg">
                      <button
                        type="button"
                        onClick={() => updateQuantity(pid, Math.max(1, Number(item.quantity) - 1))}
                        className="px-2.5 py-1 text-slate-600 hover:bg-slate-50"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 text-sm font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(pid, Number(item.quantity) + 1)}
                        className="px-2.5 py-1 text-slate-600 hover:bg-slate-50"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right min-w-[90px]">
                      <div className="font-bold text-slate-900">{formatPrice(unit * Number(item.quantity))}</div>
                      <button
                        type="button"
                        onClick={() => removeItem(pid)}
                        className="text-xs text-red-500 hover:underline inline-flex items-center gap-1 mt-1"
                      >
                        <Trash2 size={12} /> Supprimer
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={clearCart}
                className="text-sm text-slate-500 hover:text-red-600"
              >
                Vider le panier
              </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 h-fit space-y-5">
              <h2 className="text-lg font-bold text-slate-900">Récapitulatif</h2>

              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Code promo (ex: WELCOME10)"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-secondary text-white text-sm font-semibold hover:bg-secondary-light"
                >
                  Appliquer
                </button>
              </form>

              {couponResult && (
                <p className={`text-xs font-medium ${couponResult.valid ? 'text-green-600' : 'text-red-600'}`}>
                  {couponResult.valid
                    ? `Remise appliquée : -${formatPrice(couponResult.discountAmount)}`
                    : couponResult.error}
                </p>
              )}

              <div className="space-y-2 text-sm border-t border-slate-100 pt-4">
                <div className="flex justify-between text-slate-600">
                  <span>Sous-total</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                {couponResult?.valid && (
                  <div className="flex justify-between text-green-600">
                    <span>Remise promo</span>
                    <span>-{formatPrice(couponResult.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-100">
                  <span>Total</span>
                  <span>{formatPrice(finalTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark"
              >
                Passer la commande <ArrowRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
