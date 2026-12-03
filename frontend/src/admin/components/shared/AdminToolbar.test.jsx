// src/admin/components/shared/AdminToolbar.test.jsx
import { render, screen } from '@testing-library/react';
import AdminToolbar from './AdminToolbar';

describe('AdminToolbar', () => {
  it('should render toolbar with search input', () => {
    render(
      <AdminToolbar 
        searchTerm=""
        onSearchChange={vi.fn()}
      />
    );
    
    const searchInput = screen.getByPlaceholderText(/rechercher/i);
    expect(searchInput).toBeInTheDocument();
  });

  it('should render toolbar with actions', () => {
    const mockActions = [
      { label: 'Export', onClick: vi.fn() },
      { label: 'Refresh', onClick: vi.fn() }
    ];
    
    render(
      <AdminToolbar 
        searchTerm=""
        onSearchChange={vi.fn()}
        actions={mockActions}
      />
    );
    
    expect(screen.getByText('Export')).toBeInTheDocument();
    expect(screen.getByText('Refresh')).toBeInTheDocument();
  });

  it('should call onSearchChange when typing in search input', () => {
    const mockSearchChange = vi.fn();
    
    render(
      <AdminToolbar 
        searchTerm=""
        onSearchChange={mockSearchChange}
      />
    );
    
    const searchInput = screen.getByPlaceholderText(/rechercher/i);
    searchInput.value = 'test';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    
    expect(mockSearchChange).toHaveBeenCalledWith('test');
  });

  it('should display current search term', () => {
    render(
      <AdminToolbar 
        searchTerm="existing search"
        onSearchChange={vi.fn()}
      />
    );
    
    const searchInput = screen.getByPlaceholderText(/rechercher/i);
    expect(searchInput.value).toBe('existing search');
  });

  it('should render with correct CSS classes', () => {
    const { container } = render(
      <AdminToolbar 
        searchTerm=""
        onSearchChange={vi.fn()}
      />
    );
    
    const toolbar = container.querySelector('.admin-toolbar');
    expect(toolbar).toBeInTheDocument();
  });
});
