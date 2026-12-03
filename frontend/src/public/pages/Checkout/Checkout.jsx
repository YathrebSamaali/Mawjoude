// src/public/pages/Checkout/Checkout.jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, Lock, ArrowLeft } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';
import { useAuth } from '../../../shared/contexts/AuthContext';
import userService from '../../../services/userService';
import { clearGuestCart, getGuestCart } from '../../../shared/utils/guestCart';
import { formatPrice } from '../../../shared/utils/formatters';

export default function Checkout() {
  const navigate = useNavigate();
  const { user, refreshCartCount } = useAuth();
  const [items, setItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);

  const nameParts = String(user?.name || '').trim().split(' ');
  const [form, setForm] = useState({
    firstName: user?.firstName || nameParts[0] || '',
    lastName: user?.lastName || nameParts.slice(1).join(' ') || '',
    email: user?.email || '',
    address: user?.address || '',
    city: user?.city || '',
    zipCode: user?.zipCode || '',
    phoneNumber: user?.phoneNumber || '',
    paymentMethod: 'CARTE_BANCAIRE',
    confirmed: false,
  });

  useEffect(() => {
    let active = true;
    async function loadItems() {
      if (user) {
        try {
          const cart = await userService.getCart();
          if (active && Array.isArray(cart?.items) && cart.items.length > 0) {
            setItems(cart.items);
            return;
          }
        } catch {
          // fallback to guest cart
        }
      }
      if (active) {
        setItems(getGuestCart());
      }
    }
    loadItems();
    return () => {
      active = false;
    };
  }, [user]);

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.unitPrice ?? item.price ?? 0) * Number(item.quantity || 1),
    0
  );

  const handleChange = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.firstName || !form.lastName || !form.email || !form.address || !form.city || !form.zipCode || !form.phoneNumber) {
      setError('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    if (!form.confirmed) {
      setError('Veuillez confirmer votre commande avant de valider.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await userService.checkoutFromCart({
        ...form,
        customerName: `${form.firstName} ${form.lastName}`.trim(),
        items,
      });
      clearGuestCart();
      if (typeof refreshCartCount === 'function') refreshCartCount();
      setOrderSuccess(res);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Erreur lors de la validation de la commande.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderSuccess) {
    return (
      <PublicLayout>
        <div className="max-w-xl mx-auto px-4 py-16 text-center bg-white rounded-2xl border border-slate-200 my-10 space-y-4">
          <CheckCircle2 size={52} className="mx-auto text-green-500" />
          <h1 className="text-2xl font-bold text-slate-900">Commande confirmée !</h1>
          <p className="text-sm text-slate-600">
            Merci pour votre achat. Votre commande #{orderSuccess.orderNumber || orderSuccess.id} a été enregistrée.
          </p>
          <div className="flex justify-center gap-3 pt-4">
            <Link to="/products" className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark">
              Continuer mes achats
            </Link>
            {user && (
              <button
                type="button"
                onClick={() => navigate('/user/orders')}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50"
              >
                Mes commandes
              </button>
            )}
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-primary mb-6">
          <ArrowLeft size={16} /> Retour au panier
        </Link>

        <h1 className="text-3xl font-bold text-slate-900 mb-6">Finaliser la commande</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-firstName" className="block text-sm font-medium text-slate-700 mb-1">
                  Prénom
                </label>
                <input
                  id="checkout-firstName"
                  type="text"
                  value={form.firstName}
                  onChange={handleChange('firstName')}
                  className="form-control"
                  required
                />
              </div>
              <div>
                <label htmlFor="checkout-lastName" className="block text-sm font-medium text-slate-700 mb-1">
                  Nom
                </label>
                <input
                  id="checkout-lastName"
                  type="text"
                  value={form.lastName}
                  onChange={handleChange('lastName')}
                  className="form-control"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-email" className="block text-sm font-medium text-slate-700 mb-1">
                  Email
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  className="form-control"
                  required
                />
              </div>
              <div>
                <label htmlFor="checkout-phone" className="block text-sm font-medium text-slate-700 mb-1">
                  Téléphone
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={form.phoneNumber}
                  onChange={handleChange('phoneNumber')}
                  className="form-control"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="checkout-address" className="block text-sm font-medium text-slate-700 mb-1">
                Adresse
              </label>
              <input
                id="checkout-address"
                type="text"
                value={form.address}
                onChange={handleChange('address')}
                className="form-control"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-city" className="block text-sm font-medium text-slate-700 mb-1">
                  Ville
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  value={form.city}
                  onChange={handleChange('city')}
                  className="form-control"
                  required
                />
              </div>
              <div>
                <label htmlFor="checkout-zipCode" className="block text-sm font-medium text-slate-700 mb-1">
                  Code postal
                </label>
                <input
                  id="checkout-zipCode"
                  type="text"
                  value={form.zipCode}
                  onChange={handleChange('zipCode')}
                  className="form-control"
                  required
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">Mode de paiement</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CARTE_BANCAIRE"
                    checked={form.paymentMethod === 'CARTE_BANCAIRE'}
                    onChange={handleChange('paymentMethod')}
                  />
                  <CreditCard size={16} className="text-primary" />
                  <span className="text-sm font-medium">Carte bancaire</span>
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="PAIEMENT_LIVRAISON"
                    checked={form.paymentMethod === 'PAIEMENT_LIVRAISON'}
                    onChange={handleChange('paymentMethod')}
                  />
                  <span className="text-sm font-medium">Paiement à la livraison</span>
                </label>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.confirmed}
                onChange={handleChange('confirmed')}
                className="rounded text-primary"
              />
              <span>Je confirme la commande et les informations de livraison</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark disabled:opacity-50"
            >
              <Lock size={16} />
              {submitting ? 'Traitement...' : 'Confirmer et payer'}
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Votre commande ({items.length})</h2>
            <div className="space-y-3 divide-y divide-slate-100">
              {items.map((item, idx) => (
                <div key={item.productId || item.id || idx} className="pt-3 first:pt-0 flex justify-between text-sm">
                  <span className="text-slate-700">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatPrice(Number(item.unitPrice ?? item.price ?? 0) * Number(item.quantity || 1))}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-200 pt-4 flex justify-between font-bold text-lg text-slate-900">
              <span>Total</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
