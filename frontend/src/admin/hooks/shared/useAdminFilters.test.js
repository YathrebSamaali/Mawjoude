// src/admin/hooks/useAdminFilters.test.js
import { renderHook, act } from '@testing-library/react';
import { useAdminFilters } from './useAdminFilters';

describe('useAdminFilters', () => {
  it('should initialize with provided initial filters', () => {
    const initialFilters = {
      status: 'all',
      category: 'electronics',
      search: ''
    };
    
    const { result } = renderHook(() => useAdminFilters(initialFilters));
    
    expect(result.current.filters).toEqual(initialFilters);
    expect(result.current.activeFilters).toEqual({});
  });

  it('should update filter value', () => {
    const { result } = renderHook(() => useAdminFilters({ status: 'all' }));
    
    act(() => {
      result.current.updateFilter('status', 'active');
    });
    
    expect(result.current.filters.status).toBe('active');
  });

  it('should apply filters to active filters', () => {
    const { result } = renderHook(() => useAdminFilters({ status: 'all' }));
    
    act(() => {
      result.current.updateFilter('status', 'active');
    });
    
    act(() => {
      result.current.applyFilters();
    });
    
    expect(result.current.activeFilters).toEqual({ status: 'active' });
  });

  it('should reset filters to initial values', () => {
    const initialFilters = { status: 'all', category: 'electronics' };
    const { result } = renderHook(() => useAdminFilters(initialFilters));
    
    act(() => {
      result.current.updateFilter('status', 'active');
      result.current.updateFilter('category', 'books');
      result.current.applyFilters();
    });
    
    expect(result.current.filters.status).toBe('active');
    expect(result.current.filters.category).toBe('books');
    
    act(() => {
      result.current.resetFilters();
    });
    
    expect(result.current.filters).toEqual(initialFilters);
    expect(result.current.activeFilters).toEqual({});
  });

  it('should clear specific filter', () => {
    const { result } = renderHook(() => useAdminFilters({ 
      status: 'all', 
      category: 'electronics',
      search: 'test'
    }));
    
    act(() => {
      result.current.updateFilter('status', 'active');
      result.current.updateFilter('category', 'books');
      result.current.applyFilters();
    });
    
    act(() => {
      result.current.clearFilter('status');
    });
    
    expect(result.current.filters.status).toBeUndefined();
    expect(result.current.activeFilters.status).toBeUndefined();
    expect(result.current.filters.category).toBe('books'); // Should remain
  });

  it('should check if filter is active', () => {
    const { result } = renderHook(() => useAdminFilters({ status: 'all' }));
    
    expect(result.current.isFilterActive('status')).toBe(false);
    
    act(() => {
      result.current.updateFilter('status', 'active');
      result.current.applyFilters();
    });
    
    expect(result.current.isFilterActive('status')).toBe(true);
  });

  it('should count active filters correctly', () => {
    const { result } = renderHook(() => useAdminFilters({ 
      status: 'all', 
      category: 'all',
      search: ''
    }));
    
    expect(result.current.activeCount).toBe(0);
    
    act(() => {
      result.current.updateFilter('status', 'active');
      result.current.updateFilter('category', 'electronics');
      result.current.applyFilters();
    });
    
    expect(result.current.activeCount).toBe(2);
  });

  it('should not count empty or null values in active filters', () => {
    const { result } = renderHook(() => useAdminFilters({ 
      status: 'all', 
      category: '',
      search: null
    }));
    
    act(() => {
      result.current.updateFilter('status', 'active');
      result.current.updateFilter('category', '');
      result.current.updateFilter('search', null);
      result.current.applyFilters();
    });
    
    expect(result.current.activeCount).toBe(1); // Only 'active' should count
  });

  it('should handle multiple filter updates', () => {
    const { result } = renderHook(() => useAdminFilters({ 
      status: 'all', 
      category: 'all'
    }));
    
    act(() => {
      result.current.updateFilter('status', 'active');
      result.current.updateFilter('category', 'electronics');
      result.current.updateFilter('search', 'laptop');
    });
    
    expect(result.current.filters).toEqual({
      status: 'active',
      category: 'electronics',
      search: 'laptop'
    });
  });
});
