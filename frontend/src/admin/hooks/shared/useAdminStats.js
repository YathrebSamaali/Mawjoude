// src/admin/hooks/useAdminStats.js
import { useState, useEffect } from 'react';
import adminService from '../../../services/adminService';

export function useAdminStats(initialStats = null) {
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await adminService.getDashboardStats();
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (!initialStats) {
      loadStats();
    } else {
      setLoading(false);
    }
  }, [initialStats]);

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await adminService.getDashboardStats();
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { stats, loading, error, refresh };
}

export default useAdminStats;