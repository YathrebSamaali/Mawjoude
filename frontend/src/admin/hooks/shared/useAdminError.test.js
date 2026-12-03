// src/admin/hooks/useAdminError.test.js
import { renderHook, act } from '@testing-library/react';
import { useAdminError } from './useAdminError';

describe('useAdminError', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should initialize with null error states', () => {
    const { result } = renderHook(() => useAdminError());
    
    expect(result.current.error).toBeNull();
    expect(result.current.formError).toBeNull();
    expect(result.current.successMessage).toBeNull();
    expect(result.current.feedback).toEqual({ type: '', message: '' });
  });

  it('should handle error correctly', () => {
    const { result } = renderHook(() => useAdminError());
    
    act(() => {
      result.current.handleError(new Error('Test error'));
    });
    
    expect(result.current.error).toBe('Test error');
    expect(result.current.feedback).toEqual({ type: 'error', message: 'Test error' });
  });

  it('should handle form error correctly', () => {
    const { result } = renderHook(() => useAdminError());
    
    act(() => {
      result.current.handleFormError('Form validation failed');
    });
    
    expect(result.current.formError).toBe('Form validation failed');
    expect(result.current.feedback).toEqual({ type: 'error', message: 'Form validation failed' });
  });

  it('should handle success message correctly', () => {
    const { result } = renderHook(() => useAdminError());
    
    act(() => {
      result.current.handleSuccess('Operation successful');
    });
    
    expect(result.current.successMessage).toBe('Operation successful');
    expect(result.current.feedback).toEqual({ type: 'success', message: 'Operation successful' });
  });

  it('should auto-clear error after 5 seconds', () => {
    const { result } = renderHook(() => useAdminError());
    
    act(() => {
      result.current.handleError(new Error('Test error'));
    });
    
    expect(result.current.error).toBe('Test error');
    
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    
    expect(result.current.error).toBeNull();
    expect(result.current.feedback).toEqual({ type: '', message: '' });
  });

  it('should auto-clear success message after 4 seconds', () => {
    const { result } = renderHook(() => useAdminError());
    
    act(() => {
      result.current.handleSuccess('Success');
    });
    
    expect(result.current.successMessage).toBe('Success');
    
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    
    expect(result.current.successMessage).toBeNull();
    expect(result.current.feedback).toEqual({ type: '', message: '' });
  });

  it('should clear all errors manually', () => {
    const { result } = renderHook(() => useAdminError());
    
    act(() => {
      result.current.handleError(new Error('Test'));
      result.current.handleFormError('Form error');
      result.current.handleSuccess('Success');
    });
    
    act(() => {
      result.current.clearAll();
    });
    
    expect(result.current.error).toBeNull();
    expect(result.current.formError).toBeNull();
    expect(result.current.successMessage).toBeNull();
    expect(result.current.feedback).toEqual({ type: '', message: '' });
  });

  it('should clear specific error types', () => {
    const { result } = renderHook(() => useAdminError());
    
    act(() => {
      result.current.handleError(new Error('Test'));
      result.current.handleFormError('Form error');
    });
    
    act(() => {
      result.current.clearError();
    });
    
    expect(result.current.error).toBeNull();
    expect(result.current.formError).toBe('Form error'); // Should remain
  });

  it('should handle error with response data', () => {
    const { result } = renderHook(() => useAdminError());
    
    const error = {
      response: {
        data: {
          message: 'API error message'
        }
      }
    };
    
    act(() => {
      result.current.handleError(error);
    });
    
    expect(result.current.error).toBe('API error message');
  });
});
