// src/admin/components/shared/AdminTable.test.jsx
import { render, screen } from '@testing-library/react';
import AdminTable from './AdminTable';

describe('AdminTable', () => {
  const mockColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'status', label: 'Status' }
  ];

  const mockData = [
    { id: 1, name: 'Item 1', status: 'Active' },
    { id: 2, name: 'Item 2', status: 'Inactive' },
    { id: 3, name: 'Item 3', status: 'Active' }
  ];

  it('should render table with columns and data', () => {
    render(
      <AdminTable 
        columns={mockColumns}
        data={mockData}
      />
    );
    
    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
    expect(screen.getByText('Item 3')).toBeInTheDocument();
  });

  it('should render empty state when no data', () => {
    render(
      <AdminTable 
        columns={mockColumns}
        data={[]}
      />
    );
    
    expect(screen.getByText(/aucune donnée/i)).toBeInTheDocument();
  });

  it('should render loading state', () => {
    render(
      <AdminTable 
        columns={mockColumns}
        data={[]}
        loading={true}
      />
    );
    
    expect(screen.getByText(/chargement/i)).toBeInTheDocument();
  });

  it('should handle row click when onRowClick is provided', () => {
    const mockRowClick = vi.fn();
    
    render(
      <AdminTable 
        columns={mockColumns}
        data={mockData}
        onRowClick={mockRowClick}
      />
    );
    
    const firstRow = screen.getByText('Item 1');
    firstRow.click();
    
    expect(mockRowClick).toHaveBeenCalledWith(mockData[0]);
  });

  it('should render with correct CSS classes', () => {
    const { container } = render(
      <AdminTable 
        columns={mockColumns}
        data={mockData}
      />
    );
    
    const table = container.querySelector('.admin-table');
    expect(table).toBeInTheDocument();
  });

  it('should render custom cell renderer when provided', () => {
    const customColumns = [
      { key: 'id', label: 'ID' },
      { 
        key: 'name', 
        label: 'Name',
        render: (value) => <span className="custom-name">{value}</span>
      }
    ];

    render(
      <AdminTable 
        columns={customColumns}
        data={mockData}
      />
    );
    
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 1')).toHaveClass('custom-name');
  });

  it('should handle sortable columns', () => {
    const sortableColumns = [
      { key: 'id', label: 'ID', sortable: true },
      { key: 'name', label: 'Name', sortable: true },
      { key: 'status', label: 'Status', sortable: false }
    ];

    const mockSort = vi.fn();

    render(
      <AdminTable 
        columns={sortableColumns}
        data={mockData}
        onSort={mockSort}
      />
    );
    
    const idHeader = screen.getByText('ID');
    idHeader.click();
    
    expect(mockSort).toHaveBeenCalledWith('id');
  });
});
