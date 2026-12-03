// src/admin/components/common/AdminStats.jsx
import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function AdminStats({ stats }) {
  return (
    <div className="admin-stats-grid">
      {stats.map((stat, index) => (
        <div key={index} className="admin-stat-card">
          <div className="stat-header">
            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>
            {stat.trend !== undefined && (
              <span className={`stat-trend ${stat.trend >= 0 ? 'up' : 'down'}`}>
                {stat.trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {Math.abs(stat.trend)}%
              </span>
            )}
          </div>
          <div className="stat-body">
            <p className="stat-label">{stat.title}</p>
            <p className="stat-value">{stat.value}</p>
            {stat.subtitle && (
              <p className="stat-subtitle">{stat.subtitle}</p>
            )}
          </div>
          {stat.progress !== undefined && (
            <div className="stat-progress">
              <div className="stat-progress-bar" style={{ width: `${stat.progress}%` }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}