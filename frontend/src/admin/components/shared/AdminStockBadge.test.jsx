import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AdminStockBadge from './AdminStockBadge';

describe('AdminStockBadge', () => {
  it('renders an in-stock badge with a success style', () => {
    render(<AdminStockBadge stock={15} minStock={10} />);

    const badge = screen.getByText('En stock');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('badge-success');
  });

  it('renders a low-stock badge with a warning style', () => {
    render(<AdminStockBadge stock={4} minStock={10} />);

    const badge = screen.getByText('Stock bas');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('badge-warning');
  });

  it('renders an out-of-stock badge with a danger style', () => {
    render(<AdminStockBadge stock={0} minStock={10} />);

    const badge = screen.getByText('Rupture');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('badge-danger');
  });
});
