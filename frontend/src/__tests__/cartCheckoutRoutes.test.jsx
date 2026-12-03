import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import PublicRoutes from '../routes/PublicRoutes';

vi.mock('../shared/hooks/useAuth', () => ({
  useAuth: () => ({
    isAdmin: () => false,
    isAuthenticated: () => false,
    loading: false,
  }),
}));

describe('public cart and checkout routes', () => {
  it('renders the public cart page at /cart', () => {
    window.history.pushState({}, '', '/cart');
    render(
      <MemoryRouter initialEntries={['/cart']}>
        <PublicRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText(/Mon Panier/i)).toBeInTheDocument();
  });
});
