import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../../../shared/contexts/AuthContext', () => ({
  __esModule: true,
  useAuth: () => ({ user: { id: 42 }, refreshCartCount: vi.fn() }),
}));

vi.mock('../../../services/userService', () => ({
  __esModule: true,
  default: {
    getCart: vi.fn().mockResolvedValue({
      userId: 42,
      items: [
        {
          id: 7,
          productId: 101,
          productName: 'Produit test',
          unitPrice: 19.9,
          quantity: 2,
          totalPrice: 39.8,
        },
      ],
      total: 39.8,
      itemCount: 2,
    }),
    updateCartItem: vi.fn(),
    removeCartItem: vi.fn(),
    clearCart: vi.fn(),
  },
}));

import Cart from './Cart';

describe('Cart page', () => {

  it('renders cart items and totals from the backend cart payload', async () => {
    render(<Cart />);

    expect(await screen.findByText('Produit test')).toBeInTheDocument();
    expect(screen.getByText('39,90 DT')).toBeInTheDocument();
    expect(screen.getByText('39,80 DT')).toBeInTheDocument();
    expect(screen.getByText('2 articles')).toBeInTheDocument();
  });
});
