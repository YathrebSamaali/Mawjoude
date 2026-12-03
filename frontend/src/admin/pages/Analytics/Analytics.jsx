// src/admin/pages/Analytics/Analytics.jsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3, TrendingUp, Activity, PieChart,
  Download, ArrowUp, ArrowDown, Calendar,
  ShoppingBag, Users, DollarSign, Package,
  Filter, ChevronDown, BrainCircuit, Search, Gem, Shield,
  LineChart, BarChart2, Target, Zap, Eye, MousePointer2,
  Database, RefreshCw,
} from 'lucide-react';
import adminService from '../../../services/adminService';
import './Analytics.css';

export default function Analytics() {
  const [period, setPeriod] = useState('week');
  const [aiPerformance, setAiPerformance] = useState(null);
  const [semanticStats, setSemanticStats] = useState(null);
  const [popularProducts, setPopularProducts] = useState([]);
  const [productTrends, setProductTrends] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [algorithmPerformance, setAlgorithmPerformance] = useState([]);
  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [userEngagementData, setUserEngagementData] = useState([]);
  const [embeddingOverview, setEmbeddingOverview] = useState(null);
  const [embeddingRefreshKey, setEmbeddingRefreshKey] = useState(0);
  const [embeddingLoading, setEmbeddingLoading] = useState(true);
  const [embeddingError, setEmbeddingError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;
    setEmbeddingLoading(true);
    adminService.getAiEmbeddingOverview(50)
      .then((overview) => {
        if (isCurrent) {
          setEmbeddingOverview(overview);
          setEmbeddingError('');
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setEmbeddingError(error.response?.data?.message || 'Impossible de charger les embeddings.');
        }
      })
      .finally(() => {
        if (isCurrent) setEmbeddingLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [embeddingRefreshKey]);

  useEffect(() => {
    const loadAiAnalytics = async () => {
      try {
        setLoading(true);
        const [performance, semantic, popular, trends, opportunitiesData, chart, algoPerf, timeSeries, engagement] = await Promise.all([
          adminService.getAiRecommendationPerformance(),
          adminService.getSemanticSearchStats(),
          adminService.getPopularProducts(5),
          adminService.getProductTrends(),
          adminService.getAiBusinessOpportunities(),
          adminService.getAnalyticsChart(period),
          adminService.getAlgorithmPerformance(),
          adminService.getTimeSeriesData(),
          adminService.getUserEngagement(),
        ]);

        setAiPerformance(performance);
        setSemanticStats(semantic);
        setPopularProducts(Array.isArray(popular) ? popular : []);
        setProductTrends(Array.isArray(trends) ? trends : []);
        setOpportunities(Array.isArray(opportunitiesData) ? opportunitiesData : []);
        setChartData(Array.isArray(chart) ? chart : []);
        setAlgorithmPerformance(Array.isArray(algoPerf) ? algoPerf : []);
        setTimeSeriesData(Array.isArray(timeSeries) ? timeSeries : []);
        setUserEngagementData(Array.isArray(engagement) ? engagement : []);
      } catch (error) {
        setAiPerformance(null);
        setSemanticStats(null);
        setPopularProducts([]);
        setProductTrends([]);
        setOpportunities([]);
        setChartData([]);
        setAlgorithmPerformance([]);
        setTimeSeriesData([]);
        setUserEngagementData([]);
      } finally {
        setLoading(false);
      }
    };

    loadAiAnalytics();
  }, [period]);

  const aiStats = useMemo(() => {
    const base = [];
    if (aiPerformance) {
      base.push({
        title: 'Performance IA',
        value: `${Number(aiPerformance.recommendationScore ?? 0).toFixed(1)}%`,
        icon: <BrainCircuit size={22} />,
        color: 'indigo',
        trend: 12.4,
        subtitle: `Couverture ${aiPerformance.coverage ?? '--'}%`,
      });
    }
    if (semanticStats) {
      base.push({
        title: 'Recherche sémantique',
        value: `${Number(semanticStats.semanticPrecision ?? 0).toFixed(1)}%`,
        icon: <Search size={22} />,
        color: 'blue',
        trend: 4.3,
        subtitle: `${semanticStats.totalQueries ?? 0} recherches`,
      });
    }
    base.push({
      title: 'Produits populaires',
      value: `${popularProducts.length}`,
      icon: <Package size={22} />,
      color: 'gold',
      trend: 8.1,
      subtitle: 'Top observés',
    });
    base.push({
      title: 'Tendances IA',
      value: `${Math.max(0, productTrends.length)}`,
      icon: <TrendingUp size={22} />,
      color: 'purple',
      trend: 6.8,
      subtitle: 'Segments détectés',
    });
    return base;
  }, [aiPerformance, semanticStats, popularProducts, productTrends]);

  const stats = [
    {
      title: 'Taux de conversion',
      value: '14.8%',
      icon: <BarChart3 size={22} />,
      color: 'indigo',
      trend: 5.2,
      subtitle: '+2.1% vs mois dernier'
    },
    {
      title: 'Chiffre d\'affaires',
      value: '52.3K€',
      icon: <TrendingUp size={22} />,
      color: 'gold',
      trend: 12.5,
      subtitle: '+8.2% vs mois dernier'
    },
    {
      title: 'Sessions',
      value: '1,274',
      icon: <Activity size={22} />,
      color: 'blue',
      trend: -3.1,
      subtitle: '-2.1% vs mois dernier'
    },
    {
      title: 'Panier moyen',
      value: '124€',
      icon: <PieChart size={22} />,
      color: 'purple',
      trend: 8.7,
      subtitle: '+5.3% vs mois dernier'
    },
  ];

  const maxVentes = chartData.length > 0 ? Math.max(...chartData.map(d => d.ventes || 0)) : 0;
  const maxVisites = chartData.length > 0 ? Math.max(...chartData.map(d => d.visites || 0)) : 0;
  const maxRecommandations = chartData.length > 0 ? Math.max(...chartData.map(d => d.recommandations || 0)) : 0;
  const maxClics = chartData.length > 0 ? Math.max(...chartData.map(d => d.clics || 0)) : 0;
  const maxEngagement = userEngagementData.length > 0 ? Math.max(...userEngagementData.map(d => d.value || 0)) : 0;

  const topProducts = [
    { name: 'iPhone 15 Pro', sales: 234, revenue: '299K€', growth: 15, category: 'Électronique' },
    { name: 'MacBook Air', sales: 156, revenue: '234K€', growth: 8, category: 'Électronique' },
    { name: 'AirPods Pro', sales: 342, revenue: '89K€', growth: 22, category: 'Audio' },
    { name: 'iPad Pro', sales: 98, revenue: '147K€', growth: -3, category: 'Électronique' },
    { name: 'Casque Bluetooth', sales: 412, revenue: '37K€', growth: 45, category: 'Audio' },
  ];

  const recentActivities = [
    { user: 'Jean Dupont', action: 'A acheté iPhone 15 Pro', time: 'Il y a 5 min', amount: '€1,299' },
    { user: 'Marie Martin', action: 'A ajouté au panier', time: 'Il y a 23 min', amount: '€249' },
    { user: 'Pierre Durand', action: 'A laissé un avis 5⭐', time: 'Il y a 1h', amount: 'MacBook Air' },
    { user: 'Sophie Bernard', action: 'S\'est inscrit', time: 'Il y a 2h', amount: 'Nouveau client' },
  ];

  return (
    <div className="analytics-page">
      {/* En-tête */}
      <div className="analytics-header">
        <div>
          <h1>Analytiques</h1>
          <p>Visualisez les tendances et performances commerciales</p>
        </div>
        <div className="analytics-actions">
          <div className="period-selector">
            <button 
              className={`period-btn ${period === 'week' ? 'active' : ''}`}
              onClick={() => setPeriod('week')}
            >
              Semaine
            </button>
            <button 
              className={`period-btn ${period === 'month' ? 'active' : ''}`}
              onClick={() => setPeriod('month')}
            >
              Mois
            </button>
            <button 
              className={`period-btn ${period === 'year' ? 'active' : ''}`}
              onClick={() => setPeriod('year')}
            >
              Année
            </button>
          </div>
          <button className="btn-export">
            <Download size={16} />
            Exporter
          </button>
        </div>
      </div>

      {/* Statistiques */}
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card-analytics">
            <div className="stat-card-header">
              <div className={`stat-icon-analytics ${stat.color}`}>
                {stat.icon}
              </div>
              <span className={`stat-trend ${stat.trend >= 0 ? 'up' : 'down'}`}>
                {stat.trend >= 0 ? '+' : ''}{stat.trend}%
              </span>
            </div>
            <p className="stat-value-analytics">{stat.value}</p>
            <p className="stat-label-analytics">{stat.title}</p>
            <p className="stat-subtitle-analytics">{stat.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Graphiques */}
      <section className="ai-admin-panel">
        <div className="ai-admin-panel-header">
          <div>
            <span className="panel-kicker"><BrainCircuit size={16} /> Supervision IA</span>
            <h2>Observabilité IA admin</h2>
          </div>
          <div className="ai-policy-pill"><Shield size={16} /> Lecture seule — aucune action automatique de prix / promotion</div>
        </div>

        <div className="ai-summary-grid">
          <div className="ai-summary-card">
            <span className="ai-summary-label"><TrendingUp size={16} /> Performance recommandation</span>
            <strong>{aiPerformance ? `${Number(aiPerformance.recommendationScore ?? 0).toFixed(1)}%` : '--'}</strong>
            <small>Score IA</small>
          </div>
          <div className="ai-summary-card">
            <span className="ai-summary-label"><Search size={16} /> Recherche sémantique</span>
            <strong>{semanticStats ? `${Number(semanticStats.semanticPrecision ?? 0).toFixed(1)}%` : '--'}</strong>
            <small>{semanticStats?.totalQueries ?? 0} requêtes</small>
          </div>
          <div className="ai-summary-card">
            <span className="ai-summary-label"><Package size={16} /> Produits populaires</span>
            <strong>{popularProducts.length}</strong>
            <small>Top produits observés</small>
          </div>
        </div>

        <div className="ai-detail-grid">
          <div className="ai-detail-card">
            <h3>Produits populaires</h3>
            <ul className="ai-list">
              {popularProducts.length === 0 ? <li>Aucune donnée</li> : popularProducts.map((item, index) => (
                <li key={index}><span>{item.name || `Produit ${item.productId ?? index + 1}`}</span><em>{item.score ?? '--'}%</em></li>
              ))}
            </ul>
          </div>
          <div className="ai-detail-card">
            <h3>Tendances de produits</h3>
            <ul className="ai-list">
              {productTrends.length === 0 ? <li>Aucune tendance</li> : productTrends.map((item, index) => (
                <li key={index}><span>{item.label}</span><em>{item.trend}</em></li>
              ))}
            </ul>
          </div>
          <div className="ai-detail-card">
            <h3>Opportunités commerciales IA</h3>
            <ul className="ai-list">
              {opportunities.length === 0 ? <li>Aucune opportunité</li> : opportunities.map((item, index) => (
                <li key={index}><span>{item.title}</span><em>{item.score ?? '--'}%</em></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="ai-admin-panel embeddings-admin-panel" aria-labelledby="embedding-panel-title">
        <div className="ai-admin-panel-header embeddings-panel-header">
          <div>
            <span className="panel-kicker"><Database size={16} /> Stockage vectoriel Redis</span>
            <h2 id="embedding-panel-title">Embeddings produits</h2>
          </div>
          <div className="embedding-actions">
            <button
              className="btn-export"
              type="button"
              onClick={() => setEmbeddingRefreshKey((key) => key + 1)}
              disabled={embeddingLoading}
              title="Actualiser la liste"
            >
              <RefreshCw size={16} /> Actualiser
            </button>
          </div>
        </div>

        <div className="embedding-summary-grid">
          <div className="ai-summary-card">
            <span className="ai-summary-label"><Database size={16} /> Embeddings stockés</span>
            <strong>{embeddingLoading ? '...' : (embeddingOverview?.total_embeddings ?? '--')}</strong>
            <small>Clés Redis product_embedding</small>
          </div>
          <div className="ai-summary-card">
            <span className="ai-summary-label"><BrainCircuit size={16} /> Dimensions du vecteur</span>
            <strong>{embeddingOverview?.vector_dimension ?? '--'}</strong>
            <small>Aperçu limité aux 8 premières valeurs</small>
          </div>
        </div>

        {embeddingError && <p className="embedding-feedback error" role="alert">{embeddingError}</p>}

        <div className="embedding-table-wrap">
          <table className="embedding-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Marque</th>
                <th>Catégorie</th>
                <th>Dimension</th>
                <th>Aperçu du vecteur</th>
              </tr>
            </thead>
            <tbody>
              {embeddingLoading ? (
                <tr><td colSpan="5" className="embedding-empty">Chargement des embeddings...</td></tr>
              ) : (embeddingOverview?.items ?? []).length === 0 ? (
                <tr><td colSpan="5" className="embedding-empty">Aucun embedding stocké. Génère-les via l’API IA, puis actualise cette liste.</td></tr>
              ) : (embeddingOverview.items).map((item) => (
                <tr key={item.product_id}>
                  <td><strong>{item.name || `Produit ${item.product_id}`}</strong><small>#{item.product_id}</small></td>
                  <td>{item.brand || '—'}</td>
                  <td>{item.category || '—'}</td>
                  <td>{item.dimension}</td>
                  <td><code className="embedding-preview">[{(item.preview ?? []).map((value) => Number(value).toFixed(3)).join(', ')}]</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="embedding-footnote">Affichage des 50 premiers produits indexés. Les vecteurs complets restent stockés dans Redis.</p>
      </section>

      <div className="charts-grid">
        {/* Graphique d'évolution des ventes et recommandations */}
        <div className="chart-card chart-card-full">
          <div className="chart-card-header">
            <h3><LineChart size={20} /> Évolution des ventes et recommandations</h3>
            <span className="chart-period-badge">7 derniers jours</span>
          </div>
          <div className="chart-container">
            <div className="multi-metric-chart">
              <div className="chart-legend-top">
                <span className="legend-item"><span className="legend-dot" style={{ background: '#3b82f6' }} /> Ventes</span>
                <span className="legend-item"><span className="legend-dot" style={{ background: '#10b981' }} /> Visites</span>
                <span className="legend-item"><span className="legend-dot" style={{ background: '#f59e0b' }} /> Recommandations</span>
                <span className="legend-item"><span className="legend-dot" style={{ background: '#8b5cf6' }} /> Clics</span>
              </div>
              <div className="chart-bars">
                {chartData.length > 0 ? chartData.map((item, i) => (
                  <div key={i} className="chart-bar-group">
                    <div className="chart-bar-wrapper">
                      <div 
                        className="chart-bar chart-bar-sales"
                        style={{ height: `${(item.ventes / maxVentes) * 100}%` }}
                      >
                        <span className="chart-bar-value">{item.ventes}</span>
                      </div>
                      <div 
                        className="chart-bar chart-bar-visits"
                        style={{ height: `${(item.visites / maxVisites) * 100}%` }}
                      />
                      <div 
                        className="chart-bar chart-bar-recommendations"
                        style={{ height: `${(item.recommandations / maxRecommandations) * 100}%` }}
                      />
                      <div 
                        className="chart-bar chart-bar-clicks"
                        style={{ height: `${(item.clics / maxClics) * 100}%` }}
                      />
                    </div>
                    <span className="chart-label">{item.day}</span>
                  </div>
                )) : (
                  <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucune donnée disponible</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Performance des algorithmes de recommandation */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h3><Target size={20} /> Performance des algorithmes</h3>
            <span className="chart-period-badge">Métriques IA</span>
          </div>
          <div className="chart-container">
            <div className="algorithm-performance-chart">
              {algorithmPerformance.length > 0 ? algorithmPerformance.map((algo, i) => (
                <div key={i} className="algorithm-row">
                  <div className="algorithm-name">{algo.algorithm}</div>
                  <div className="algorithm-metrics">
                    <div className="metric-bar-group">
                      <div className="metric-label">Precision</div>
                      <div className="metric-bar-wrapper">
                        <div 
                          className="metric-bar precision-bar"
                          style={{ width: `${algo.precision}%` }}
                        >
                          <span className="metric-value">{algo.precision}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="metric-bar-group">
                      <div className="metric-label">Recall</div>
                      <div className="metric-bar-wrapper">
                        <div 
                          className="metric-bar recall-bar"
                          style={{ width: `${algo.recall}%` }}
                        >
                          <span className="metric-value">{algo.recall}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="metric-bar-group">
                      <div className="metric-label">F1 Score</div>
                      <div className="metric-bar-wrapper">
                        <div 
                          className="metric-bar f1-bar"
                          style={{ width: `${algo.f1}%` }}
                        >
                          <span className="metric-value">{algo.f1}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )) : (
                <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucune donnée disponible</p>
              )}
            </div>
          </div>
        </div>

        {/* Engagement utilisateur */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h3><MousePointer2 size={20} /> Engagement utilisateur</h3>
            <span className="chart-period-badge">Funnel conversion</span>
          </div>
          <div className="chart-container">
            <div className="engagement-chart">
              {userEngagementData.length > 0 ? userEngagementData.map((item, i) => (
                <div key={i} className="engagement-row">
                  <div className="engagement-label">{item.category}</div>
                  <div className="engagement-bar-wrapper">
                    <div 
                      className="engagement-bar"
                      style={{ 
                        width: `${(item.value / maxEngagement) * 100}%`,
                        background: item.color 
                      }}
                    >
                      <span className="engagement-value">{item.value.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="engagement-percentage">
                    {userEngagementData.length > 0 ? ((item.value / userEngagementData[0].value) * 100).toFixed(1) : 0}%
                  </div>
                </div>
              )) : (
                <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucune donnée disponible</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Graphique temporel */}
      <div className="charts-grid">
        <div className="chart-card chart-card-full">
          <div className="chart-card-header">
            <h3><TrendingUp size={20} /> Tendances mensuelles</h3>
            <span className="chart-period-badge">12 derniers mois</span>
          </div>
          <div className="chart-container">
            <div className="time-series-chart">
              <div className="chart-legend-top">
                <span className="legend-item"><span className="legend-dot" style={{ background: '#3b82f6' }} /> Revenus (€)</span>
                <span className="legend-item"><span className="legend-dot" style={{ background: '#10b981' }} /> Commandes</span>
                <span className="legend-item"><span className="legend-dot" style={{ background: '#f59e0b' }} /> Recommandations</span>
              </div>
              <div className="time-series-bars">
                {timeSeriesData.length > 0 ? timeSeriesData.map((item, i) => {
                  const maxRevenue = Math.max(...timeSeriesData.map(d => d.revenue));
                  const maxOrders = Math.max(...timeSeriesData.map(d => d.orders));
                  const maxRecs = Math.max(...timeSeriesData.map(d => d.recommendations));
                  
                  return (
                    <div key={i} className="time-series-bar-group">
                      <div className="time-series-bar-wrapper">
                        <div 
                          className="time-series-bar revenue-bar"
                          style={{ height: `${(item.revenue / maxRevenue) * 100}%` }}
                        >
                          <span className="time-series-value">{(item.revenue / 1000).toFixed(1)}K</span>
                        </div>
                        <div 
                          className="time-series-bar orders-bar"
                          style={{ height: `${(item.orders / maxOrders) * 100}%` }}
                        />
                        <div 
                          className="time-series-bar recommendations-bar"
                          style={{ height: `${(item.recommendations / maxRecs) * 100}%` }}
                        />
                      </div>
                      <span className="time-series-label">{item.month}</span>
                    </div>
                  );
                }) : (
                  <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucune donnée disponible</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top produits et activités */}
      <div className="bottom-grid">
        {/* Top produits */}
        <div className="bottom-card">
          <div className="bottom-card-header">
            <h3>Top produits</h3>
            <button className="btn-link">Voir tout →</button>
          </div>
          <div className="top-products-list">
            {topProducts.map((product, i) => (
              <div key={i} className="top-product-item">
                <div className="top-product-rank">{i + 1}</div>
                <div className="top-product-info">
                  <p className="top-product-name">{product.name}</p>
                  <span className="top-product-category">{product.category}</span>
                </div>
                <div className="top-product-stats">
                  <span className="top-product-sales">{product.sales} ventes</span>
                  <span className="top-product-revenue">{product.revenue}</span>
                  <span className={`top-product-growth ${product.growth >= 0 ? 'positive' : 'negative'}`}>
                    {product.growth >= 0 ? '+' : ''}{product.growth}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activités récentes */}
        <div className="bottom-card">
          <div className="bottom-card-header">
            <h3>Activités récentes</h3>
            <button className="btn-link">Voir tout →</button>
          </div>
          <div className="recent-activities">
            {recentActivities.map((activity, i) => (
              <div key={i} className="activity-item">
                <div className="activity-avatar">
                  {activity.user.charAt(0)}
                </div>
                <div className="activity-info">
                  <p className="activity-user">{activity.user}</p>
                  <span className="activity-action">{activity.action}</span>
                </div>
                <div className="activity-meta">
                  <span className="activity-amount">{activity.amount}</span>
                  <span className="activity-time">{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}