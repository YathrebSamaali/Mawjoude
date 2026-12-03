import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Inventory from './Inventory';
import useInventory from '../../hooks/inventory/useInventory';

vi.mock('../../hooks/inventory/useInventory');

const mockInventory = [
  {
    id: 'P-1001',
    product: 'iPhone 15',
    category: 'Électronique',
    quantity: 18,
    minStock: 5,
    maxStock: 48,
    status: 'Suffisant',
    location: 'Entrepôt principal',
    lastUpdated: '04/08/2026',
    value: '1 080,00 DT',
    raw: {
      id: 'P-1001',
      name: 'iPhone 15',
      category: 'Électronique',
      stock: 18,
      updatedAt: '2026-08-04T10:00:00',
      price: 60,
      brand: 'Apple',
      sku: 'SKU-IP15',
      description: 'Smartphone haut de gamme',
      isAvailable: true,
    },
  },
];

describe('Inventory', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useInventory.mockReturnValue({
      filterStatus: 'all',
      setFilterStatus: vi.fn(),
      filterCategory: 'all',
      setFilterCategory: vi.fn(),
      searchTerm: '',
      setSearchTerm: vi.fn(),
      viewMode: 'list',
      setViewMode: vi.fn(),
      inventory: mockInventory,
      loading: false,
      filteredItems: mockInventory,
      categories: ['Toutes', 'Électronique'],
      pagination: { currentPage: 1, totalPages: 1 },
      currentPage: 1,
      setCurrentPage: vi.fn(),
      pageSize: 10,
      setPageSize: vi.fn(),
      loadInventory: vi.fn(),
    });
  });

  it('opens a stock details drawer when the view action is clicked', async () => {
    render(<Inventory />);

    await waitFor(() => {
      expect(screen.getByText('iPhone 15')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByLabelText('Voir'));

    expect(await screen.findByText('Détails du stock')).toBeInTheDocument();
    expect(screen.getByText('Informations produit')).toBeInTheDocument();
    expect(screen.getByText('Stock actuel')).toBeInTheDocument();
    expect(screen.getByText('Historique du stock')).toBeInTheDocument();
  });
});
