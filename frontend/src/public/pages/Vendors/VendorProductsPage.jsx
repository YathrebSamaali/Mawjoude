// src/public/pages/Vendors/VendorProductsPage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Store, Star, ArrowLeft, Search, X } from 'lucide-react';
import Breadcrumb from '../../../shared/components/ui/Breadcrumb';
import Card from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import ProductCard from '../../../shared/components/ui/ProductCard';
import realApiService from '../../../services/realApiService';
import vendorService from '../../../services/vendorService';
import { useAuth } from '../../../shared/contexts/AuthContext';
import { useCart } from '../../../shared/contexts/CartContext';
import { useWishlist } from '../../../shared/contexts/WishlistContext';
import { useToast } from '../../../shared/contexts/ToastContext';
import PageState from '../../../shared/components/ui/PageState';

export default function VendorProductsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshCartCount } = useAuth();
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { toast } = useToast();

  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadVendorData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Load vendor info from backend
        const vendorData = await vendorService.getVendorById(id);
        const vendorName = vendorData.businessName || vendorData.name || vendorData.companyName ||
          `${vendorData.firstName || ''} ${vendorData.lastName || ''}`.trim() || 'Vendeur';

        setVendor({
          id: vendorData.id,
          name: vendorName,
          category: vendorData.category || vendorData.businessCategory || 'Commerce',
          rating: vendorData.rating || vendorData.averageRating || vendorData.overallRating || 0,
          verified: vendorData.verified || vendorData.isVerified || vendorData.status === 'VERIFIED' || false,
          totalProducts: vendorData.productCount || vendorData.totalProducts || vendorData.products?.length || 0
        });

        const response = await realApiService.getVendorProductsByVendorId(id, 0, 100);
        const pageData = response?.content ?? response?.items ?? response;
        const items = Array.isArray(pageData) ? pageData : [];

        const mapped = items.map((product) => ({
          ...product,
          price: product.promotionPrice ?? product.price,
          originalPrice: product.promotionPrice ? product.price : product.originalPrice,
          discount: product.discountPercentage || 0,
          rating: product.ratingAvg ?? 0,
          reviews: product.ratingCount ?? 0,
          stock: product.stock ?? 0,
          thumbnailUrl: product.thumbnailUrl || product.imageUrl || product.image,
        }));

        setProducts(mapped);
      } catch (err) {
        console.error('Erreur chargement vendeur:', err);
        setError('Impossible de charger les informations du vendeur');
      } finally {
        setLoading(false);
      }
    };

    loadVendorData();
  }, [id]);

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    const q = searchQuery.toLowerCase();
    return products.filter(p => 
      p.name?.toLowerCase().includes(q) || 
      p.category?.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const handleWishlistToggle = async (product) => {
    if (!user?.id) {
      toast('Connectez-vous pour ajouter un produit aux favoris', 'info');
      navigate('/login', { state: { from: `/vendors/${id}` } });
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

  const handleAddToCart = async (product) => {
    try {
      await addItem(product, 1);
      await refreshCartCount();
      toast('Produit ajouté au panier !', 'success');
    } catch (err) {
      console.error('Erreur ajout panier', err);
      toast('Erreur lors de l\'ajout au panier', 'error');
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-gray-50 pb-8">
        <div className="container">
          <Breadcrumb 
            items={[
              { label: 'Accueil', path: '/' },
              { label: 'Vendeurs', path: '/vendors' },
              { label: 'Chargement...' }
            ]}
          />
          <PageState loading loadingTitle="Chargement des produits" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-h-screen bg-gray-50 pb-8">
        <div className="container">
          <Breadcrumb 
            items={[
              { label: 'Accueil', path: '/' },
              { label: 'Vendeurs', path: '/vendors' },
              { label: 'Erreur' }
            ]}
          />
          <PageState error errorTitle={error} onRetry={() => window.location.reload()} />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 pb-8">
      <div className="container">
        <Breadcrumb 
          items={[
            { label: 'Accueil', path: '/' },
            { label: 'Vendeurs', path: '/vendors' },
            { label: vendor?.name || 'Vendeur' }
          ]}
        />

        {/* Products Section */}
        <div className="mb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Produits de {vendor?.name}</h1>
              <p className="text-gray-500 text-sm">{filteredProducts.length} produits disponibles</p>
            </div>
            <form className="search-input-with-icon rounded-full" onSubmit={(e) => e.preventDefault()}>
              <Search size={16} className="search-icon-inside" />
              <input
                type="text"
                placeholder="Rechercher dans les produits..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Recherche de produits"
              />
              {searchQuery && (
                <button type="button" className="clear-button" onClick={() => setSearchQuery('')}>
                  <X size={14} />
                </button>
              )}
            </form>
          </div>
        </div>

        <PageState
          loading={loading}
          error={error}
          empty={!loading && !error && filteredProducts.length === 0}
          emptyTitle="Aucun produit trouvé"
          emptyDescription="Ce vendeur n'a pas encore de produits disponibles."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 lg:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleWishlistToggle}
                userRole={user?.role || 'USER'}
              />
            ))}
          </div>
        </PageState>
      </div>
    </div>
  );
}
