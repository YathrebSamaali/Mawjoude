// src/public/pages/Vendors/VendorsPage.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumb from '../../../shared/components/ui/Breadcrumb';
import Card from '../../../shared/components/ui/Card';
import Badge from '../../../shared/components/ui/Badge';
import vendorService from '../../../services/vendorService';
import PageState from '../../../shared/components/ui/PageState';

const VendorCard = React.memo(({ vendor }) => (
  <Link 
    key={vendor.id} 
    to={`/vendors/${vendor.id}`}
    className="block"
  >
    <Card className="p-0 aspect-square hover:shadow-2xl transition-all duration-500 cursor-pointer border border-gray-200 hover:border-blue-400 overflow-hidden relative group rounded-lg">
      <div className="relative w-full h-full overflow-hidden">
        <img 
          src={vendor.image} 
          alt={vendor.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            e.target.src = '/assets/images/img2.jpg';
          }}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-40 transition-opacity duration-500 pointer-events-none" />
      </div>
    </Card>
  </Link>
));

VendorCard.displayName = 'VendorCard';

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [filteredVendors, setFilteredVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [categories, setCategories] = useState(['Tous']);

  useEffect(() => {
    const loadVendors = async () => {
      try {
        setLoading(true);
        const response = await vendorService.getVerifiedVendors(0, 20);
        
        let items = [];
        // L'API retourne un ApiResponse avec structure { success, message, data }
        if (response?.data && Array.isArray(response.data)) {
          items = response.data;
        } else if (Array.isArray(response)) {
          items = response;
        } else if (Array.isArray(response?.content)) {
          items = response.content;
        } else if (Array.isArray(response?.items)) {
          items = response.items;
        }

        const mapped = items.map((vendor) => ({
          id: vendor.id,
          name: vendor.name || vendor.companyName || vendor.businessName || 'Vendeur',
          category: vendor.category || vendor.businessCategory || 'Commerce',
          products: vendor.productCount || vendor.totalProducts || vendor.products?.length || 0,
          rating: vendor.rating || vendor.averageRating || vendor.overallRating || 0,
          verified: vendor.verified || vendor.isVerified || vendor.status === 'VERIFIED' || vendor.status === 'APPROVED' || true,
          image: vendor.logoUrl || vendor.imageUrl || vendor.image || vendor.logo || vendor.profileImage || vendor.avatar || '/assets/images/img2.jpg'
        }));

        setVendors(mapped);
        setFilteredVendors(mapped);

        // Extract unique categories
        const uniqueCategories = [...new Set(mapped.map(v => v.category))];
        setCategories(['Tous', ...uniqueCategories]);
      } catch (err) {
        console.error('Erreur chargement vendeurs:', err);
        setError('Impossible de charger les vendeurs');
      } finally {
        setLoading(false);
      }
    };

    loadVendors();
  }, []);

  // Filter vendors by category using useMemo
  const filteredVendorsMemo = useMemo(() => {
    if (selectedCategory === 'Tous') {
      return vendors;
    }
    return vendors.filter(v => v.category === selectedCategory);
  }, [selectedCategory, vendors]);

  // Handle category change with useCallback
  const handleCategoryChange = useCallback((category) => {
    setSelectedCategory(category);
  }, []);

  return (
    <section className="pb-12 bg-gray-50">
      <div className="container">
        <Breadcrumb 
          items={[
            { label: 'Accueil', path: '/' },
            { label: 'Vendeurs' }
          ]}
        />

        <div className="mb-8 mt-4">
          <div className="text-center mb-8">
            <Badge variant="primary" className="mb-2">Nos vendeurs</Badge>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Découvrez nos vendeurs partenaires</h2>
            <p className="text-gray-500">Des vendeurs de confiance qui proposent des produits de qualité</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar filtres */}
            <aside className="w-full lg:w-64 flex-shrink-0">
              <Card className="p-6 sticky top-4">
                <h3 className="font-bold text-gray-900 mb-4 text-lg">Catégories</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => handleCategoryChange(category)}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-all duration-200 ${
                        selectedCategory === category
                          ? 'bg-blue-500 text-white font-medium'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </Card>
            </aside>

            {/* Contenu principal */}
            <div className="flex-1">
              <PageState
                loading={loading}
                error={error}
                empty={!loading && !error && filteredVendorsMemo.length === 0}
                emptyTitle="Aucun vendeur trouvé"
                emptyDescription={selectedCategory === 'Tous' ? 'Aucun vendeur n\'est actuellement disponible.' : `Aucun vendeur dans la catégorie "${selectedCategory}".`}
                loadingTitle="Chargement des vendeurs"
                loadingDescription="Nous recherchons les meilleurs vendeurs pour vous."
                onRetry={() => window.location.reload()}
              >
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {filteredVendorsMemo.map((vendor) => (
                    <VendorCard key={vendor.id} vendor={vendor} />
                  ))}
                </div>
              </PageState>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
