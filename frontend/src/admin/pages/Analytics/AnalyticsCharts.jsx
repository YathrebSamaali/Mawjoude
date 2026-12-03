// src/admin/pages/Analytics/AnalyticsCharts.jsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, TrendingDown, Download, Calendar,
  ChevronDown, ChevronLeft, ChevronRight,
  BarChart3, PieChart, LineChart, Activity
} from 'lucide-react';

export default function AnalyticsCharts() {
  const [period, setPeriod] = useState('week');
  const [chartType, setChartType] = useState('bar');
  const [hoveredBar, setHoveredBar] = useState(null);
  const [activeDataset, setActiveDataset] = useState('sales');
  const chartRef = useRef(null);

  // Données des graphiques
  const chartData = {
    week: {
      labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
      datasets: {
        sales: { label: 'Ventes', data: [120, 190, 150, 250, 220, 300, 280], color: 'var(--color-primary)' },
        visits: { label: 'Visites', data: [300, 400, 350, 500, 450, 600, 550], color: 'var(--color-secondary)' },
        orders: { label: 'Commandes', data: [15, 22, 18, 30, 28, 35, 32], color: 'var(--color-success)' }
      }
    },
    month: {
      labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
      datasets: {
        sales: { label: 'Ventes', data: [850, 920, 780, 1100], color: 'var(--color-primary)' },
        visits: { label: 'Visites', data: [2100, 2400, 1900, 2800], color: 'var(--color-secondary)' },
        orders: { label: 'Commandes', data: [98, 112, 85, 130], color: 'var(--color-success)' }
      }
    },
    year: {
      labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
      datasets: {
        sales: { label: 'Ventes', data: [3200, 2800, 3500, 4100, 3800, 4500, 5200, 4800, 5600, 6100, 5800, 6500], color: 'var(--color-primary)' },
        visits: { label: 'Visites', data: [8200, 7800, 8500, 9100, 8800, 9500, 10200, 9800, 10600, 11100, 10800, 11500], color: 'var(--color-secondary)' },
        orders: { label: 'Commandes', data: [380, 340, 420, 480, 450, 520, 580, 540, 620, 680, 640, 720], color: 'var(--color-success)' }
      }
    }
  };

  const currentData = chartData[period];
  const currentDataset = currentData.datasets[activeDataset];
  const maxValue = Math.max(...currentDataset.data) * 1.2;
  const minValue = Math.min(...currentDataset.data);

  // Statistiques calculées
  const total = currentDataset.data.reduce((a, b) => a + b, 0);
  const avg = Math.round(total / currentDataset.data.length);
  const max = Math.max(...currentDataset.data);
  const min = Math.min(...currentDataset.data);
  const trend = ((currentDataset.data[currentDataset.data.length - 1] - currentDataset.data[0]) / currentDataset.data[0] * 100).toFixed(1);

  // Données pour le camembert (répartition)
  const pieData = [
    { label: 'Électronique', value: 35, color: 'var(--color-primary)' },
    { label: 'Mode', value: 25, color: 'var(--color-secondary)' },
    { label: 'Maison', value: 20, color: 'var(--color-success)' },
    { label: 'Sports', value: 12, color: 'var(--color-info)' },
    { label: 'Autres', value: 8, color: 'var(--color-danger)' }
  ];

  // Données pour les activités récentes
  const recentActivities = [
    { id: 1, action: 'Nouvelle commande #ORD-005', amount: '€129.00', time: '5 min', user: 'Jean Dupont', type: 'order' },
    { id: 2, action: 'Nouveau client inscrit', amount: '-', time: '23 min', user: 'Sophie Bernard', type: 'user' },
    { id: 3, action: 'Paiement reçu', amount: '€89.90', time: '1h', user: 'Pierre Durand', type: 'payment' },
    { id: 4, action: 'Stock mis à jour', amount: '3 produits', time: '2h', user: 'Système', type: 'inventory' },
    { id: 5, action: 'Nouvel avis 5⭐', amount: 'iPhone 15', time: '3h', user: 'Marie Martin', type: 'review' },
  ];

  // Top produits
  const topProducts = [
    { name: 'iPhone 15 Pro', sales: 234, revenue: '€299K', growth: 15 },
    { name: 'MacBook Air', sales: 156, revenue: '€234K', growth: 8 },
    { name: 'AirPods Pro', sales: 342, revenue: '€89K', growth: 22 },
    { name: 'iPad Pro', sales: 98, revenue: '€147K', growth: -3 },
    { name: 'Casque Bluetooth', sales: 412, revenue: '€37K', growth: 45 },
  ];

  // Rendu des barres du graphique
  const renderBars = () => {
    return currentData.labels.map((label, index) => {
      const value = currentDataset.data[index];
      const heightPercent = (value / maxValue) * 100;
      const isHovered = hoveredBar === index;

      return (
        <div 
          key={index} 
          className="chart-bar-group"
          onMouseEnter={() => setHoveredBar(index)}
          onMouseLeave={() => setHoveredBar(null)}
        >
          <div className="chart-bar-wrapper">
            <div 
              className={`chart-bar ${isHovered ? 'hovered' : ''}`}
              style={{ 
                height: `${Math.max(heightPercent, 5)}%`,
                background: `linear-gradient(180deg, ${currentDataset.color}, ${currentDataset.color}dd)`
              }}
            >
              <span className="chart-bar-value">{value}</span>
            </div>
          </div>
          <span className="chart-label">{label}</span>
        </div>
      );
    });
  };

  // Rendu du graphique en ligne
  const renderLine = () => {
    const points = currentDataset.data.map((value, index) => {
      const x = (index / (currentDataset.data.length - 1)) * 90 + 5;
      const y = 95 - (value / maxValue) * 85;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg viewBox="0 0 100 100" className="chart-line-svg">
        {/* Grille */}
        {[0, 25, 50, 75, 100].map((y) => (
          <line
            key={y}
            x1="5"
            y1={95 - (y / 100) * 85}
            x2="95"
            y2={95 - (y / 100) * 85}
            stroke="#e9ecef"
            strokeWidth="0.5"
            strokeDasharray="2,2"
          />
        ))}
        
        {/* Ligne de tendance */}
        <polyline
          points={points}
          fill="none"
          stroke={currentDataset.color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Zone sous la ligne */}
        <polygon
          points={`${points} 95,${95 - (currentDataset.data[currentDataset.data.length - 1] / maxValue) * 85} 5,${95 - (currentDataset.data[0] / maxValue) * 85}`}
          fill={`${currentDataset.color}22`}
        />
        
        {/* Points */}
        {currentDataset.data.map((value, index) => {
          const x = (index / (currentDataset.data.length - 1)) * 90 + 5;
          const y = 95 - (value / maxValue) * 85;
          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="2.5"
              fill="#fff"
              stroke={currentDataset.color}
              strokeWidth="2"
            />
          );
        })}
      </svg>
    );
  };

  // Rendu du camembert
  const renderPie = () => {
    let currentAngle = 0;
    const totalPie = pieData.reduce((sum, item) => sum + item.value, 0);

    return pieData.map((item, index) => {
      const percentage = (item.value / totalPie) * 100;
      const angle = (percentage / 100) * 360;
      const startAngle = currentAngle;
      currentAngle += angle;

      const x1 = 50 + 40 * Math.cos((startAngle - 90) * Math.PI / 180);
      const y1 = 50 + 40 * Math.sin((startAngle - 90) * Math.PI / 180);
      const x2 = 50 + 40 * Math.cos((startAngle + angle - 90) * Math.PI / 180);
      const y2 = 50 + 40 * Math.sin((startAngle + angle - 90) * Math.PI / 180);
      
      const largeArc = angle > 180 ? 1 : 0;

      return (
        <path
          key={index}
          d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
          fill={item.color}
          stroke="#fff"
          strokeWidth="1.5"
          className="pie-slice"
        >
          <title>{`${item.label}: ${percentage.toFixed(1)}%`}</title>
        </path>
      );
    });
  };

  // Rendu du graphique en fonction du type
  const renderChart = () => {
    switch(chartType) {
      case 'bar':
        return (
          <div className="chart-bars-container">
            {renderBars()}
          </div>
        );
      case 'line':
        return (
          <div className="chart-line-container">
            {renderLine()}
          </div>
        );
      case 'pie':
        return (
          <div className="chart-pie-container">
            <svg viewBox="0 0 100 100" className="chart-pie-svg">
              {renderPie()}
              <circle cx="50" cy="50" r="20" fill="#fff" />
              <text x="50" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--color-gray-900)">
                {total}
              </text>
              <text x="50" y="58" textAnchor="middle" fontSize="6" fill="var(--color-gray-500)">
                Total
              </text>
            </svg>
            <div className="pie-legend">
              {pieData.map((item, index) => (
                <div key={index} className="pie-legend-item">
                  <span className="dot" style={{ background: item.color }} />
                  <span>{item.label} <strong>{item.value}%</strong></span>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return renderBars();
    }
  };

  return (
    <div className="analytics-charts">
      {/* ===== HEADER ===== */}
      <div className="charts-header">
        <div className="charts-header-left">
          <h2>Analytiques détaillées</h2>
          <p className="charts-subtitle">Visualisez les performances de votre activité</p>
        </div>
        <div className="charts-header-right">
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

      {/* ===== STATS RAPIDES ===== */}
      <div className="charts-stats">
        <div className="stat-item">
          <span className="stat-label">Total</span>
          <span className="stat-value">{total}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Moyenne</span>
          <span className="stat-value">{avg}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Max</span>
          <span className="stat-value">{max}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Min</span>
          <span className="stat-value">{min}</span>
        </div>
        <div className="stat-item trend">
          <span className="stat-label">Tendance</span>
          <span className={`stat-value ${trend >= 0 ? 'positive' : 'negative'}`}>
            {trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {Math.abs(trend)}%
          </span>
        </div>
      </div>

      {/* ===== CHART CONTROLS ===== */}
      <div className="chart-controls">
        <div className="chart-type-selector">
          <button 
            className={`chart-type-btn ${chartType === 'bar' ? 'active' : ''}`}
            onClick={() => setChartType('bar')}
          >
            <BarChart3 size={16} />
            Barres
          </button>
          <button 
            className={`chart-type-btn ${chartType === 'line' ? 'active' : ''}`}
            onClick={() => setChartType('line')}
          >
            <LineChart size={16} />
            Ligne
          </button>
          <button 
            className={`chart-type-btn ${chartType === 'pie' ? 'active' : ''}`}
            onClick={() => setChartType('pie')}
          >
            <PieChart size={16} />
            Camembert
          </button>
        </div>
        <div className="dataset-selector">
          {Object.keys(currentData.datasets).map((key) => (
            <button
              key={key}
              className={`dataset-btn ${activeDataset === key ? 'active' : ''}`}
              onClick={() => setActiveDataset(key)}
            >
              <span 
                className="dataset-dot" 
                style={{ background: currentData.datasets[key].color }}
              />
              {currentData.datasets[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* ===== CHART ===== */}
      <div className="chart-container">
        <div className="chart-wrapper">
          {chartType === 'pie' ? (
            <div className="pie-chart-full">
              {renderChart()}
            </div>
          ) : (
            renderChart()
          )}
        </div>
      </div>

      {/* ===== ACTIVITÉS RÉCENTES ===== */}
      <div className="charts-bottom">
        <div className="recent-activities-card">
          <div className="card-header">
            <h3>Activités récentes</h3>
            <button className="btn-link">Voir tout →</button>
          </div>
          <div className="activities-list">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className={`activity-dot ${activity.type}`} />
                <div className="activity-content">
                  <p className="activity-action">{activity.action}</p>
                  <span className="activity-user">{activity.user}</span>
                </div>
                <div className="activity-meta">
                  {activity.amount !== '-' && (
                    <span className="activity-amount">{activity.amount}</span>
                  )}
                  <span className="activity-time">{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="top-products-card">
          <div className="card-header">
            <h3>Top produits</h3>
            <button className="btn-link">Voir tout →</button>
          </div>
          <div className="products-list">
            {topProducts.map((product, index) => (
              <div key={index} className="product-item">
                <div className="product-rank">{index + 1}</div>
                <div className="product-info">
                  <p className="product-name">{product.name}</p>
                  <span className="product-sales">{product.sales} ventes</span>
                </div>
                <div className="product-stats">
                  <span className="product-revenue">{product.revenue}</span>
                  <span className={`product-growth ${product.growth >= 0 ? 'positive' : 'negative'}`}>
                    {product.growth >= 0 ? '+' : ''}{product.growth}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== STYLES ===== */}
      <style>{`
        .analytics-charts {
          padding: 0;
        }

        /* ===== HEADER ===== */
        .charts-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .charts-header-left h2 {
          font-size: 20px;
          font-weight: 700;
          color: #1a1a2e;
          margin: 0;
        }

        .charts-subtitle {
          color: #6c757d;
          font-size: 14px;
          margin: 4px 0 0 0;
        }

        .charts-header-right {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
        }

        .period-selector {
          display: flex;
          gap: 4px;
          background: #f8f9fa;
          padding: 4px;
          border-radius: 10px;
          border: 1px solid #e9ecef;
        }

        .period-btn {
          padding: 6px 16px;
          border: none;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          color: #6c757d;
          background: transparent;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .period-btn:hover {
          color: #1a1a2e;
        }

        .period-btn.active {
          background: #fff;
          color: #1a1a2e;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
        }

        .btn-export {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 18px;
          background: #fff;
          border: 1.5px solid #e9ecef;
          border-radius: 10px;
          color: #495057;
          font-weight: 500;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-export:hover {
          border-color: #f7971e;
          color: #f7971e;
        }

        /* ===== STATS ===== */
        .charts-stats {
          display: flex;
          gap: 24px;
          padding: 16px 20px;
          background: #f8f9fa;
          border-radius: 12px;
          margin-bottom: 24px;
          flex-wrap: wrap;
          border: 1px solid #e9ecef;
        }

        .stat-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .stat-label {
          font-size: 13px;
          color: #6c757d;
        }

        .stat-value {
          font-size: 16px;
          font-weight: 700;
          color: #1a1a2e;
        }

        .stat-item.trend .stat-value {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .stat-value.positive {
          color: #22c55e;
        }

        .stat-value.negative {
          color: #ff6b6b;
        }

        /* ===== CONTROLS ===== */
        .chart-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .chart-type-selector {
          display: flex;
          gap: 4px;
          background: #f8f9fa;
          padding: 4px;
          border-radius: 10px;
          border: 1px solid #e9ecef;
        }

        .chart-type-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          border: none;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          color: #6c757d;
          background: transparent;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .chart-type-btn:hover {
          color: #1a1a2e;
        }

        .chart-type-btn.active {
          background: #fff;
          color: #1a1a2e;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
        }

        .dataset-selector {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .dataset-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          border: none;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          color: #6c757d;
          background: transparent;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .dataset-btn:hover {
          color: #1a1a2e;
        }

        .dataset-btn.active {
          color: #1a1a2e;
          background: #f1f3f5;
        }

        .dataset-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          display: inline-block;
        }

        /* ===== CHART ===== */
        .chart-container {
          background: #fff;
          border-radius: 16px;
          border: 1px solid #e9ecef;
          padding: 24px;
          margin-bottom: 24px;
          min-height: 300px;
        }

        .chart-wrapper {
          width: 100%;
          height: 280px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        /* Bar Chart */
        .chart-bars-container {
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          width: 100%;
          height: 100%;
          gap: 8px;
        }

        .chart-bar-group {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex: 1;
          height: 100%;
          justify-content: flex-end;
        }

        .chart-bar-wrapper {
          display: flex;
          align-items: flex-end;
          height: 85%;
          width: 100%;
          justify-content: center;
        }

        .chart-bar {
          width: 60%;
          max-width: 40px;
          min-height: 4px;
          border-radius: 4px 4px 0 0;
          position: relative;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .chart-bar.hovered {
          transform: scaleY(1.05);
          filter: brightness(1.1);
        }

        .chart-bar-value {
          position: absolute;
          top: -20px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 10px;
          font-weight: 600;
          color: #1a1a2e;
          white-space: nowrap;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .chart-bar.hovered .chart-bar-value,
        .chart-bar-group:hover .chart-bar-value {
          opacity: 1;
        }

        .chart-label {
          font-size: 11px;
          color: #6c757d;
          margin-top: 8px;
        }

        /* Line Chart */
        .chart-line-container {
          width: 100%;
          height: 100%;
          padding: 10px 0;
        }

        .chart-line-svg {
          width: 100%;
          height: 100%;
        }

        /* Pie Chart */
        .pie-chart-full {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 40px;
          flex-wrap: wrap;
        }

        .chart-pie-svg {
          width: 200px;
          height: 200px;
        }

        .pie-slice {
          transition: transform 0.3s ease;
          cursor: pointer;
        }

        .pie-slice:hover {
          transform: scale(1.05);
          transform-origin: center;
        }

        .pie-legend {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .pie-legend-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          color: #495057;
        }

        .pie-legend-item .dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          display: inline-block;
          flex-shrink: 0;
        }

        .pie-legend-item strong {
          color: #1a1a2e;
        }

        /* ===== BOTTOM ===== */
        .charts-bottom {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        .recent-activities-card,
        .top-products-card {
          background: #fff;
          border-radius: 16px;
          border: 1px solid #e9ecef;
          padding: 20px 24px;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .card-header h3 {
          font-size: 16px;
          font-weight: 600;
          color: #1a1a2e;
          margin: 0;
        }

        .btn-link {
          background: none;
          border: none;
          color: #f7971e;
          font-weight: 500;
          font-size: 13px;
          cursor: pointer;
        }

        .btn-link:hover {
          color: #e0891e;
        }

        /* Activities */
        .activities-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .activity-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          border-radius: 10px;
          background: #f8f9fa;
          transition: background 0.2s ease;
        }

        .activity-item:hover {
          background: #f1f3f5;
        }

        .activity-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .activity-dot.order { background: #f7971e; }
        .activity-dot.user { background: #7b61ff; }
        .activity-dot.payment { background: #22c55e; }
        .activity-dot.inventory { background: #3a7bd5; }
        .activity-dot.review { background: #f59e0b; }

        .activity-content {
          flex: 1;
          min-width: 0;
        }

        .activity-action {
          margin: 0;
          font-size: 14px;
          font-weight: 500;
          color: #1a1a2e;
        }

        .activity-user {
          font-size: 12px;
          color: #6c757d;
        }

        .activity-meta {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          flex-shrink: 0;
        }

        .activity-amount {
          font-size: 13px;
          font-weight: 600;
          color: #1a1a2e;
        }

        .activity-time {
          font-size: 11px;
          color: #adb5bd;
        }

        /* Top Products */
        .products-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .product-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 10px 14px;
          border-radius: 10px;
          background: #f8f9fa;
          transition: background 0.2s ease;
        }

        .product-item:hover {
          background: #f1f3f5;
        }

        .product-rank {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #e9ecef;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
          color: #6c757d;
          flex-shrink: 0;
        }

        .product-item:first-child .product-rank {
          background: #f7971e;
          color: #fff;
        }

        .product-item:nth-child(2) .product-rank {
          background: #e9ecef;
          color: #495057;
        }

        .product-info {
          flex: 1;
          min-width: 0;
        }

        .product-name {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          color: #1a1a2e;
        }

        .product-sales {
          font-size: 12px;
          color: #6c757d;
        }

        .product-stats {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }

        .product-revenue {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a2e;
        }

        .product-growth {
          font-size: 12px;
          font-weight: 600;
          padding: 2px 10px;
          border-radius: 20px;
        }

        .product-growth.positive {
          color: #22c55e;
          background: rgba(34, 197, 94, 0.12);
        }

        .product-growth.negative {
          color: #ff6b6b;
          background: rgba(255, 107, 107, 0.12);
        }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 992px) {
          .charts-bottom {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .charts-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .charts-header-right {
            width: 100%;
            flex-wrap: wrap;
          }

          .period-selector {
            flex: 1;
          }

          .period-btn {
            flex: 1;
            text-align: center;
          }

          .chart-controls {
            flex-direction: column;
            align-items: stretch;
          }

          .chart-type-selector {
            width: 100%;
          }

          .chart-type-btn {
            flex: 1;
            justify-content: center;
          }

          .dataset-selector {
            justify-content: center;
          }

          .chart-container {
            padding: 16px;
          }

          .chart-wrapper {
            height: 200px;
          }

          .charts-stats {
            justify-content: center;
          }

          .pie-chart-full {
            flex-direction: column;
            gap: 20px;
          }

          .chart-pie-svg {
            width: 160px;
            height: 160px;
          }

          .activity-item {
            flex-wrap: wrap;
          }

          .activity-meta {
            flex-direction: row;
            gap: 12px;
            width: 100%;
            padding-left: 20px;
          }

          .product-item {
            flex-wrap: wrap;
          }

          .product-stats {
            width: 100%;
            padding-left: 42px;
          }
        }

        @media (max-width: 480px) {
          .charts-stats {
            gap: 12px;
          }

          .stat-item {
            font-size: 12px;
          }

          .stat-value {
            font-size: 14px;
          }

          .chart-container {
            padding: 12px;
          }

          .chart-wrapper {
            height: 160px;
          }

          .chart-bar {
            max-width: 24px;
          }

          .chart-pie-svg {
            width: 140px;
            height: 140px;
          }
        }
      `}</style>
    </div>
  );
}