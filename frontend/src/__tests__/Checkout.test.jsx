import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Checkout from '../public/pages/Checkout/Checkout';
import { useAuth } from '../shared/contexts/AuthContext';

const refreshCartCount = vi.fn();
const checkoutFromCart = vi.fn();
const guestCartItems = [{ id: 1, name: 'Produit test', quantity: 1, price: 20 }];

vi.mock('../shared/contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../services/userService', () => ({
  default: {
    getCart: vi.fn().mockResolvedValue({
      items: [{ productId: 1, name: 'Produit test', quantity: 1, unitPrice: 20 }],
      totalItems: 1,
      totalPrice: 20,
    }),
    checkoutFromCart,
  },
}));

vi.mock('../shared/utils/guestCart', () => ({
  getGuestCart: () => guestCartItems,
  clearGuestCart: vi.fn(),
}));

describe('Checkout validation', () => {
  beforeEach(() => {
    checkoutFromCart.mockReset();
    checkoutFromCart.mockResolvedValue({ id: 99, total: 20, createdAt: '2026-01-01T00:00:00Z' });
    refreshCartCount.mockReset();
    guestCartItems.splice(0, guestCartItems.length, { id: 1, name: 'Produit test', quantity: 1, price: 20 });
    useAuth.mockReturnValue({ user: { id: 42, email: 'client@example.com', name: 'Jean Dupont' }, refreshCartCount });
  });

  it('accepts the user email already prefilled from authentication and submits the order', async () => {
    render(
      <MemoryRouter>
        <Checkout />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Prénom/i), { target: { value: 'Jean' } });
    fireEvent.change(screen.getByLabelText(/Nom/i), { target: { value: 'Dupont' } });
    fireEvent.change(screen.getByLabelText(/Adresse/i), { target: { value: '12 rue de Paris' } });
    fireEvent.change(screen.getByLabelText(/Ville/i), { target: { value: 'Paris' } });
    fireEvent.change(screen.getByLabelText(/Code postal/i), { target: { value: '75001' } });
    fireEvent.change(screen.getByLabelText(/Téléphone/i), { target: { value: '0612345678' } });
    fireEvent.click(screen.getByLabelText(/Je confirme la commande/i));
    fireEvent.click(screen.getByRole('button', { name: /Confirmer et payer/i }));

    await waitFor(() => expect(checkoutFromCart).toHaveBeenCalledTimes(1));
  });

  it('allows a guest to submit a checkout order from the local cart', async () => {
    useAuth.mockReturnValue({ user: null, refreshCartCount });

    render(
      <MemoryRouter>
        <Checkout />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Prénom/i), { target: { value: 'Guest' } });
    fireEvent.change(screen.getByLabelText(/Nom/i), { target: { value: 'User' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'guest@example.com' } });
    fireEvent.change(screen.getByLabelText(/Adresse/i), { target: { value: '5 rue du Test' } });
    fireEvent.change(screen.getByLabelText(/Ville/i), { target: { value: 'Lyon' } });
    fireEvent.change(screen.getByLabelText(/Code postal/i), { target: { value: '69000' } });
    fireEvent.change(screen.getByLabelText(/Téléphone/i), { target: { value: '0606060606' } });
    fireEvent.click(screen.getByLabelText(/Je confirme la commande/i));
    fireEvent.click(screen.getByRole('button', { name: /Confirmer et payer/i }));

    await waitFor(() => expect(checkoutFromCart).toHaveBeenCalledTimes(1));
  });
});
