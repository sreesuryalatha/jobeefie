import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Custom hook for managing pagination state with URL sync
 * Implements both offset-based and page-based pagination
 * 
 * @param {Object} options
 * @param {number} [options.initialPage=1] - Initial page number
 * @param {number} [options.initialLimit=20] - Initial items per page
 * @param {number} [options.totalItems=0] - Total number of items
 * @param {boolean} [options.syncWithUrl=true] - Sync page state with URL params
 * @param {Function} [options.onPageChange] - Callback when page changes
 * @returns {Object} Pagination state and methods
 */
export const usePagination = ({
  initialPage = 1,
  initialLimit = 20,
  totalItems = 0,
  syncWithUrl = true,
  onPageChange,
} = {}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Get page from URL if syncing, otherwise use initial
  const getInitialPage = () => {
    if (syncWithUrl) {
      const urlPage = parseInt(searchParams.get('page'));
      return !isNaN(urlPage) && urlPage > 0 ? urlPage : initialPage;
    }
    return initialPage;
  };

  const getInitialLimit = () => {
    if (syncWithUrl) {
      const urlLimit = parseInt(searchParams.get('limit'));
      return !isNaN(urlLimit) && urlLimit > 0 ? urlLimit : initialLimit;
    }
    return initialLimit;
  };

  const [page, setPage] = useState(getInitialPage);
  const [limit, setLimit] = useState(getInitialLimit);

  // Calculate pagination values
  const totalPages = useMemo(() => Math.ceil(totalItems / limit) || 1, [totalItems, limit]);
  const offset = useMemo(() => (page - 1) * limit, [page, limit]);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  // Sync page to URL
  useEffect(() => {
    if (syncWithUrl) {
      const params = new URLSearchParams(searchParams);
      if (page > 1) {
        params.set('page', page.toString());
      } else {
        params.delete('page');
      }
      if (limit !== initialLimit) {
        params.set('limit', limit.toString());
      } else {
        params.delete('limit');
      }
      setSearchParams(params, { replace: true });
    }
  }, [page, limit, syncWithUrl, setSearchParams, initialLimit]);

  // Handle page change
  const goToPage = useCallback((newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    
    setPage(newPage);
    
    // Scroll to top on page change
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Call callback if provided
    if (onPageChange) {
      onPageChange(newPage, limit);
    }
  }, [totalPages, limit, onPageChange]);

  // Navigation methods
  const goToNextPage = useCallback(() => {
    if (hasNextPage) goToPage(page + 1);
  }, [hasNextPage, page, goToPage]);

  const goToPrevPage = useCallback(() => {
    if (hasPrevPage) goToPage(page - 1);
  }, [hasPrevPage, page, goToPage]);

  const goToFirstPage = useCallback(() => {
    goToPage(1);
  }, [goToPage]);

  const goToLastPage = useCallback(() => {
    goToPage(totalPages);
  }, [totalPages, goToPage]);

  // Change items per page
  const changeLimit = useCallback((newLimit) => {
    setLimit(newLimit);
    setPage(1); // Reset to first page when changing limit
    
    if (onPageChange) {
      onPageChange(1, newLimit);
    }
  }, [onPageChange]);

  // Reset pagination
  const reset = useCallback(() => {
    setPage(initialPage);
    setLimit(initialLimit);
  }, [initialPage, initialLimit]);

  return {
    // Current state
    page,
    limit,
    offset,
    totalPages,
    totalItems,
    hasNextPage,
    hasPrevPage,
    
    // Navigation methods
    goToPage,
    goToNextPage,
    goToPrevPage,
    goToFirstPage,
    goToLastPage,
    changeLimit,
    reset,
    
    // For API calls
    paginationParams: {
      page,
      limit,
      offset,
    },
  };
};

/**
 * Custom hook for paginated data fetching
 * Combines pagination state with data fetching
 * 
 * @param {Function} fetchFn - Function to fetch data (receives pagination params)
 * @param {Object} options - Pagination options
 * @param {Array} [dependencies=[]] - Additional dependencies to trigger refetch
 * @returns {Object} Pagination state, data, loading, and error
 */
export const usePaginatedData = (fetchFn, options = {}, dependencies = []) => {
  const [data, setData] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const pagination = usePagination({ ...options, totalItems });

  // Fetch data when pagination changes
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const result = await fetchFn({
          page: pagination.page,
          limit: pagination.limit,
          offset: pagination.offset,
          signal: controller.signal,
        });

        if (!isMounted) return;

        setData(result.data || []);
        setTotalItems(result.total || 0);
      } catch (err) {
        if (!isMounted) return;
        
        if (err.name !== 'AbortError' && err.name !== 'CanceledError') {
          setError(err);
          console.error('Error fetching paginated data:', err);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [pagination.page, pagination.limit, fetchFn, ...dependencies]);

  // Refetch method
  const refetch = useCallback(() => {
    pagination.goToPage(pagination.page);
  }, [pagination]);

  return {
    ...pagination,
    data,
    isLoading,
    error,
    refetch,
  };
};

/**
 * Utility function to build pagination query params for API calls
 * 
 * @param {number} page - Page number (1-indexed)
 * @param {number} limit - Items per page
 * @returns {Object} Query parameters for API
 */
export const buildPaginationParams = (page, limit) => {
  const offset = (page - 1) * limit;
  return {
    page,
    limit,
    offset,
  };
};

/**
 * Utility function to calculate pagination metadata from API response
 * 
 * @param {Object} response - API response with pagination data
 * @returns {Object} Pagination metadata
 */
export const parsePaginationResponse = (response) => {
  const pagination = response.pagination || {};
  
  return {
    currentPage: pagination.page || 1,
    totalPages: pagination.totalPages || 1,
    totalItems: pagination.total || 0,
    itemsPerPage: pagination.limit || 20,
    hasNextPage: pagination.page < pagination.totalPages,
    hasPrevPage: pagination.page > 1,
  };
};

/**
 * Utility function to generate page URLs for SEO-friendly pagination
 * Following Naukri's pattern: /jobs-1, /jobs-2, etc.
 * 
 * @param {string} basePath - Base path (e.g., '/jobs')
 * @param {number} page - Page number
 * @returns {string} SEO-friendly URL
 */
export const generatePageUrl = (basePath, page) => {
  if (page === 1) return basePath;
  return `${basePath}-${page}`;
};

export default usePagination;
