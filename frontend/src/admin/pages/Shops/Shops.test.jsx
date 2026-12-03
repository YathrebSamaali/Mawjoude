// src/admin/pages/Shops/Shops.test.jsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Shops from './Shops';
import { adminService } from '../../../services/adminService';

// Mock the adminService
vi.mock('../../../services/adminService');

describe('Shops Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state initially', () => {
    adminService.getVendors.mockImplementation(() => new Promise(() => {}));
    render(<Shops />);
    expect(screen.getByText(/Chargement des boutiques/i)).toBeInTheDocument();
  });

  it('renders shops after loading', async () => {
    const mockShops = {
      items: [
        {
          id: 1,
          businessName: 'TechStore Pro',
          contactName: 'Jean Dupont',
          email: 'jean@techstore.com',
          storeCity: 'Paris',
          status: 'APPROVED',
          totalSales: 150,
          totalRevenue: 15000.00,
          logoUrl: null
        }
      ],
      total: 1,
      totalPages: 1
    };

    adminService.getVendors.mockResolvedValue(mockShops);
    render(<Shops />);

    await waitFor(() => {
      expect(screen.getByText('TechStore Pro')).toBeInTheDocument();
      expect(screen.getByText('Jean Dupont')).toBeInTheDocument();
      expect(screen.getByText('jean@techstore.com')).toBeInTheDocument();
    });
  });

  it('filters shops by search query', async () => {
    const mockShops = {
      items: [
        {
          id: 1,
          businessName: 'TechStore Pro',
          contactName: 'Jean Dupont',
          email: 'jean@techstore.com',
          storeCity: 'Paris',
          status: 'APPROVED',
          totalSales: 150,
          totalRevenue: 15000.00
        },
        {
          id: 2,
          businessName: 'Fashion Hub',
          contactName: 'Marie Martin',
          email: 'marie@fashionhub.com',
          storeCity: 'Lyon',
          status: 'APPROVED',
          totalSales: 89,
          totalRevenue: 8900.00
        }
      ],
      total: 2,
      totalPages: 1
    };

    adminService.getVendors.mockResolvedValue(mockShops);
    render(<Shops />);

    await waitFor(() => {
      expect(screen.getByText('TechStore Pro')).toBeInTheDocument();
      expect(screen.getByText('Fashion Hub')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/Rechercher une boutique/i);
    fireEvent.change(searchInput, { target: { value: 'Tech' } });

    await waitFor(() => {
      expect(screen.getByText('TechStore Pro')).toBeInTheDocument();
      expect(screen.queryByText('Fashion Hub')).not.toBeInTheDocument();
    });
  });

  it('calls deleteVendor when delete button is clicked', async () => {
    const mockShops = {
      items: [
        {
          id: 1,
          businessName: 'TechStore Pro',
          contactName: 'Jean Dupont',
          email: 'jean@techstore.com',
          storeCity: 'Paris',
          status: 'APPROVED',
          totalSales: 150,
          totalRevenue: 15000.00
        }
      ],
      total: 1,
      totalPages: 1
    };

    adminService.getVendors.mockResolvedValue(mockShops);
    adminService.deleteVendor.mockResolvedValue({});
    
    // Mock window.confirm
    global.confirm = vi.fn(() => true);

    render(<Shops />);

    await waitFor(() => {
      expect(screen.getByText('TechStore Pro')).toBeInTheDocument();
    });

    const deleteButton = screen.getByText('Supprimer');
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(adminService.deleteVendor).toHaveBeenCalledWith(1);
    });
  });

  it('calls approveVendor when approve button is clicked for pending shop', async () => {
    const mockShops = {
      items: [
        {
          id: 1,
          businessName: 'TechStore Pro',
          contactName: 'Jean Dupont',
          email: 'jean@techstore.com',
          storeCity: 'Paris',
          status: 'PENDING',
          totalSales: 0,
          totalRevenue: 0
        }
      ],
      total: 1,
      totalPages: 1
    };

    adminService.getPendingVendors.mockResolvedValue(mockShops);
    adminService.approveVendor.mockResolvedValue(mockShops.items[0]);

    render(<Shops />);

    await waitFor(() => {
      expect(screen.getByText('TechStore Pro')).toBeInTheDocument();
    });

    const approveButton = screen.getByText('Approuver');
    fireEvent.click(approveButton);

    await waitFor(() => {
      expect(adminService.approveVendor).toHaveBeenCalledWith(1);
    });
  });
});
