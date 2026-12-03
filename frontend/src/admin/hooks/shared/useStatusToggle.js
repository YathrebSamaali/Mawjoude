// src/admin/hooks/useStatusToggle.js
import { useState } from 'react';
import { useToast } from '../../../shared/contexts/ToastContext';
import adminService from '../../../services/adminService';
import { clearCachedRequest } from '../../../shared/services/requestCache';

export function useStatusToggle() {
  const { toast } = useToast();
  const [loadingStates, setLoadingStates] = useState({});

  const setLoading = (id, isLoading) => {
    setLoadingStates(prev => ({ ...prev, [id]: isLoading }));
  };

  const isLoading = (id) => Boolean(loadingStates[id]);

  // Toggle product status
  const toggleProductStatus = async (product, shouldActivate, onSuccess) => {
    const productId = product.backendId ?? product.id;
    setLoading(productId, true);

    try {
      const nextAvailability = Boolean(shouldActivate);
      const normalizedPrice = (() => {
        const rawPrice = product.priceValue ?? product.price;
        if (typeof rawPrice === 'number' && Number.isFinite(rawPrice)) {
          return rawPrice;
        }
        if (typeof rawPrice === 'string') {
          const sanitized = rawPrice.replace(/[^0-9.-]/g, '');
          return Number(sanitized);
        }
        return 0;
      })();

      const updatePayload = {
        name: product.name,
        brand: product.brand || '',
        price: normalizedPrice,
        promotionPrice: product.promotionPrice ? Number(product.promotionPrice) : undefined,
        stock: Number(product.stock ?? 0),
        categoryId: product.categoryId ?? undefined,
        sku: product.sku || '',
        isAvailable: nextAvailability,
        badge: product.badge || undefined,
        badgeColor: product.badgeColor || undefined,
        tags: Array.isArray(product.tags) ? product.tags : undefined,
      };

      Object.keys(updatePayload).forEach((key) => {
        if (updatePayload[key] === undefined) {
          delete updatePayload[key];
        }
      });

      await adminService.updateProduct(productId, updatePayload);
      clearCachedRequest('admin:products');
      
      toast(nextAvailability ? 'Produit activé avec succès' : 'Produit désactivé avec succès', 'success');
      
      if (onSuccess) {
        onSuccess(productId, nextAvailability);
      }
      
      return { success: true, productId, isActive: nextAvailability };
    } catch (err) {
      console.error('Error toggling product status:', err);
      const serverMessage = err?.response?.data?.message || err?.message;
      toast(serverMessage || 'Échec de la mise à jour du statut du produit', 'error');
      return { success: false, error: serverMessage };
    } finally {
      setLoading(productId, false);
    }
  };

  // Toggle user/customer status
  const toggleUserStatus = async (user, shouldActivate, onSuccess) => {
    setLoading(user.id, true);

    try {
      if (shouldActivate) {
        await adminService.activateUser(user.id);
      } else {
        await adminService.deactivateUser(user.id);
      }
      
      toast(shouldActivate ? 'Utilisateur activé avec succès' : 'Utilisateur désactivé avec succès', 'success');
      
      if (onSuccess) {
        onSuccess(user.id, shouldActivate);
      }
      
      return { success: true, userId: user.id, isActive: shouldActivate };
    } catch (err) {
      console.error('Error toggling user status:', err);
      const serverMessage = err?.response?.data?.message || err?.message;
      toast(serverMessage || 'Échec de la mise à jour du statut', 'error');
      return { success: false, error: serverMessage };
    } finally {
      setLoading(user.id, false);
    }
  };

  // Toggle category status
  const toggleCategoryStatus = async (category, shouldActivate, onSuccess) => {
    const categoryId = category.backendId ?? category.id;
    setLoading(categoryId, true);

    try {
      if (shouldActivate) {
        await adminService.activateCategory(categoryId);
      } else {
        await adminService.deactivateCategory(categoryId);
      }
      
      toast(shouldActivate ? 'Catégorie activée avec succès' : 'Catégorie désactivée avec succès', 'success');
      
      if (onSuccess) {
        onSuccess(categoryId, shouldActivate);
      }
      
      return { success: true, categoryId, isActive: shouldActivate };
    } catch (err) {
      console.error('Error toggling category status:', err);
      const serverMessage = err?.response?.data?.message || err?.message;
      toast(serverMessage || 'Échec de la mise à jour du statut de la catégorie', 'error');
      return { success: false, error: serverMessage };
    } finally {
      setLoading(categoryId, false);
    }
  };

  // Toggle coupon status
  const toggleCouponStatus = async (coupon, shouldActivate, onSuccess) => {
    setLoading(coupon.id, true);

    try {
      if (shouldActivate) {
        await adminService.activateCoupon(coupon.id);
      } else {
        await adminService.deactivateCoupon(coupon.id);
      }
      
      toast(shouldActivate ? 'Coupon activé avec succès' : 'Coupon désactivé avec succès', 'success');
      
      if (onSuccess) {
        onSuccess(coupon.id, shouldActivate);
      }
      
      return { success: true, couponId: coupon.id, isActive: shouldActivate };
    } catch (err) {
      console.error('Error toggling coupon status:', err);
      const serverMessage = err?.response?.data?.message || err?.message;
      toast(serverMessage || 'Échec de la mise à jour du statut du coupon', 'error');
      return { success: false, error: serverMessage };
    } finally {
      setLoading(coupon.id, false);
    }
  };

  // Toggle promotion status
  const togglePromotionStatus = async (promotion, shouldActivate, onSuccess) => {
    setLoading(promotion.id, true);

    try {
      if (shouldActivate) {
        await adminService.activatePromotion(promotion.id);
      } else {
        await adminService.deactivatePromotion(promotion.id);
      }
      
      toast(shouldActivate ? 'Promotion activée avec succès' : 'Promotion désactivée avec succès', 'success');
      
      if (onSuccess) {
        onSuccess(promotion.id, shouldActivate);
      }
      
      return { success: true, promotionId: promotion.id, isActive: shouldActivate };
    } catch (err) {
      console.error('Error toggling promotion status:', err);
      const serverMessage = err?.response?.data?.message || err?.message;
      toast(serverMessage || 'Échec de la mise à jour du statut de la promotion', 'error');
      return { success: false, error: serverMessage };
    } finally {
      setLoading(promotion.id, false);
    }
  };

  // Generic toggle handler based on entity type
  const toggleStatus = async (entity, shouldActivate, entityType, onSuccess) => {
    switch (entityType) {
      case 'product':
        return toggleProductStatus(entity, shouldActivate, onSuccess);
      case 'user':
      case 'customer':
        return toggleUserStatus(entity, shouldActivate, onSuccess);
      case 'category':
        return toggleCategoryStatus(entity, shouldActivate, onSuccess);
      case 'coupon':
        return toggleCouponStatus(entity, shouldActivate, onSuccess);
      case 'promotion':
        return togglePromotionStatus(entity, shouldActivate, onSuccess);
      default:
        console.error(`Unknown entity type: ${entityType}`);
        toast('Failed to update status: unknown entity type', 'error');
        return { success: false, error: 'Unknown entity type' };
    }
  };

  return {
    toggleStatus,
    toggleProductStatus,
    toggleUserStatus,
    toggleCategoryStatus,
    toggleCouponStatus,
    togglePromotionStatus,
    isLoading,
  };
}
