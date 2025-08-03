import { useState, useCallback } from 'react';

export const useErrorHandler = () => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAsync = useCallback(async (asyncFunction, options = {}) => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await asyncFunction();

      // Optional success callback
      if (options.onSuccess) {
        options.onSuccess(result);
      }

      return result;
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message || 'An unexpected error occurred';
      setError(errorMessage);

      // Optional error callback
      if (options.onError) {
        options.onError(err);
      }

      // Log error for debugging
      console.error('Error in useErrorHandler:', err);

      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const retryAsync = useCallback(async (asyncFunction, options = {}) => {
    clearError();
    return handleAsync(asyncFunction, options);
  }, [handleAsync, clearError]);

  return {
    error,
    isLoading,
    handleAsync,
    clearError,
    retryAsync,
    hasError: !!error
  };
};