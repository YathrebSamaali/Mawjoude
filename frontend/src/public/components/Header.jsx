// src/public/components/Header.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../shared/hooks/useAuth';
import { useWishlist } from '../../shared/contexts/WishlistContext';
import Avatar from '../../shared/components/ui/Avatar';
import CartIcon from '../../shared/components/CartIcon';
import CategoryDropdown from '../../shared/components/ui/CategoryDropdown';
import ProfileDropdown from './ProfileDropdown';
import realApiService from '../../services/realApiService';
import userService from '../../services/userService';
import {
  Sparkle, User, Search, Heart, Menu, X, Diamond,
  ChevronDown, ChevronRight, Bell, LogOut, Settings, Package,
  MapPin, MessageSquareText, ArrowRight
} from 'lucide-react';
import Button from '../../shared/components/ui/Button';

const navItems = [
  { path: '/', label: 'Accueil' },
  { path: '/products', label: 'Produits' },
  { path: '/promotions', label: 'Promotions' },
];

const getSlug = (value = '') =>
  String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const normalizeCategoryTree = (items = []) => {
  if (!Array.isArray(items)) return [];

  return items
    .filter(Boolean)
    .map((category) => {
      const subCategories = normalizeCategoryTree(category.subCategories ?? category.children ?? []);

      return {
        ...category,
        id: category.id ?? category.slug ?? getSlug(category.name),
        name: category.name || 'Catégorie',
        slug: category.slug || getSlug(category.name),
        subCategories,
      };
    })
    .filter((category) => category.name);
};

const getCategoryChildren = (category) => category?.subCategories ?? category?.children ?? [];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartCount, user, logout, isAuthenticated } = useAuth();
  const { wishlistCount } = useWishlist();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [progress, setProgress] = useState(0);
  const [categoryTree, setCategoryTree] = useState([]);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [categoriesDropdownOpen, setCategoriesDropdownOpen] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const profileMenuRef = useRef(null);
  const headerRef = useRef(null);

  const normalizedCategoryTree = useMemo(() => normalizeCategoryTree(categoryTree), [categoryTree]);

  useEffect(() => {
    const query = new URLSearchParams(location.search).get('q') || '';
    setSearchQuery(location.pathname === '/search' ? query : '');
  }, [location.pathname, location.search]);

  useEffect(() => {
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        setHeaderHeight(headerRef.current.offsetHeight);
      }
    };

    updateHeaderHeight();
    window.addEventListener('resize', updateHeaderHeight);
    return () => window.removeEventListener('resize', updateHeaderHeight);
  }, []);

  const handleCategorySelect = (category, subCategory = null) => {
    setCategoriesDropdownOpen(false);
    navigateToCategory(category, subCategory);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleLogout = async () => {
    await logout('user');
    setProfileMenuOpen(false);
    navigate('/');
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60);
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? (window.scrollY / height) * 100 : 0);
    };

    const loadCategories = async () => {
      try {
        const tree = await realApiService.getCategoryTree();
        if (Array.isArray(tree) && tree.length > 0) {
          setCategoryTree(tree);
        }
      } catch (error) {
        setCategoryTree([]);
      }
    };

    const loadUnreadNotificationCount = async () => {
      if (user?.id && user?.role !== 'ADMIN' && user?.role !== 'VENDOR') {
        try {
          const count = await userService.getUnreadNotificationsCount();
          setUnreadNotificationCount(count || 0);
        } catch (error) {
          console.error('Error loading unread notification count:', error);
          setUnreadNotificationCount(0);
        }
      } else {
        setUnreadNotificationCount(0);
      }
    };

    loadCategories();
    loadUnreadNotificationCount();
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [user?.id]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setCategoriesDropdownOpen(false);
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const navigateToCategory = (category, subCategory = null) => {
    setCategoriesDropdownOpen(false);
    setMenuOpen(false);

    if (subCategory) {
      navigate(`/categories/${category.slug}/${subCategory.slug}`);
    } else {
      navigate(`/categories/${category.slug}`);
    }
  };

  return (
    // ICI : Le fond du header global devient bleu quand on n'a pas scrollé
    <header ref={headerRef} className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white shadow-md' : 'bg-[#182e6a]'
    }`}>
      
      {/* Top bar */}
      <div className="hidden py-1 text-sm bg-secondary text-white sm:block">
        <div className="container flex justify-between items-center gap-4">
          <div className="flex items-center gap-6 text-white">
            
            <span>Livraison gratuite dès 150 TND</span>
            <span>Nouveaux clients : -10% avec le code BIENVENUE</span>
          </div>
          <div className="flex gap-4 items-center">
            <Link to="/about" className="text-sm text-white">À propos</Link>
            <Link to="/vendors" className="text-sm text-white">Vendeurs</Link>
            <Link to="/contact" className="text-sm text-white">Contact</Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="py-2 bg-white">
        <div className="container flex flex-wrap justify-between items-center gap-x-6 gap-y-2 lg:flex-nowrap">
          <Link to="/" className="flex items-center text-decoration-none text-gray-900">
            <img 
              src="/assets/images/logo.png" 
              alt="Mawjoud Logo" 
              className="w-50 h-12 object-contain"
            />
          </Link>

          <button
            className="order-2 ml-auto flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-gray-100 lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <form
            className="search-input-with-icon order-last min-w-0 w-full rounded-full lg:order-none lg:min-w-[240px] lg:max-w-md lg:flex-1"
            onSubmit={handleSearchSubmit}
          >
            <Search size={16} className="search-icon-inside" />
            <input
              type="text"
              className="min-w-0"
              placeholder="Que recherchez-vous ?"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Recherche de produits"
            />
            {searchQuery && (
              <button type="button" className="clear-button" onClick={() => setSearchQuery('')} aria-label="Effacer la recherche">
                <X size={14} />
              </button>
            )}
            <button
              type="submit"
              className="flex-shrink-0 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!searchQuery.trim()}
            >
              Rechercher
            </button>
          </form>

          <nav className={`${menuOpen ? 'flex flex-col absolute top-full left-0 right-0 bg-white p-4 shadow-xl rounded-lg mt-2 z-50' : 'hidden'} lg:flex lg:flex-row lg:items-center lg:static lg:bg-transparent lg:p-0 lg:shadow-none lg:rounded-none lg:mt-0`}>
            <ul className={`flex ${menuOpen ? 'flex-col' : 'flex-row'} list-none m-0 p-0 gap-1 lg:items-center`}>
              {navItems.filter(link => !link.requiresAuth || user).map((link, index) => (
                <React.Fragment key={link.path}>
                  <li>
                    <Link
                      to={link.path}
                      className={`px-3 py-2 rounded-md ${
                        location.pathname === link.path
                          ? 'text-primary'
                          : 'text-gray-900'
                      }`}
                      onClick={() => setMenuOpen(false)}
                    >
                      {link.label}
                    </Link>
                  </li>
                  {link.path === '/products' && (
                    <li className="relative">
                      <button
                        type="button"
                        className={`flex items-center gap-2 rounded-lg px-4 py-2 font-medium transition-all duration-200 ${
                          categoriesDropdownOpen
                            ? 'bg-primary-50 text-primary shadow-sm'
                            : 'text-gray-900 hover:bg-primary-50 hover:text-primary'
                        }`}
                        onClick={() => setCategoriesDropdownOpen((prev) => !prev)}
                        onMouseEnter={() => !menuOpen && setCategoriesDropdownOpen(true)}
                        aria-expanded={categoriesDropdownOpen}
                        aria-haspopup="menu"
                        aria-label="Ouvrir les catégories"
                      >
                        Catégories
                        <ChevronDown size={16} className={`transition-transform duration-200 ${categoriesDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      <CategoryDropdown
                        categories={normalizedCategoryTree}
                        isOpen={categoriesDropdownOpen}
                        onClose={() => setCategoriesDropdownOpen(false)}
                        onCategorySelect={handleCategorySelect}
                        isMobile={menuOpen}
                      />
                    </li>
                  )}
                </React.Fragment>
              ))}
            </ul>
            <div className="flex items-center gap-2 ml-auto pl-4 border-l border-gray-200 lg:mt-0">
              <Link to={user?.id ? '/user/wishlist' : '/login'} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-700 hover:text-primary transition-colors relative" aria-label="Favoris">
                <Heart size={20} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>
              {user?.id && (
                <Link to="/user/notifications" className="w-10 h-10 rounded-full flex items-center justify-center text-gray-700 hover:text-primary transition-colors relative" aria-label="Notifications">
                  <Bell size={20} />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                    </span>
                  )}
                </Link>
              )}
              <CartIcon />
              {isAuthenticated('user') && user?.id ? (
                <div className="vendor-profile" ref={profileMenuRef}>
                  <button
                    type="button"
                    className="profile-avatar"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    aria-label="Compte"
                    aria-expanded={profileMenuOpen}
                  >
                    <img
                      src={user?.avatar || user?.avatarUrl || user?.picture || user?.profileImage || user?.image || 
                           `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim())}&background=4A90D9&color=fff&size=128`}
                      alt={user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim()}
                      className="w-full h-full rounded-full object-cover"
                      onError={(e) => {
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim())}&background=4A90D9&color=fff&size=128`;
                      }}
                    />
                  </button>

                  <ProfileDropdown
                    isOpen={profileMenuOpen}
                    onClose={() => setProfileMenuOpen(false)}
                    onLogout={handleLogout}
                  />
                </div>
              ) : (
                <Link to="/login" className="w-10 h-10 rounded-full flex items-center justify-center text-gray-700 hover:text-primary transition-colors" aria-label="Compte">
                  <User size={20} />
                </Link>
              )}
            </div>
          </nav>

        </div>
      </div>

      {/* Progress bar */}
      <div className="h-[2px] bg-gray-200 relative">
        <div className="h-full bg-gradient-primary transition-all duration-100" style={{ width: `${progress}%` }} />
      </div>
    </header>
  );
}