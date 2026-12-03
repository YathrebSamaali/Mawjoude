// src/admin/components/shared/AdminHeader.test.jsx
import { render, screen } from '@testing-library/react';
import AdminHeader from './AdminHeader';

describe('AdminHeader', () => {
  it('should render header with title and description', () => {
    render(
      <AdminHeader 
        title="Test Page"
        description="Test description"
      />
    );
    
    expect(screen.getByText('Test Page')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();
  });

  it('should render without description when not provided', () => {
    render(
      <AdminHeader 
        title="Test Page"
      />
    );
    
    expect(screen.getByText('Test Page')).toBeInTheDocument();
  });

  it('should render actions when provided', () => {
    const mockActions = [
      { label: 'Action 1', onClick: vi.fn() },
      { label: 'Action 2', onClick: vi.fn() }
    ];
    
    render(
      <AdminHeader 
        title="Test Page"
        actions={mockActions}
      />
    );
    
    expect(screen.getByText('Action 1')).toBeInTheDocument();
    expect(screen.getByText('Action 2')).toBeInTheDocument();
  });

  it('should call action handler when clicked', () => {
    const mockAction = { label: 'Click Me', onClick: vi.fn() };
    
    render(
      <AdminHeader 
        title="Test Page"
        actions={[mockAction]}
      />
    );
    
    const button = screen.getByText('Click Me');
    button.click();
    
    expect(mockAction.onClick).toHaveBeenCalledTimes(1);
  });

  it('should render with correct CSS classes', () => {
    const { container } = render(
      <AdminHeader 
        title="Test Page"
        description="Test description"
      />
    );
    
    const header = container.querySelector('.admin-page-header');
    expect(header).toBeInTheDocument();
  });
});
