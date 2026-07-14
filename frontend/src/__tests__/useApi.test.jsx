import { describe, test, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useApi } from '../hooks/useApi';

describe('useApi custom hook', () => {
  test('initial state is correct', () => {
    const { result } = renderHook(() => useApi());

    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  test('handles successful API execution', async () => {
    const { result } = renderHook(() => useApi());
    const mockData = { id: 1, name: 'Stadium' };
    const mockApiCall = vi.fn().mockResolvedValue(mockData);

    let promise;
    act(() => {
      promise = result.current.execute(mockApiCall);
    });

    expect(result.current.loading).toBe(true);

    await act(async () => {
      await promise;
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
    expect(mockApiCall).toHaveBeenCalledTimes(1);
  });

  test('handles failed API execution', async () => {
    const { result } = renderHook(() => useApi());
    const errorMessage = 'API Connection Failed';
    const mockApiCall = vi.fn().mockRejectedValue(new Error(errorMessage));

    let promise;
    act(() => {
      promise = result.current.execute(mockApiCall);
    });

    expect(result.current.loading).toBe(true);

    await act(async () => {
      try {
        await promise;
      } catch (err) {
        // Suppress so act completes and flushes state updates
      }
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBe(errorMessage);
    expect(mockApiCall).toHaveBeenCalledTimes(1);
  });
});
