// src/admin/pages/Wishlists/Wishlists.jsx
import React, { useEffect, useState } from "react";
import { API_ROOT_URL } from '../../../shared/config/api';
import {
  Heart,
  Search,
  TrendingUp,
  Package,
  Users,
  Trophy,
  Medal,
  Award,
  Calendar,
  Filter,
  RefreshCw,
  Download,
  Eye,
  User,
  BarChart3,
  Star,
  ChevronDown,
  ChevronUp,
  X,
  Crown,
} from "lucide-react";
import { useToast } from '../../../shared/contexts/ToastContext';
import AdminHeader from "../../components/shared/AdminHeader";
import AdminToolbar from "../../components/shared/AdminToolbar";
import AdminFilterButton from "../../components/shared/AdminFilterButton";
import AdminFilterPanel from "../../components/shared/AdminFilterPanel";
import AdminTable from "../../components/shared/AdminTable";
import AdminLoading from "../../components/shared/AdminLoading";
import AdminError from "../../components/shared/AdminError";
import AdminPagination from "../../components/shared/AdminPagination";
import AdminEmptyState from "../../components/shared/AdminEmptyState";
import AdminExportDropdown from "../../components/shared/AdminExportDropdown";
import AdminCard from "../../components/shared/AdminCard";
import AdminBadge from "../../components/shared/AdminBadge";
import "./Wishlists.css";

export default function Wishlists() {
  const { toast } = useToast();
  
  // États pour les données
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("overview"); // overview, products, users, categories
  const [period, setPeriod] = useState("WEEK");
  const [category, setCategory] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  
  // États pour les données
  const [stats, setStats] = useState({
    totalFavorites: 0,
    totalUsers: 0,
    totalProducts: 0,
    topCategory: "-",
  });
  
  const [topProducts, setTopProducts] = useState([]);
  const [usersWithFavorites, setUsersWithFavorites] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  
  // Modal states
  const [showUserWishlistModal, setShowUserWishlistModal] = useState(false);
  const [selectedUserWishlist, setSelectedUserWishlist] = useState(null);
  const [selectedUserName, setSelectedUserName] = useState("");
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(12);

  // Charger les données depuis l'API backend
  useEffect(() => {
    loadWishlistData();
  }, [period, category, searchQuery]);

  const loadWishlistData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Construire l'URL avec les filtres
      const params = new URLSearchParams();
      if (period) params.append("period", period);
      if (category) params.append("category", category);
      if (searchQuery) params.append("searchQuery", searchQuery);
      
      // Charger les statistiques globales
      const statsResponse = await fetch(`${API_ROOT_URL}/admin/wishlist/stats?${params}`);
      const statsData = await statsResponse.json();
      
      if (statsData.success) {
        setStats({
          totalFavorites: statsData.data.totalWishlists,
          totalUsers: statsData.data.totalUsersWithWishlists,
          totalProducts: statsData.data.totalProductsWishlisted,
          topCategory: statsData.data.topCategories?.[0]?.category || "-",
        });
        setCategoryStats(statsData.data.topCategories || []);
      }
      
      // Charger les top produits
      const productsResponse = await fetch(`${API_ROOT_URL}/admin/wishlist/top-products?${params}&limit=12`);
      const productsData = await productsResponse.json();
      
      if (productsData.success) {
        setTopProducts(productsData.data || []);
      }
      
      // Charger les utilisateurs
      const usersResponse = await fetch(`${API_ROOT_URL}/admin/wishlist/users?page=0&size=20`);
      const usersData = await usersResponse.json();
      
      if (usersData.success) {
        setUsersWithFavorites(usersData.data.content || usersData.data || []);
      }
      
    } catch (err) {
      setError("Erreur lors du chargement des données");
      console.error("Error loading wishlist data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadWishlistData();
    toast("Données rafraîchies avec succès", "success");
  };

  const handleExport = (format) => {
    toast(`Export ${format} en cours de développement`, "info");
  };

  const handleViewUserFavorites = async (userId, userName) => {
    try {
      const response = await fetch(`${API_ROOT_URL}/admin/wishlist/users/${userId}?page=0&size=20`);
      const data = await response.json();
      
      if (data.success) {
        setSelectedUserWishlist(data.data.content || data.data || []);
        setSelectedUserName(userName);
        setShowUserWishlistModal(true);
        toast(`Wishlist de l'utilisateur chargée`, "success");
      }
    } catch (err) {
      toast("Erreur lors du chargement de la wishlist utilisateur", "error");
    }
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return <span className="rank-badge gold">🥇 #1</span>;
    if (rank === 2) return <span className="rank-badge silver">🥈 #2</span>;
    if (rank === 3) return <span className="rank-badge bronze">🥉 #3</span>;
    return <span className="rank-badge other">#{rank}</span>;
  };

  const getEvolutionClass = (evolution) => {
    if (evolution > 0) return "evolution-positive";
    if (evolution < 0) return "evolution-negative";
    return "evolution-neutral";
  };

  const renderOverview = () => (
    <div className="wishlists-overview">
      {/* Statistiques principales */}
      <div className="stats-grid">
        <AdminCard
          icon={<Heart size={24} />}
          title="Total Favoris"
          value={stats.totalFavorites}
          color="#f7971e"
        />
        <AdminCard
          icon={<Users size={24} />}
          title="Utilisateurs actifs"
          value={stats.totalUsers}
          color="#24eddc"
        />
        <AdminCard
          icon={<Package size={24} />}
          title="Produits concernés"
          value={stats.totalProducts}
          color="#fb0b0b"
        />
        <AdminCard
          icon={<Trophy size={24} />}
          title="Top Catégorie"
          value={stats.topCategory}
          color="#f47575"
        />
      </div>

      {/* Top Produits */}
      <div className="section-container">
        <div className="section-header">
          <h3>🏆 Top Produits les plus souhaités</h3>
        </div>
        
        <AdminTable
          columns={[
            { key: "rank", label: "Rang", sortable: true },
            { key: "name", label: "Produit", sortable: true },
            { key: "category", label: "Catégorie", sortable: true },
            { key: "users", label: "Utilisateurs", sortable: true },
            { key: "popularity", label: "Popularité", sortable: true },
            { key: "evolution", label: "Évolution", sortable: true },
          ]}
          data={topProducts.map((product, index) => ({
            rank: getRankBadge(index + 1),
            name: (
              <div className="table-product-name">
                <img
                  src={product.thumbnailUrl || '/assets/images/img2.jpg'}
                  alt=""
                  className="table-product-image"
                />
                {product.productName}
              </div>
            ),
            category: product.category || "-",
            users: product.userCount,
            popularity: `${product.popularityPercentage}%`,
            evolution: (
              <span className={`evolution-badge ${getEvolutionClass(product.evolution)}`}>
                {product.evolution > 0 ? "+" : ""}{product.evolution}%
              </span>
            ),
          }))}
        />
      </div>

      {/* Statistiques par catégorie */}
      <div className="section-container">
        <div className="section-header">
          <h3>📊 Statistiques par catégorie</h3>
        </div>
        <div className="categories-list">
          {categoryStats.map((cat, index) => (
            <div key={index} className="category-item">
              <AdminBadge text={cat.category} color="#f7971e" />
              <div className="category-stats">
                <span className="category-count">{cat.favoriteCount} favoris</span>
                <span className="category-percentage">{cat.percentage}%</span>
              </div>
              <div className="category-progress">
                <div
                  className="category-progress-bar"
                  style={{ width: `${cat.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="wishlists-users">
      <AdminTable
        columns={[
          { key: "user", label: "Utilisateur", sortable: true },
          { key: "email", label: "Email", sortable: true },
          { key: "favorites", label: "Favoris", sortable: true },
          { key: "actions", label: "Actions", sortable: false },
        ]}
        data={usersWithFavorites.map((user) => ({
          user: (
            <div className="table-user-info">
              <div className="user-avatar">
                {user.userName ? user.userName.substring(0, 2).toUpperCase() : 
                 user.name ? user.name.substring(0, 2).toUpperCase() : "NA"}
              </div>
              <span>{user.userName || user.name || "Inconnu"}</span>
            </div>
          ),
          email: user.email || "N/A",
          favorites: <AdminBadge text={user.favoriteCount} color="#f7971e" />,
          actions: (
            <button
              className="action-button"
              onClick={() => handleViewUserFavorites(user.userId, user.userName || user.name)}
            >
              <Eye size={16} />
              Voir
            </button>
          ),
        }))}
      />
    </div>
  );

  const renderCategories = () => (
    <div className="wishlists-categories">
      <div className="categories-list">
        {categoryStats.map((cat, index) => (
          <div key={index} className="category-card">
            <div className="category-header">
              <AdminBadge text={cat.category} color="#f7971e" />
              <span className="category-rank">#{index + 1}</span>
            </div>
            <div className="category-body">
              <div className="category-main-stats">
                <div className="category-stat">
                  <Heart size={20} />
                  <span>{cat.favoriteCount}</span>
                </div>
                <div className="category-stat">
                  <BarChart3 size={20} />
                  <span>{cat.percentage}%</span>
                </div>
              </div>
              <div className="category-progress">
                <div
                  className="category-progress-bar"
                  style={{ width: `${cat.percentage}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return <AdminLoading message="Chargement des données de favoris..." />;
  }

  if (error) {
    return <AdminError message={error} onRetry={loadWishlistData} />;
  }

  return (
    <div className="wishlists-page">
      <AdminHeader
        title="Liste de souhaits / Favoris"
        subtitle="Analyse des préférences utilisateurs et statistiques de popularité"
        icon={Heart}
      />

      <AdminToolbar>
        <div className="toolbar-left">
          <AdminFilterButton
            active={showFilters}
            count={[period !== "WEEK", category, searchQuery].filter(Boolean).length}
            onClick={() => setShowFilters(!showFilters)}
          />
          
          <div className="view-mode-selector">
            <button
              className={`mode-btn ${viewMode === "overview" ? "active" : ""}`}
              onClick={() => setViewMode("overview")}
            >
              <Trophy size={18} />
              Vue d'ensemble
            </button>
            <button
              className={`mode-btn ${viewMode === "users" ? "active" : ""}`}
              onClick={() => setViewMode("users")}
            >
              <Users size={18} />
              Utilisateurs
            </button>
            <button
              className={`mode-btn ${viewMode === "categories" ? "active" : ""}`}
              onClick={() => setViewMode("categories")}
            >
              <BarChart3 size={18} />
              Catégories
            </button>
          </div>
        </div>

        <div className="toolbar-right">
          <button className="toolbar-button" onClick={handleRefresh}>
            <RefreshCw size={18} />
            Rafraîchir
          </button>
          <AdminExportDropdown onExport={handleExport} />
        </div>
      </AdminToolbar>

      {showFilters && (
        <AdminFilterPanel onClose={() => setShowFilters(false)}>
          <div className="filter-section">
            <label>
              <Calendar size={16} />
              Période
            </label>
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="ALL">Tout</option>
              <option value="DAY">Dernier jour</option>
              <option value="WEEK">Dernière semaine</option>
              <option value="MONTH">Dernier mois</option>
              <option value="YEAR">Dernière année</option>
            </select>
          </div>

          <div className="filter-section">
            <label>
              <Package size={16} />
              Catégorie
            </label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Toutes</option>
              <option value="Smartphones">Smartphones</option>
              <option value="Laptops">Laptops</option>
              <option value="Audio">Audio</option>
              <option value="Gaming">Gaming</option>
              <option value="Wearables">Wearables</option>
            </select>
          </div>

          <div className="filter-section">
            <label>
              <Search size={16} />
              Recherche
            </label>
            <input
              type="text"
              placeholder="Nom du produit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-actions">
            <button
              className="btn-secondary"
              onClick={() => {
                setPeriod("WEEK");
                setCategory("");
                setSearchQuery("");
              }}
            >
              Réinitialiser
            </button>
            <button className="btn-primary" onClick={() => setShowFilters(false)}>
              Appliquer
            </button>
          </div>
        </AdminFilterPanel>
      )}

      <div className="wishlists-content">
        {viewMode === "overview" && renderOverview()}
        {viewMode === "users" && renderUsers()}
        {viewMode === "categories" && renderCategories()}
      </div>

      {/* Modal pour afficher la wishlist d'un utilisateur */}
      {showUserWishlistModal && (
        <div className="user-wishlist-modal-overlay" onClick={() => setShowUserWishlistModal(false)}>
          <div className="user-wishlist-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <Heart size={20} />
                Liste de souhaits - {selectedUserName}
              </h3>
              <button 
                className="close-button" 
                onClick={() => setShowUserWishlistModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-content">
              {selectedUserWishlist && selectedUserWishlist.length > 0 ? (
                <div className="user-wishlist-grid">
                  {selectedUserWishlist.map((item) => (
                    <div key={item.productId} className="wishlist-item-card">
                      <div className="wishlist-item-image">
                        <img
                          src={item.thumbnailUrl || '/assets/images/img2.jpg'}
                          alt={item.productName}
                          onError={(e) => {
                            e.target.src = '/assets/images/img2.jpg';
                          }}
                        />
                      </div>
                      <div className="wishlist-item-info">
                        <h4 className="wishlist-item-name">{item.productName}</h4>
                        <div className="wishlist-item-meta">
                          <AdminBadge text={item.category || "Non catégorisé"} color="#f7971e" />
                          <span className="wishlist-item-date">
                            {new Date(item.addedAt).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-wishlist">
                  <Heart size={48} />
                  <p>Aucun produit dans la liste de souhaits</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}