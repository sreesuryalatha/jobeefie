/**
 * Pagination Utility Functions
 * Helper functions for pagination calculations and transformations
 */

/**
 * Calculate offset from page number and limit
 * @param {number} page - Current page (1-indexed)
 * @param {number} limit - Items per page
 * @returns {number} Offset for database query
 */
export const calculateOffset = (page, limit) => {
  return (page - 1) * limit;
};

/**
 * Calculate page number from offset and limit
 * @param {number} offset - Current offset
 * @param {number} limit - Items per page
 * @returns {number} Page number (1-indexed)
 */
export const calculatePage = (offset, limit) => {
  return Math.floor(offset / limit) + 1;
};

/**
 * Calculate total pages from total items and limit
 * @param {number} totalItems - Total number of items
 * @param {number} limit - Items per page
 * @returns {number} Total pages
 */
export const calculateTotalPages = (totalItems, limit) => {
  return Math.ceil(totalItems / limit) || 1;
};

/**
 * Validate page number
 * @param {number} page - Page number to validate
 * @param {number} totalPages - Total number of pages
 * @returns {number} Valid page number
 */
export const validatePage = (page, totalPages) => {
  const pageNum = parseInt(page);
  if (isNaN(pageNum) || pageNum < 1) return 1;
  if (pageNum > totalPages) return totalPages;
  return pageNum;
};

/**
 * Validate limit (items per page)
 * @param {number} limit - Limit to validate
 * @param {number} [minLimit=10] - Minimum allowed limit
 * @param {number} [maxLimit=100] - Maximum allowed limit
 * @param {number} [defaultLimit=20] - Default limit
 * @returns {number} Valid limit
 */
export const validateLimit = (limit, minLimit = 10, maxLimit = 100, defaultLimit = 20) => {
  const limitNum = parseInt(limit);
  if (isNaN(limitNum) || limitNum < minLimit) return defaultLimit;
  if (limitNum > maxLimit) return maxLimit;
  return limitNum;
};

/**
 * Get range of items for current page
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} totalItems - Total number of items
 * @returns {Object} { start, end } - Item range (1-indexed)
 */
export const getItemRange = (page, limit, totalItems) => {
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, totalItems);
  return { start, end };
};

/**
 * Check if page has next page
 * @param {number} page - Current page
 * @param {number} totalPages - Total pages
 * @returns {boolean}
 */
export const hasNextPage = (page, totalPages) => {
  return page < totalPages;
};

/**
 * Check if page has previous page
 * @param {number} page - Current page
 * @returns {boolean}
 */
export const hasPrevPage = (page) => {
  return page > 1;
};

/**
 * Generate array of page numbers to display in pagination
 * @param {number} currentPage - Current page
 * @param {number} totalPages - Total pages
 * @param {number} [maxButtons=7] - Maximum number of page buttons
 * @returns {Array} Array of page numbers and ellipsis markers
 */
export const generatePageNumbers = (currentPage, totalPages, maxButtons = 7) => {
  const pages = [];
  const halfMax = Math.floor(maxButtons / 2);

  let startPage = Math.max(1, currentPage - halfMax);
  let endPage = Math.min(totalPages, currentPage + halfMax);

  // Adjust if we're near the start or end
  if (currentPage <= halfMax) {
    endPage = Math.min(totalPages, maxButtons);
  } else if (currentPage >= totalPages - halfMax) {
    startPage = Math.max(1, totalPages - maxButtons + 1);
  }

  // Add first page and ellipsis if needed
  if (startPage > 1) {
    pages.push(1);
    if (startPage > 2) {
      pages.push('...');
    }
  }

  // Add page numbers
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  // Add ellipsis and last page if needed
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      pages.push('...');
    }
    pages.push(totalPages);
  }

  return pages;
};

/**
 * Build pagination metadata object
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} totalItems - Total number of items
 * @returns {Object} Pagination metadata
 */
export const buildPaginationMetadata = (page, limit, totalItems) => {
  const totalPages = calculateTotalPages(totalItems, limit);
  const offset = calculateOffset(page, limit);
  const { start, end } = getItemRange(page, limit, totalItems);

  return {
    page: parseInt(page),
    limit: parseInt(limit),
    offset,
    totalPages,
    totalItems,
    hasNextPage: hasNextPage(page, totalPages),
    hasPrevPage: hasPrevPage(page),
    itemRange: { start, end },
  };
};

/**
 * Parse pagination from URL query string
 * @param {URLSearchParams} searchParams - URL search params
 * @param {Object} [defaults] - Default values
 * @returns {Object} { page, limit }
 */
export const parsePaginationFromUrl = (searchParams, defaults = {}) => {
  const page = validatePage(
    searchParams.get('page') || defaults.page || 1,
    Infinity
  );
  const limit = validateLimit(
    searchParams.get('limit') || defaults.limit || 20
  );

  return { page, limit };
};

/**
 * Build pagination response for API
 * @param {Array} data - Data for current page
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} totalItems - Total number of items
 * @returns {Object} API response with pagination
 */
export const buildPaginationResponse = (data, page, limit, totalItems) => {
  const totalPages = calculateTotalPages(totalItems, limit);
  
  return {
    success: true,
    data,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: totalItems,
      totalPages,
      hasNextPage: hasNextPage(page, totalPages),
      hasPrevPage: hasPrevPage(page),
    },
  };
};

/**
 * Cursor-based pagination utilities (for real-time data)
 */
export const cursorPagination = {
  /**
   * Encode cursor
   * @param {*} value - Value to encode
   * @returns {string} Encoded cursor
   */
  encodeCursor: (value) => {
    return Buffer.from(JSON.stringify(value)).toString('base64');
  },

  /**
   * Decode cursor
   * @param {string} cursor - Encoded cursor
   * @returns {*} Decoded value
   */
  decodeCursor: (cursor) => {
    try {
      return JSON.parse(Buffer.from(cursor, 'base64').toString('utf8'));
    } catch (error) {
      return null;
    }
  },

  /**
   * Build cursor pagination response
   * @param {Array} data - Data items
   * @param {Function} getCursor - Function to get cursor value from item
   * @param {number} limit - Items per page
   * @returns {Object} Cursor pagination response
   */
  buildResponse: (data, getCursor, limit) => {
    const hasMore = data.length > limit;
    const items = hasMore ? data.slice(0, limit) : data;
    
    return {
      success: true,
      data: items,
      pageInfo: {
        hasNextPage: hasMore,
        endCursor: items.length > 0 
          ? cursorPagination.encodeCursor(getCursor(items[items.length - 1]))
          : null,
      },
    };
  },
};

/**
 * Calculate optimal page size based on viewport
 * @param {number} itemHeight - Height of each item in pixels
 * @param {number} [viewportHeight] - Viewport height (defaults to window.innerHeight)
 * @returns {number} Optimal items per page
 */
export const calculateOptimalPageSize = (itemHeight, viewportHeight) => {
  const height = viewportHeight || (typeof window !== 'undefined' ? window.innerHeight : 800);
  const itemsPerViewport = Math.floor(height / itemHeight);
  // Show 2-3 viewports worth of content
  return Math.max(10, Math.min(100, itemsPerViewport * 2));
};

export default {
  calculateOffset,
  calculatePage,
  calculateTotalPages,
  validatePage,
  validateLimit,
  getItemRange,
  hasNextPage,
  hasPrevPage,
  generatePageNumbers,
  buildPaginationMetadata,
  parsePaginationFromUrl,
  buildPaginationResponse,
  cursorPagination,
  calculateOptimalPageSize,
};
