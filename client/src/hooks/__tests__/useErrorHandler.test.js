import { renderHook, act } from '@testing-library/react';
import { useErrorHandler } from '../useErrorHandler';

describe('useErrorHandler', () => {
  test('initial state is correct', () => {
    const { result } = renderHook(() => useErrorHandler());

    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.hasError).toBe(false);
    expect(typeof result.current.handleAsync).toBe('function');
    expect(typeof result.current.clearError).toBe('function');
    expect(typeof result.current.retryAsync).toBe('function');
  });

  test('handleAsync sets loading state correctly', async () => {
    const { result } = renderHook(() => useErrorHandler());

    const asyncFunction = jest.fn().mockResolvedValue('success');

    let promise;
    act(() => {
      promise = result.current.handleAsync(asyncFunction);
    });

    expect(result.current.isLoading).toBe(true);

    await act(async () => {
      await promise;
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  test('handleAsync handles successful execution', async () => {
    const { result } = renderHook(() => useErrorHandler());

    const asyncFunction = jest.fn().mockResolvedValue('success');
    const onSuccess = jest.fn();

    await act(async () => {
      const response = await result.current.handleAsync(asyncFunction, { onSuccess });
      expect(response).toBe('success');
    });

    expect(asyncFunction).toHaveBeenCalledTimes(1);
    expect(onSuccess).toHaveBeenCalledWith('success');
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  test('handleAsync handles errors correctly', async () => {
    const { result } = renderHook(() => useErrorHandler());

    const error = new Error('Test error');
    const asyncFunction = jest.fn().mockRejectedValue(error);
    const onError = jest.fn();

    await act(async () => {
      try {
        await result.current.handleAsync(asyncFunction, { onError });
      } catch (e) {
        expect(e).toBe(error);
      }
    });

    expect(result.current.error).toBe('Test error');
    expect(result.current.hasError).toBe(true);
    expect(result.current.isLoading).toBe(false);
    expect(onError).toHaveBeenCalledWith(error);
  });

  test('handleAsync handles API errors correctly', async () => {
    const { result } = renderHook(() => useErrorHandler());

    const apiError = {
      response: {
        data: {
          error: 'API Error Message'
        }
      }
    };
    const asyncFunction = jest.fn().mockRejectedValue(apiError);

    await act(async () => {
      try {
        await result.current.handleAsync(asyncFunction);
      } catch (e) {
        expect(e).toBe(apiError);
      }
    });

    expect(result.current.error).toBe('API Error Message');
  });

  test('clearError resets error state', async () => {
    const { result } = renderHook(() => useErrorHandler());

    const error = new Error('Test error');
    const asyncFunction = jest.fn().mockRejectedValue(error);

    // First, create an error
    await act(async () => {
      try {
        await result.current.handleAsync(asyncFunction);
      } catch (e) {
        // Expected to throw
      }
    });

    expect(result.current.error).toBe('Test error');

    // Then clear it
    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
    expect(result.current.hasError).toBe(false);
  });

  test('retryAsync clears error and retries', async () => {
    const { result } = renderHook(() => useErrorHandler());

    const error = new Error('Test error');
    const asyncFunction = jest.fn()
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce('success');

    // First call fails
    await act(async () => {
      try {
        await result.current.handleAsync(asyncFunction);
      } catch (e) {
        // Expected to throw
      }
    });

    expect(result.current.error).toBe('Test error');

    // Retry succeeds
    await act(async () => {
      const response = await result.current.retryAsync(asyncFunction);
      expect(response).toBe('success');
    });

    expect(result.current.error).toBeNull();
    expect(asyncFunction).toHaveBeenCalledTimes(2);
  });
});
