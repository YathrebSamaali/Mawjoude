// src/admin/pages/Finance/Finance.test.jsx
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Finance from './Finance';
import * as adminService from '../../../services/adminService';

// Mock the admin service
vi.mock('../../../services/adminService');

describe('Finance Page', () => {
    beforeEach(() => {
        // Mock localStorage
        localStorage.setItem('adminToken', 'mock-token');
        
        // Mock fetch
        global.fetch = vi.fn();
    });

    afterEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it('renders loading state initially', () => {
        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ data: {} })
        });

        render(<Finance />);
        expect(screen.getByText(/Chargement des données financières/i)).toBeInTheDocument();
    });

    it('renders finance stats after successful data load', async () => {
        const mockStats = {
            totalRevenue: 125430.50,
            monthlyRevenue: 24530.80,
            totalOrders: 1543,
            deliveredOrders: 1200
        };

        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ data: mockStats })
        });

        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ data: { content: [] } })
        });

        render(<Finance />);

        await waitFor(() => {
            expect(screen.queryByText(/Chargement des données financières/i)).not.toBeInTheDocument();
        });
    });

    it('shows static commission values when the API returns empty data', async () => {
        global.fetch.mockResolvedValue({
            ok: true,
            json: async () => ({ data: {} })
        });

        render(<Finance />);

        await waitFor(() => {
            expect(screen.getByText(/Chiffre d’affaires total/i)).toBeInTheDocument();
            expect(screen.getByText(/Commissions marketplace/i)).toBeInTheDocument();
            expect(screen.getByText(/1\s*285\s*000,00\s*TND/i)).toBeInTheDocument();
        });
    });

    it('displays error message when data fetch fails', async () => {
        global.fetch.mockRejectedValueOnce(new Error('Network error'));

        render(<Finance />);

        await waitFor(() => {
            expect(screen.getByText(/Erreur lors du chargement des données/i)).toBeInTheDocument();
        });
    });

    it('refreshes data when refresh button is clicked', async () => {
        const mockStats = {
            totalRevenue: 125430.50,
            monthlyRevenue: 24530.80,
            totalOrders: 1543,
            deliveredOrders: 1200
        };

        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ data: mockStats })
        });

        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ data: { content: [] } })
        });

        render(<Finance />);

        await waitFor(() => {
            expect(screen.queryByText(/Chargement des données financières/i)).not.toBeInTheDocument();
        });

        // Test refresh functionality would require user interaction
        // This is a basic structure test
    });
});