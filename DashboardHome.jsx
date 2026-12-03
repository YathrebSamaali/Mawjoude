// src/user/pages/Dashboard/DashboardHome.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../shared/hooks/useAuth';
import {
  ArrowRight,
  BadgePercent,
  CheckCircle,
  Crown,
  Diamond,
  DollarSign,
  Eye,
  Heart,
  ShieldCheck,
  Sparkles,
  Truck,
  ChevronRight,
  Star as StarIcon,
  Package,
  Activity
} from 'lucide-react';
import '../../../public/pages/Home/HomePageBlue.css';

const UserStats = ({ stats }) => {
  return (
    <div className="features-blue-grid">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="feature-blue-card"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <div className="feature-blue-icon" style={{ background: stat.color }}>
            {stat.icon}
          </div>
          <h3 className="feature-blue-title">{stat.label}</h3>
          <p className="feature-blue-description">
            <strong>{stat.value}</strong>
          </p>
          {stat.change && (
            <p style={{ marginTop: '12px', color: '#4A90D9', fontWeight: '700' }}>
              {stat.change}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

const RecentOrderCard = ({ order }) => {
  const statusIcons = {
    'Livrée': <CheckCircle size={14} />,
    'En cours': <Clock size={14} />,
    'Préparation': <Package size={14} />,
    'Expédiée': <Truck size={14} />,
    'Annulée': <Activity size={14} />
  };

  return (
    <div className="feature-blue-card">
      <div className="hero-blue-card-badge">#{order.id}</div>
      <h3 className="feature-blue-title">Commande {order.status}</h3>
      <p className="feature-blue-description">{order.date}</p>
      <div className="hero-blue-card-line" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="section-tag-blue">
          {statusIcons[order.status]} {order.status}
        </span>
        <span className="current-blue">{order.total}</span>
      </div>
      <p className="feature-blue-description" style={{ marginBottom: '14px' }}>
        {order.products.slice(0, 2).join(', ')}
        {order.products.length > 2 ? ` +${order.products.length - 2} autres` : ''}
      </p>
      <Link to={`/user/orders/${order.id}`} className="section-link-blue">
        Voir les détails <ChevronRight size={16} />
      </Link>
    </div>
  );
};

const WishlistItem = ({ item }) => (
  <div className="feature-blue-card">
    <div className="feature-blue-icon" style={{ background: 'rgba(74, 144, 217, 0.08)' }}>
      <span style={{ fontSize: '24px' }}>{item.emoji}</span>
    </div>
    <h3 className="feature-blue-title">{item.name}</h3>
    <p className="feature-blue-description">{item.price}</p>
    <Link to={`/product/${item.id}`} className="section-link-blue">
      Voir le produit <ArrowRight size={16} />
    </Link>
  </div>
);

export default function DashboardHome() {
  const { user } = useAuth();
  const [greeting, setGreeting] = useState('Bonjour');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Bonjour');
    else if (hour < 18) setGreeting('Bon après-midi');
    else setGreeting('Bonsoir');
  }, []);

  const stats = [
    {
      icon: <Sparkles size={22} />,
      label: 'Commandes',
      value: '24',
      color: 'linear-gradient(135deg, #4A90D9, #6BA3D6)',
      change: '+12%'
    },
    {
      icon: <Heart size={22} />,
      label: 'Favoris',
      value: '18',
      color: 'linear-gradient(135deg, #FF6B6B, #FF8E8E)',
      change: '+3'
    },
    {
      icon: <DollarSign size={22} />,
      label: 'Dépenses',
      value: '2 450 TND',
      color: 'linear-gradient(135deg, #00B894, #00D2A0)',
      change: '+8%'
    },
    {
      icon: <Diamond size={22} />,
      label: 'Points fidélité',
      value: '1 250',
      color: 'linear-gradient(135deg, #FDCB6E, #FFD93D)',
      change: 'Niveau Or'
    }
  ];

  const recentOrders = [
    {
      id: 'ORD-1023',
      date: '15/01/2024',
      status: 'Livrée',
      products: ['iPhone 15 Pro', 'Chargeur USB-C'],
      total: '1 299.00 TND'
    },
    {
      id: 'ORD-1022',
      date: '10/01/2024',
      status: 'En cours',
      products: ['Casque Audio Pro X2', 'Étui de protection'],
      total: '249.90 TND'
    },
    {
      id: 'ORD-1020',
      date: '05/01/2024',
      status: 'Préparation',
      products: ['Montre Connectée X1'],
      total: '219.00 TND'
    }
  ];

  const wishlistItems = [
    { id: 1, name: 'Smartwatch Pro Max', price: '299.00 TND', emoji: '⌚' },
    { id: 2, name: 'Sac de voyage Elite', price: '89.00 TND', emoji: '🧳' },
    { id: 3, name: 'Écouteurs sans fil', price: '99.90 TND', emoji: '🎧' },
    { id: 4, name: 'Lunettes de soleil', price: '59.00 TND', emoji: '🕶️' }
  ];

  const recommendations = [
    { id: 1, name: 'Sac à dos urbain', price: '79.00 TND', emoji: '🎒', rating: 4.7 },
    { id: 2, name: 'Tapis de yoga Pro', price: '29.00 TND', emoji: '🧘', rating: 4.2 },
    { id: 3, name: 'Bouteille isotherme', price: '19.90 TND', emoji: '🚰', rating: 4.3 }
  ];

  const userName = user?.name || 'Utilisateur';

  return (
    <div className="homepage-blue">
      <section className="hero-blue">
        <div className="hero-blue-background">
          <div className="hero-blue-gradient"></div>
          <div className="hero-blue-particles">
            {[...Array(14)].map((_, i) => (
              <div
                key={i}
                className="particle-blue"
                style={{
                  animationDelay: `${i * 0.3}s`,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  width: `${2 + Math.random() * 4}px`,
                  height: `${2 + Math.random() * 4}px`
                }}
              />
            ))}
          </div>
        </div>

        <div className="container-blue">
          <div className="hero-blue-content visible">
            <div className="hero-blue-text">
              <div className="hero-blue-badge">
                <Sparkles size={16} />
                Espace utilisateur
              </div>
              <h1 className="hero-blue-title">
                {greeting}, {userName}
              </h1>
              <p className="hero-blue-subtitle">
                Suivez vos commandes, vos favoris et vos avantages fidélité dans un espace personnalisé.
              </p>
              <div className="hero-blue-actions">
                <Link to="/user/products" className="btn-hero-blue-primary">
                  Explorer les produits
                  <ArrowRight size={18} className="btn-arrow-blue" />
                </Link>
                <Link to="/user/orders" className="btn-hero-blue-secondary">
                  Mes commandes
                </Link>
              </div>
              <div className="hero-blue-stats">
                {stats.slice(0, 3).map((stat, index) => (
                  <div key={index} className="hero-stat-blue">
                    <div className="hero-stat-blue-value">{stat.value}</div>
                    <div className="hero-stat-blue-label">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="hero-blue-visual">
              <div className="hero-blue-card">
                <div className="hero-blue-card-glow"></div>
                <div className="hero-blue-card-content">
                  <div className="hero-blue-card-image">
                    <span className="hero-blue-card-emoji">👑</span>
                  </div>
                  <div className="hero-blue-card-info">
                    <div className="hero-blue-card-badge">
                      <DollarSign size={16} /> Statut fidélité
                    </div>
                    <h3>Vous êtes membre Or</h3>
                    <p>Vous avez accumulé 1 250 points et bénéficiez d'avantages exclusifs.</p>
                    <div className="hero-blue-card-footer">
                      <span className="price-blue">Niveau Or</span>
                      <button className="btn-card-blue">
                        Avantages <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="hero-blue-floating floating-1-blue">
                <Truck size={20} />
                <div>
                  <strong>Livraison express</strong>
                  <span>Suivi en temps réel</span>
                </div>
              </div>
              <div className="hero-blue-floating floating-2-blue">
                <BadgePercent size={20} />
                <div>
                  <strong>Offres exclusives</strong>
                  <span>Des promos adaptées à vous</span>
                </div>
              </div>
              <div className="hero-blue-floating floating-3-blue">
                <ShieldCheck size={20} />
                <div>
                  <strong>Compte sécurisé</strong>
                  <span>Vos informations protégées</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features-blue">
        <div className="container-blue">
          <div className="section-header-blue">
            <div className="section-header-blue-left">
              <span className="section-tag-blue">Statistiques</span>
              <h2>Vos indicateurs clés</h2>
              <p>Un aperçu rapide de votre activité et de vos préférences.</p>
            </div>
            <Link to="/user/profile" className="section-link-blue">
              Voir mon profil <ArrowRight size={16} />
            </Link>
          </div>
          <UserStats stats={stats} />
        </div>
      </section>

      <section className="products-blue">
        <div className="container-blue">
          <div className="section-header-blue">
            <div className="section-header-blue-left">
              <span className="section-tag-blue">Commandes</span>
              <h2>Commandes récentes</h2>
              <p>Retrouvez les détails de vos dernières commandes.</p>
            </div>
            <Link to="/user/orders" className="section-link-blue">
              Tout voir <ArrowRight size={16} />
            </Link>
          </div>
          <div className="products-blue-grid">
            {recentOrders.map((order) => (
              <RecentOrderCard key={order.id} order={order} />
            ))}
          </div>
        </div>
      </section>

      <section className="categories-blue">
        <div className="container-blue">
          <div className="section-header-blue">
            <div className="section-header-blue-left">
              <span className="section-tag-blue">Favoris</span>
              <h2>Vos articles préférés</h2>
              <p>Accédez rapidement aux produits que vous suivez.</p>
            </div>
            <Link to="/user/wishlist" className="section-link-blue">
              Voir tout <ArrowRight size={16} />
            </Link>
          </div>
          <div className="categories-blue-grid">
            {wishlistItems.map((item) => (
              <WishlistItem key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      <section className="testimonials-blue">
        <div className="container-blue">
          <div className="testimonials-blue-header">
            <span className="section-tag-blue">Fidélité</span>
            <h2>Programme fidélité</h2>
            <p>Suivez votre progression et vos récompenses.</p>
          </div>
          <div className="testimonials-blue-grid">
            <div className="testimonial-card-blue">
              <div className="testimonial-card-blue-header">
                <div className="testimonial-card-blue-avatar">🏅</div>
                <div className="testimonial-card-blue-meta">
                  <div className="testimonial-card-blue-name">Points fidélité</div>
                  <div className="testimonial-card-blue-role">Niveau Or</div>
                </div>
              </div>
              <div className="testimonial-card-blue-comment">
                Vous avez accumulé 1 250 points. Il vous reste 250 points pour atteindre Platine.
              </div>
              <div className="testimonial-card-blue-footer">
                <span className="testimonial-card-blue-date">Prochain palier</span>
                <span className="testimonial-card-blue-helpful">Voir avantages</span>
              </div>
            </div>
            <div className="testimonial-card-blue">
              <div className="testimonial-card-blue-header">
                <div className="testimonial-card-blue-avatar">📈</div>
                <div className="testimonial-card-blue-meta">
                  <div className="testimonial-card-blue-name">Activité récente</div>
                  <div className="testimonial-card-blue-role">Historique</div>
                </div>
              </div>
              <div className="testimonial-card-blue-comment">
                <ul style={{ paddingLeft: '18px', margin: '0', color: '#4A4A4A', lineHeight: '1.8' }}>
                  <li>Commande #ORD-1023 livrée</li>
                  <li>Smartwatch Pro Max ajoutée aux favoris</li>
                  <li>Nouvel avis sur Casque Audio Pro X2</li>
                </ul>
              </div>
              <div className="testimonial-card-blue-footer">
                <span className="testimonial-card-blue-date">Dernière mise à jour</span>
                <span className="testimonial-card-blue-helpful">Voir l'activité</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
