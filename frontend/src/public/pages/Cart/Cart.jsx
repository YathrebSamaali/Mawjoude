// src/public/pages/Cart/Cart.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../shared/contexts/AuthContext';
import { useToast } from '../../../shared/contexts/ToastContext';
import userService from '../../../services/userService';
import ERR from '../../../shared/constants/errorMessages';
import { formatPrice } from '../../../shared/utils/formatters';
import { normalizeImageUrl } from '../../../shared/utils/imageUtils';
import Card from '../../../shared/components/ui/Card';
import Button from '../../../shared/components/ui/Button';
import Badge from '../../../shared/components/ui/Badge';
import Input from '../../../shared/components/ui/Input';
import EmptyState from '../../../shared/components/ui/EmptyState';
import Loader from '../../../shared/components/ui/Loader';

const PRODUCT_FALLBACK_IMAGES = [
  '/assets/images/images (1).jpg',
  '/assets/images/images (2).jpg',
  '/assets/images/images (3).jpg',
  '/assets/images/images (4).jpg',
  '/assets/images/images (5).jpg',
  '/assets/images/images (6).jpg',
  '/assets/images/images (7).jpg',
  '/assets/images/images (8).jpg',
  '/assets/images/images (9).jpg',
];

const getProductFallbackImage = (product, index = 0) => {
  const productId = Number(product?.productId ?? product?.id ?? 0);
  const imageIndex = productId > 0 ? productId % PRODUCT_FALLBACK_IMAGES.length : index % PRODUCT_FALLBACK_IMAGES.length;
  return PRODUCT_FALLBACK_IMAGES[imageIndex];
};

export default function Cart() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadCart = async () => {
    if (!user?.id) {
      setCart(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await userService.getCart(user.id);
      setCart(data || null);
      setError(null);
    } catch (err) {
      console.error('Erreur récupération panier', err);
      setError(ERR.CART_LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCart(); }, [user?.id]);

  const handleQuantityChange = async (item, quantity) => {
    if (!user?.id || quantity < 1) return;
    setUpdating(true);
    try {
      await userService.updateCartItem(user.id, item.productId, quantity);
      await loadCart();
      toast('Quantité mise à jour avec succès', 'success');
    } catch (err) {
      console.error('Erreur mise à jour quantité', err);
      setError(ERR.CART_UPDATE_ERROR);
      toast('Erreur lors de la mise à jour de la quantité', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleRemove = async (item) => {
    if (!user?.id) return;
    setUpdating(true);
    try {
      await userService.removeCartItem(user.id, item.productId);
      await loadCart();
      toast(`${item.name} retiré du panier`, 'success');
    } catch (err) {
      console.error('Erreur suppression item', err);
      setError(ERR.CART_REMOVE_ERROR);
      toast('Erreur lors de la suppression du produit', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  const calculateSubtotal = () => {
    if (!cart?.items) return 0;
    return cart.items.reduce((total, item) => {
      const price = item.promotionPrice ?? item.price;
      return total + (price * item.quantity);
    }, 0);
  };

  if (loading) {
    return (
      <div className="w-full py-8">
        <Loader fullScreen={false} text="Chargement de votre panier..." />
      </div>
    );
  }

  return (
    <div className="w-full py-8 bg-gray-50">
      <div className="container">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Mon Panier</h1>
          {cart?.items && cart.items.length > 0 && (
            <Badge variant="primary" size="lg">
              {cart.totalItems} articles
            </Badge>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-danger-50 border border-danger text-danger text-sm mb-4">
            <span className="text-lg">⚠️</span>
            {error}
            <button onClick={() => setError(null)} className="ml-auto text-danger/50 hover:text-danger">
              ✕
            </button>
          </div>
        )}

        {!cart || !cart.items || cart.items.length === 0 ? (
          <EmptyState
            title="Votre panier est vide"
            description="Découvrez nos produits et remplissez votre panier !"
            action={
              <Button variant="primary" onClick={() => navigate('/products')}>
                Continuer les achats
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items Table */}
            <div className="flex-1">
              <Card className="overflow-hidden">
                <table className="w-full">
                  <tbody>
                    {cart.items.map((item, index) => (
                      <tr key={item.productId} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                              {normalizeImageUrl(item.imageUrl || item.image) ? (
                                <img
                                  src={normalizeImageUrl(item.imageUrl || item.image)}
                                  alt={item.name}
                                  className="w-full h-full object-cover rounded-lg"
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = getProductFallbackImage(item, index);
                                  }}
                                />
                              ) : (
                                <img
                                  src={getProductFallbackImage(item, index)}
                                  alt={item.name}
                                  className="w-full h-full object-cover rounded-lg"
                                />
                              )}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{item.name}</h4>
                              <p className="text-sm text-gray-500">{item.description || ''}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div className="text-primary font-medium">
                            {formatPrice(item.promotionPrice ?? item.price)}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex items-center justify-center border border-gray-200 rounded-lg inline-flex">
                            <button
                              className="px-3 py-1 text-gray-500 hover:bg-gray-50"
                              onClick={() => handleQuantityChange(item, item.quantity - 1)}
                              disabled={updating || item.quantity <= 1}
                            >
                              −
                            </button>
                            <input
                              type="number"
                              value={item.quantity}
                              min="1"
                              onChange={(e) => handleQuantityChange(item, Number(e.target.value))}
                              disabled={updating}
                              className="w-12 text-center border-none outline-none bg-transparent"
                            />
                            <button
                              className="px-3 py-1 text-gray-500 hover:bg-gray-50"
                              onClick={() => handleQuantityChange(item, item.quantity + 1)}
                              disabled={updating}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div>
                            <span className="font-bold text-gray-900">
                              {formatPrice((item.promotionPrice ?? item.price) * item.quantity)}
                            </span>
                            <div className="text-xs text-gray-500 mt-1">
                              {formatPrice(item.promotionPrice ?? item.price)} / pièce
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <button
                            className="text-red-600 hover:text-red-700 bg-transparent border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={() => handleRemove(item)}
                            disabled={updating}
                          >
                            Retirer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </div>

            {/* Summary */}
            <div className="lg:w-80">
              <Card className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Récapitulatif</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Sous-total</span>
                    <span>{formatPrice(calculateSubtotal())}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Frais de livraison</span>
                    <span className="text-success">Gratuit</span>
                  </div>
                  <div className="h-px bg-gray-200 my-2"></div>
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>Total</span>
                    <span>{formatPrice(cart.totalPrice ?? calculateSubtotal())}</span>
                  </div>
                  <div className="text-sm text-gray-500 text-right">
                    {cart.totalItems ?? 0} articles
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full mt-4"
                  onClick={handleCheckout}
                  disabled={updating}
                >
                  Passer au paiement
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2 text-gray-400"
                  onClick={() => navigate('/products')}
                >
                  Continuer les achats
                </Button>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}