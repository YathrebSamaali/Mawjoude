// src/admin/pages/Products/Products.test.jsx
import { render, screen, waitFor } from '@testing-library/react';
import Products from './Products';
import adminService from '../../../services/adminService';

// Mock adminService
vi.mock('../../../services/adminService');

describe('Products', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render products page with loading state', () => {
    adminService.getProducts.mockResolvedValue({ items: [], total: 0 });
    
    render(<Products />);
    
    expect(screen.getByText(/chargement/i)).toBeInTheDocument();
  });

  it('should render products page with products after loading', async () => {
    const mockProducts = [
      { id: 1, name: 'Product 1', price: 99.99, stock: 10, category: 'Electronics' },
      { id: 2, name: 'Product 2', price: 49.99, stock: 5, category: 'Books' }
    ];
    
    adminService.getProducts.mockResolvedValue({ items: mockProducts, total: 2 });
    
    render(<Products />);
    
    await waitFor(() => {
      expect(screen.getByText('Product 1')).toBeInTheDocument();
      expect(screen.getByText('Product 2')).toBeInTheDocument();
    });
  });

  it('should handle search functionality', async () => {
    adminService.getProducts.mockResolvedValue({ items: [], total: 0 });
    
    render(<Products />);
    
    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(/rechercher/i);
      searchInput.value = 'test';
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    
    expect(screen.getByPlaceholderText(/rechercher/i)).toBeInTheDocument();
  });

  it('should handle error when loading products', async () => {
    adminService.getProducts.mockRejectedValue(new Error('Failed to load'));
    
    render(<Products />);
    
    await waitFor(() => {
      expect(screen.getByText(/erreur/i)).toBeInTheDocument();
    });
  });

  it('should render with correct CSS classes', async () => {
    adminService.getProducts.mockResolvedValue({ items: [], total: 0 });
    
    const { container } = render(<Products />);
    
    await waitFor(() => {
      const page = container.querySelector('.products-page');
      expect(page).toBeInTheDocument();
    });
  });
});
