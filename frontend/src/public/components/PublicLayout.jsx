// src/public/components/PublicLayout.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Heart, User, Menu, X, Store, Shield } from 'lucide-react';
import { useCart } from '../../shared/contexts/CartContext';
import { useWishlist } from '../../shared/contexts/WishlistContext';
import { useAuth } from '../../shared/hooks/useAuth';

export default function PublicLayout({ children }) {
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const { wishlistCount } = useWishlist();
  const { isAuthenticated, isAdmin, isVendor, user } = useAuth();
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const dashboardPath = isAdmin()
    ? '/admin/dashboard'
    : isVendor()
      ? '/vendor/dashboard'
      : isAuthenticated('user')
        ? '/user/dashboard'
        : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/assets/images/logo.png" alt="Mawjoud" className="h-9 w-auto object-contain" />
            <span className="font-bold text-lg tracking-tight text-secondary hidden sm:inline">Mawjoud</span>
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un produit, une marque..."
              className="w-full pl-4 pr-10 py-2 text-sm rounded-full border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              aria-label="Rechercher"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary"
            >
              <Search size={17} />
            </button>
          </form>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link to="/products" className="hover:text-primary transition-colors">Produits</Link>
            <Link to="/products?promo=true" className="hover:text-primary transition-colors">Promotions</Link>
            <Link to="/vendors" className="hover:text-primary transition-colors">Vendeurs</Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/wishlist"
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-primary transition-colors"
              aria-label="Favoris"
            >
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-primary transition-colors"
              aria-label="Panier"
            >
              <ShoppingBag size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {isAuthenticated() ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-secondary text-white text-sm font-medium hover:bg-secondary-light transition-colors"
              >
                <User size={16} />
                <span className="hidden sm:inline">{user?.firstName || user?.name || 'Mon espace'}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors"
              >
                Connexion
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un produit..."
                className="w-full pl-3.5 pr-10 py-2 text-sm rounded-lg border border-slate-200"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Search size={16} />
              </button>
            </form>
            <div className="flex flex-col gap-2 text-sm font-medium">
              <Link to="/products" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700">Produits</Link>
              <Link to="/products?promo=true" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700">Promotions</Link>
              <Link to="/vendors" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700">Vendeurs</Link>
              <Link to="/admin/login" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-500">Espace Admin</Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-secondary text-slate-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <img src="/assets/images/logo.png" alt="Mawjoud" className="h-8 w-auto bg-white rounded p-1" />
              <span className="font-bold text-white text-lg">Mawjoud</span>
            </div>
            <p className="text-sm text-slate-400">
              Marketplace multi-vendeurs avec recommandations personnalisées et livraison rapide partout en Tunisie.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Boutique</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/products" className="hover:text-white">Catalogue complet</Link></li>
              <li><Link to="/products?promo=true" className="hover:text-white">Promotions & Offres</Link></li>
              <li><Link to="/vendors" className="hover:text-white">Nos vendeurs</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Espaces</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-white flex items-center gap-1.5"><User size={14} /> Espace Client</Link></li>
              <li><Link to="/vendor/dashboard" className="hover:text-white flex items-center gap-1.5"><Store size={14} /> Espace Vendeur</Link></li>
              <li><Link to="/admin/login" className="hover:text-white flex items-center gap-1.5"><Shield size={14} /> Administration</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Codes Promo Actifs</h4>
            <p className="text-xs text-slate-400 mb-2">Utilisez au panier :</p>
            <div className="inline-block px-3 py-1.5 rounded bg-white/10 text-primary-light font-mono text-xs font-semibold">
              WELCOME10 (-10%)
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Mawjoud Marketplace. Tous droits réservés.
        </div>
      </footer>
    </div>
  );
}
