// src/admin/pages/Dashboard/Dashboard.test.jsx
import { render, screen, waitFor } from '@testing-library/react';
import Dashboard from './Dashboard';
import adminService from '../../../services/adminService';

// Mock adminService
vi.mock('../../../services/adminService');

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render dashboard with loading state', () => {
    adminService.getDashboardStats.mockResolvedValue([]);
    
    render(<Dashboard />);
    
    expect(screen.getByText(/chargement/i)).toBeInTheDocument();
  });

  it('should render dashboard with stats after loading', async () => {
    const mockStats = [
      { title: 'Total Users', value: 1000, icon: 'Users', color: 'blue' },
      { title: 'Total Orders', value: 500, icon: 'ShoppingBag', color: 'green' },
      { title: 'Revenue', value: 10000, icon: 'DollarSign', color: 'orange' }
    ];
    
    adminService.getDashboardStats.mockResolvedValue(mockStats);
    
    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Total Users')).toBeInTheDocument();
      expect(screen.getByText('Total Orders')).toBeInTheDocument();
      expect(screen.getByText('Revenue')).toBeInTheDocument();
    });
  });

  it('should handle error when loading stats', async () => {
    adminService.getDashboardStats.mockRejectedValue(new Error('Failed to load'));
    
    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText(/erreur/i)).toBeInTheDocument();
    });
  });

  it('should render dashboard with correct CSS classes', async () => {
    adminService.getDashboardStats.mockResolvedValue([]);
    
    const { container } = render(<Dashboard />);
    
    await waitFor(() => {
      const dashboard = container.querySelector('.admin-page');
      expect(dashboard).toBeInTheDocument();
    });
  });
});
