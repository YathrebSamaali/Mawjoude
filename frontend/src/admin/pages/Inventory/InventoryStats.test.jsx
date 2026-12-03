// @vitest-environment jsdom
// @vitest-environment jsdom
import React from 'react';
import { render, screen } from '@testing-library/react';
import InventoryStats from './InventoryStats';

describe('InventoryStats', () => {
  it('shows a fallback message when no stats are provided', () => {
    render(<InventoryStats />);

    expect(screen.getByText(/aucune statistique disponible/i)).toBeTruthy();
  });
});
