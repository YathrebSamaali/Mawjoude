// src/public/pages/Categories/Category/Category.jsx
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Search, X, Grid3X3, List } from 'lucide-react';
import Breadcrumb from '../../../../shared/components/ui/Breadcrumb';
import Pagination from '../../../../shared/components/ui/Pagination';
import Button from '../../../../shared/components/ui/Button';
import CategoryHeader from './components/CategoryHeader/CategoryHeader';
import CategorySidebar from './components/CategorySidebar/CategorySidebar';
import CategorySubcategories from './components/CategorySubcategories/CategorySubcategories';
import ProductGrid from './components/ProductGrid/ProductGrid';
import RecommendedProducts from './components/RecommendedProducts/RecommendedProducts';
import { fetchCategoryPageData, fetchCategoryProducts, fetchRecommendedProducts } from './services/categoryService';
import Loader from '../../../../shared/components/ui/Loader';
import EmptyState from '../../../../shared/components/ui/EmptyState';
import { useAuth } from '../../../../shared/hooks/useAuth';
import { useWishlist } from '../../../../shared/contexts/WishlistContext';
import { useToast } from '../../../../shared/contexts/ToastContext';

export default function Category() {
  const { categorySlug, subCategorySlug } = useParams();
  const { user } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { toast } = useToast();
  const viewKey = `${categorySlug || 'root'}-${subCategorySlug || 'root'}`;
  
  // State management
  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [totalProductCount, setTotalProductCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [error, setError] = useState('');
  
  // Filter and search state
  const [filters, setFilters] = useState({
    subcategory: subCategorySlug || '',
    brand: '',
    minPrice: '',
    maxPrice: '',
    available: true,
    promotion: false,
    minRating: 0,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Get current selected category (main or subcategory)
  const selectedCategory = useMemo(() => {
    if (subCategorySlug) {
      return subcategories.find((item) => item.slug === subCategorySlug) || category || null;
    }
    return category || null;
  }, [category, subcategories, subCategorySlug]);

  // Initial filter state template
  const initialFilters = useMemo(() => ({
    subcategory: subCategorySlug || '',
    brand: '',
    minPrice: '',
    maxPrice: '',
    available: true,
    promotion: false,
    minRating: 0,
  }), [subCategorySlug]);

  // Debounce search term to avoid excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Reset state when category changes
  useEffect(() => {
    setCategory(null);
    setSubcategories([]);
    setProducts([]);
    setRecommendedProducts([]);
    setTotalProductCount(0);
    setError('');
    setLoading(true);
    setFilters(initialFilters);
    setSortBy('featured');
    setPage(0);
    setSearchTerm('');
    setDebouncedSearchTerm('');
  }, [viewKey, initialFilters]);

  // Load category data and recommendations
  useEffect(() => {
    let mounted = true;
    
    const loadCategoryData = async () => {
      if (!categorySlug) return;
      
      try {
        const [categoryData, recommendationsData] = await Promise.all([
          fetchCategoryPageData(categorySlug, subCategorySlug),
          fetchRecommendedProducts(categorySlug, subCategorySlug)
        ]);
        
        if (!mounted) return;
        
        setCategory(categoryData.category);
        setSubcategories(categoryData.subcategories || []);
        setRecommendedProducts(recommendationsData.products || []);
      } catch (err) {
        if (!mounted) return;
        setError('Impossible de charger la catégorie.');
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    
    loadCategoryData();
    return () => { mounted = false; };
  }, [categorySlug, subCategorySlug]);

  // Load products with filters, search, and pagination
  useEffect(() => {
    let mounted = true;
    
    const loadProducts = async () => {
      if (!categorySlug) return;
      
      setLoadingProducts(true);
      try {
        const response = await fetchCategoryProducts({
          categorySlug,
          subCategorySlug,
          page,
          sortBy,
          search: debouncedSearchTerm,
          ...filters,
        });
        
        if (!mounted) return;
        
        setProducts(response.products || []);
        setTotalPages(Math.max(1, response.totalPages || 1));
        setTotalProductCount(response.totalElements || response.products?.length || 0);
      } catch (err) {
        if (!mounted) return;
        setProducts([]);
        setTotalPages(1);
        setTotalProductCount(0);
      } finally {
        if (mounted) {
          setLoadingProducts(false);
        }
      }
    };
    
    loadProducts();
    return () => { mounted = false; };
  }, [categorySlug, subCategorySlug, page, sortBy, filters, debouncedSearchTerm]);

  // Generate breadcrumb items
  const breadcrumbItems = useMemo(() => {
    const items = [];
    if (category) {
      items.push({ label: category.name, to: `/categories/${category.slug}` });
    }
    if (subCategorySlug && selectedCategory && selectedCategory.slug !== category?.slug) {
      items.push({ label: selectedCategory.name, to: `/categories/${category.slug}/${subCategorySlug}` });
    }
    return items;
  }, [category, selectedCategory, subCategorySlug]);

  // Handle filter changes and reset to page 1
  const handleFilterChange = useCallback((nextFilters) => {
    setFilters(nextFilters);
    setPage(0);
  }, []);

  // Reset all filters to initial state
  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
    setSearchTerm('');
    setPage(0);
  }, [initialFilters]);

  const handleWishlistToggle = async (product) => {
    if (!user?.id) {
      toast('Connectez-vous pour ajouter un produit aux favoris', 'info');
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

  // Loading state for initial category load
  if (loading && !category) {
    return <Loader fullScreen={false} text="Chargement de la catégorie..." />;
  }

  // Error state
  if (error) {
    return (
      <EmptyState
        title="Erreur de chargement"
        description={error}
        action={
          <Button variant="primary" onClick={() => window.location.reload()}>
            Réessayer
          </Button>
        }
      />
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 pb-8" key={viewKey}>
      <div className="container">
        <Breadcrumb items={breadcrumbItems} />

        <CategoryHeader
          title={selectedCategory?.name || category?.name || 'Catégorie'}
          description={selectedCategory?.description || category?.description || 'Découvrez nos produits sélectionnés pour cette catégorie.'}
          productCount={totalProductCount}
          className="mt-4"
        />

        <CategorySubcategories subcategories={subcategories} />

        <div className="flex flex-col lg:flex-row gap-4 items-start">
          <CategorySidebar
            subcategories={subcategories}
            filters={filters}
            onChange={handleFilterChange}
          />

          <section className="flex-1 w-full">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <form className="search-input-with-icon rounded-full" onSubmit={(e) => e.preventDefault()}>
                <Search size={16} className="search-icon-inside" />
                <input
                  type="text"
                  placeholder="Rechercher des produits..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Recherche de produits"
                />
                {searchTerm && (
                  <button type="button" className="clear-button" onClick={() => setSearchTerm('')}>
                    <X size={14} />
                  </button>
                )}
              </form>
              
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 whitespace-nowrap">Trier par</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                >
                  <option value="featured">Sélection</option>
                  <option value="price-asc">Prix croissant</option>
                  <option value="price-desc">Prix décroissant</option>
                  <option value="newest">Nouveautés</option>
                  <option value="rating">Meilleures notes</option>
                </select>
                
                <div className="flex gap-1 p-1 bg-gray-100 rounded-lg ml-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                    aria-label="Vue grille"
                  >
                    <Grid3X3 size={18} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                    aria-label="Vue liste"
                  >
                    <List size={18} />
                  </button>
                </div>
              </div>
            </div>
            <div className="w-full">
              {loadingProducts ? (
                <div className="py-8 text-center text-gray-500">Chargement des produits...</div>
              ) : products.length === 0 ? (
                <div className="w-full flex items-center justify-center py-12">
                  <EmptyState
                    title="Aucun produit trouvé"
                    description="Essayez d'ajuster vos filtres ou votre recherche."
                    action={
                      <Button variant="secondary" onClick={resetFilters}>
                        Réinitialiser les filtres
                      </Button>
                    }
                  />
                </div>
              ) : (
                <>
                  <ProductGrid 
                    products={products} 
                    viewMode={viewMode} 
                    userRole={user?.role || 'USER'}
                    onToggleWishlist={handleWishlistToggle}
                  />
                  <Pagination 
                    currentPage={page + 1} 
                    totalPages={totalPages} 
                    onPageChange={(newPage) => setPage(newPage - 1)} 
                    totalItems={totalProductCount} 
                    itemsPerPage={9} 
                  />
                </>
              )}
            </div>
          </section>
        </div>

        {recommendedProducts.length > 0 && (
          <RecommendedProducts 
            products={recommendedProducts} 
            userRole={user?.role || 'USER'}
            onToggleWishlist={handleWishlistToggle}
          />
        )}
      </div>
    </div>
  );
}