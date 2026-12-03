import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomePage from '../public/pages/Home/HomePage';

describe('HomePage', () => {
  it('renders the public visitor landing page', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(screen.getByText(/Découvrez des produits/i)).toBeInTheDocument();
    expect(screen.getByText(/Produits recommandés/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Promotions/i).length).toBeGreaterThan(0);
  });
});
