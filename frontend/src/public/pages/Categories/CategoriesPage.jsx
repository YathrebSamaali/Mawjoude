// src/public/pages/Categories/CategoriesPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { ChevronRight, Sparkles, Grid3X3, List } from 'lucide-react';
import Button from '../../../shared/components/ui/Button';
import Badge from '../../../shared/components/ui/Badge';
import Loader from '../../../shared/components/ui/Loader';
import EmptyState from '../../../shared/components/ui/EmptyState';
import Breadcrumb from '../../../shared/components/ui/Breadcrumb';
import realApiService from '../../../services/realApiService';

// Category Card Component
const CategoryCard = ({ category }) => {
  return (
    <Link
      to={`/categories/${category.slug}`}
      className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all duration-300"
    >
      <div className="w-12 h-12 rounded-lg flex items-center justify-center text-xl bg-primary-100 text-primary">
        {category.icon || '📦'}
      </div>
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-gray-900">{category.name}</h3>
        <p className="text-xs text-gray-500">{category.description || ''}</p>
        <span className="text-xs text-gray-400">{category.productCount || 0} produits</span>
      </div>
      <ChevronRight size={20} className="text-gray-300" />
    </Link>
  );
};

// Main Page
export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        const tree = await realApiService.getCategoryTree();
        const categoryList = Array.isArray(tree) ? tree : tree?.items || [];
        setCategories(categoryList);
      } catch (err) {
        setError('Impossible de charger les catégories.');
        console.error('Error loading categories:', err);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="pb-8">
          <Loader fullScreen={false} text="Chargement des catégories..." />
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="pb-8">
          <EmptyState
            title="Erreur de chargement"
            description={error}
            action={
              <Button variant="primary" onClick={() => window.location.reload()}>
                Réessayer
              </Button>
            }
          />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="pb-8">
        <div className="container">
          <Breadcrumb items={[{ label: 'Catégories' }]} />

          <section className="bg-gradient-hero text-white rounded-2xl p-10 mb-10 mt-4">
            <div className="flex flex-col md:flex-row gap-12 items-center">
              <div className="flex-1">
                <Badge variant="light" className="bg-white/10 text-white border-white/20 mb-4">
                  <Sparkles size={16} className="mr-2" /> Explorez nos univers
                </Badge>
                <h1 className="text-3xl md:text-4xl font-extrabold mb-4">Nos Catégories</h1>
                <p className="text-white/80 max-w-lg">Découvrez des milliers de produits organisés par catégorie.</p>
                <div className="flex gap-8 mt-8">
                  <div>
                    <div className="text-2xl font-bold">{categories.reduce((acc, cat) => acc + (cat.productCount || 0), 0)}</div>
                    <div className="text-sm text-white/60">Produits disponibles</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{categories.length}</div>
                    <div className="text-sm text-white/60">Catégories</div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 w-full md:w-80">
                {categories.slice(0, 6).map((cat) => (
                  <div key={cat.id} className="p-4 rounded-lg text-center text-white bg-gradient-primary">
                    <div className="text-2xl">{cat.icon || '📦'}</div>
                    <div className="text-xs font-semibold">{cat.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Liste des catégories */}
          <section>
            <div className="flex justify-between items-end mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Toutes les catégories</h2>
                <p className="text-gray-500">Explorez notre catalogue complet</p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 size={16} />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List size={16} />
                </Button>
              </div>
            </div>
            
            {categories.length === 0 ? (
              <EmptyState
                title="Aucune catégorie trouvée"
                description="Aucune catégorie disponible pour le moment"
              />
            ) : (
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4' : 'space-y-3'}>
                {categories.map((category) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}