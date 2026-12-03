// src/admin/pages/Orders/Orders.test.jsx
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Orders from './Orders';
import adminService from '../../../services/adminService';

// Mock adminService
vi.mock('../../../services/adminService');

describe('Orders', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render orders page with loading state', () => {
    adminService.getOrders.mockResolvedValue({ items: [], total: 0 });
    
    render(<Orders />);
    
    expect(screen.getByText(/chargement/i)).toBeInTheDocument();
  });

  it('should render orders page with orders after loading', async () => {
    const mockOrders = [
      { id: 1, customerName: 'John Doe', total: 99.99, status: 'pending' },
      { id: 2, customerName: 'Jane Smith', total: 149.99, status: 'completed' }
    ];
    
    adminService.getOrders.mockResolvedValue({ items: mockOrders, total: 2 });
    
    render(<Orders />);
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    });
  });

  it('should handle status filter', async () => {
    adminService.getOrders.mockResolvedValue({ items: [], total: 0 });
    
    render(<Orders />);
    
    await waitFor(() => {
      const statusFilter = screen.getByText(/statut/i);
      expect(statusFilter).toBeInTheDocument();
    });
  });

  it('should handle error when loading orders', async () => {
    adminService.getOrders.mockRejectedValue(new Error('Failed to load'));
    
    render(<Orders />);
    
    await waitFor(() => {
      expect(screen.getByText(/erreur/i)).toBeInTheDocument();
    });
  });

  it('opens the order details drawer when the view action is clicked', async () => {
    adminService.getOrders.mockResolvedValue({
      items: [{
        id: 101,
        userName: 'John Doe',
        userEmail: 'john@example.com',
        phone: '+216 12 345 678',
        total: 149.99,
        status: 'pending',
        paymentMethod: 'Carte bancaire',
        paymentStatus: 'PAID',
        createdAt: '2024-01-28T12:00:00',
        trackingNumber: 'TRK-123',
        shippingAddress: {
          street: '1 rue de France',
          city: 'Tunis',
          postalCode: '1000',
          country: 'Tunisie',
        },
        items: [{ quantity: 2 }],
      }],
      total: 1,
    });

    render(<Orders />);

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByLabelText('Voir'));

    expect(await screen.findByText('Informations de la commande')).toBeInTheDocument();
    expect(screen.getByText('Informations client')).toBeInTheDocument();
    expect(screen.getByText('Adresse de livraison')).toBeInTheDocument();
  });

  it('should render with correct CSS classes', async () => {
    adminService.getOrders.mockResolvedValue({ items: [], total: 0 });
    
    const { container } = render(<Orders />);
    
    await waitFor(() => {
      const page = container.querySelector('.orders-page');
      expect(page).toBeInTheDocument();
    });
  });
});
