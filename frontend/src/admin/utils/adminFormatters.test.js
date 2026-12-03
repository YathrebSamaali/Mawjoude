import { formatCurrency, getInventoryStatus } from './adminFormatters';

describe('admin formatters', () => {
  it('formats currency values for the admin dashboard', () => {
    expect(formatCurrency(12345.5)).toContain('TND');
    expect(formatCurrency(0)).toContain('TND');
  });

  it('classifies stock levels for inventory cards', () => {
    expect(getInventoryStatus(0)).toBe('Rupture');
    expect(getInventoryStatus(4)).toBe('Critique');
    expect(getInventoryStatus(12)).toBe('Suffisant');
  });
});
