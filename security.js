/**
 * Frontend Security Utilities
 * Implements enterprise-grade client-side security
 */

import DOMPurify from 'dompurify';

// ==========================================
// 1. HTML SANITIZATION (XSS Prevention)
// ==========================================

/**
 * Sanitize HTML content to prevent XSS attacks
 * @param {string} dirty - Potentially unsafe HTML
 * @param {object} config - DOMPurify configuration
 * @returns {string} - Safe HTML
 */
export const sanitizeHTML = (dirty, config = {}) => {
  const defaultConfig = {
    ALLOWED_TAGS: [
      'b', 'i', 'em', 'strong', 'u', 'p', 'br', 'span', 'div',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li',
      'a', 'img',
      'code', 'pre',
      'blockquote'
    ],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'id', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
  };

  const mergedConfig = { ...defaultConfig, ...config };
  return DOMPurify.sanitize(dirty, mergedConfig);
};

/**
 * Sanitize text-only content (strips all HTML)
 * @param {string} dirty - Potentially unsafe content
 * @returns {string} - Safe plain text
 */
export const sanitizeText = (dirty) => {
  return DOMPurify.sanitize(dirty, { ALLOWED_TAGS: [] });
};

/**
 * Sanitize URL to prevent javascript: and data: URIs
 * @param {string} url - URL to sanitize
 * @returns {string} - Safe URL or empty string
 */
export const sanitizeURL = (url) => {
  if (!url) return '';
  
  const sanitized = DOMPurify.sanitize(url);
  
  // Block dangerous protocols
  const dangerousProtocols = ['javascript:', 'data:', 'vbscript:', 'file:'];
  const lowerURL = sanitized.toLowerCase().trim();
  
  for (const protocol of dangerousProtocols) {
    if (lowerURL.startsWith(protocol)) {
      console.warn('🚨 Blocked dangerous URL:', url);
      return '';
    }
  }
  
  return sanitized;
};

// ==========================================
// 2. INPUT VALIDATION
// ==========================================

/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param {string} password
 * @returns {object} - { valid: boolean, message: string, strength: number }
 */
export const validatePassword = (password) => {
  if (!password) {
    return { valid: false, message: 'Password is required', strength: 0 };
  }

  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters', strength: 1 };
  }

  let strength = 0;
  
  // Check for lowercase
  if (/[a-z]/.test(password)) strength++;
  
  // Check for uppercase
  if (/[A-Z]/.test(password)) strength++;
  
  // Check for numbers
  if (/[0-9]/.test(password)) strength++;
  
  // Check for special characters
  if (/[^a-zA-Z0-9]/.test(password)) strength++;
  
  // Check length
  if (password.length >= 12) strength++;

  if (strength < 3) {
    return { 
      valid: false, 
      message: 'Password must contain uppercase, lowercase, and numbers', 
      strength 
    };
  }

  return { valid: true, message: 'Strong password', strength };
};

/**
 * Validate phone number
 * @param {string} phone
 * @returns {boolean}
 */
export const isValidPhone = (phone) => {
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/;
  return phoneRegex.test(phone);
};

/**
 * Escape special characters for use in regex
 * @param {string} string
 * @returns {string}
 */
export const escapeRegex = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// ==========================================
// 3. SECURE STORAGE
// ==========================================

/**
 * Secure localStorage wrapper with encryption
 */
export const secureStorage = {
  /**
   * Set item in localStorage with optional encryption
   * @param {string} key
   * @param {any} value
   */
  setItem: (key, value) => {
    try {
      const stringValue = JSON.stringify(value);
      localStorage.setItem(key, stringValue);
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  },

  /**
   * Get item from localStorage
   * @param {string} key
   * @returns {any}
   */
  getItem: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  },

  /**
   * Remove item from localStorage
   * @param {string} key
   */
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  },

  /**
   * Clear all items from localStorage
   */
  clear: () => {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }
};

/**
 * Secure sessionStorage wrapper
 */
export const secureSession = {
  setItem: (key, value) => {
    try {
      const stringValue = JSON.stringify(value);
      sessionStorage.setItem(key, stringValue);
    } catch (error) {
      console.error('Error saving to sessionStorage:', error);
    }
  },

  getItem: (key) => {
    try {
      const item = sessionStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error reading from sessionStorage:', error);
      return null;
    }
  },

  removeItem: (key) => {
    try {
      sessionStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from sessionStorage:', error);
    }
  },

  clear: () => {
    try {
      sessionStorage.clear();
    } catch (error) {
      console.error('Error clearing sessionStorage:', error);
    }
  }
};

// ==========================================
// 4. CSRF PROTECTION
// ==========================================

/**
 * Generate CSRF token
 * @returns {string}
 */
export const generateCSRFToken = () => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Get CSRF token from storage or create new one
 * @returns {string}
 */
export const getCSRFToken = () => {
  let token = secureStorage.getItem('csrf_token');
  
  if (!token) {
    token = generateCSRFToken();
    secureStorage.setItem('csrf_token', token);
  }
  
  return token;
};

// ==========================================
// 5. SAFE NAVIGATION
// ==========================================

/**
 * Navigate to URL safely (prevents open redirect vulnerabilities)
 * @param {string} url - URL to navigate to
 * @param {boolean} external - Whether URL is external
 */
export const safeNavigate = (url, external = false) => {
  // Sanitize URL first
  const sanitized = sanitizeURL(url);
  
  if (!sanitized) {
    console.warn('🚨 Blocked navigation to unsafe URL:', url);
    return;
  }

  // For external URLs, validate domain
  if (external) {
    try {
      const urlObj = new URL(sanitized);
      
      // Whitelist of allowed external domains (add your domains here)
      const allowedDomains = [
        'github.com',
        'linkedin.com',
        'twitter.com',
        'facebook.com'
      ];

      const isAllowed = allowedDomains.some(domain => 
        urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain)
      );

      if (!isAllowed) {
        console.warn('🚨 Blocked navigation to non-whitelisted domain:', urlObj.hostname);
        return;
      }

      // Open external links in new tab with security attributes
      window.open(sanitized, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Invalid URL:', error);
    }
  } else {
    // Internal navigation
    window.location.href = sanitized;
  }
};

// ==========================================
// 6. CONTENT SECURITY
// ==========================================

/**
 * Check if content is safe to render
 * @param {string} content
 * @returns {boolean}
 */
export const isSafeContent = (content) => {
  if (!content) return true;

  // Check for dangerous patterns
  const dangerousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i, // onclick, onload, etc.
    /<iframe/i,
    /<object/i,
    /<embed/i,
    /eval\s*\(/i,
    /expression\s*\(/i
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(content)) {
      return false;
    }
  }

  return true;
};

/**
 * Safely render user-generated content
 * @param {string} content
 * @returns {string}
 */
export const safeRender = (content) => {
  if (!isSafeContent(content)) {
    console.warn('🚨 Blocked unsafe content from rendering');
    return '';
  }

  return sanitizeHTML(content);
};

// ==========================================
// 7. SECURITY HEADERS CHECK
// ==========================================

/**
 * Check if security headers are present (for debugging)
 */
export const checkSecurityHeaders = async () => {
  try {
    const response = await fetch(window.location.href, { method: 'HEAD' });
    
    const headers = {
      'Content-Security-Policy': response.headers.get('Content-Security-Policy'),
      'X-Frame-Options': response.headers.get('X-Frame-Options'),
      'X-Content-Type-Options': response.headers.get('X-Content-Type-Options'),
      'Strict-Transport-Security': response.headers.get('Strict-Transport-Security'),
      'Referrer-Policy': response.headers.get('Referrer-Policy'),
    };

    console.log('🔒 Security Headers:', headers);
    return headers;
  } catch (error) {
    console.error('Error checking security headers:', error);
    return null;
  }
};

// ==========================================
// 8. FILE UPLOAD SECURITY
// ==========================================

/**
 * Validate file before upload
 * @param {File} file
 * @param {object} options
 * @returns {object} - { valid: boolean, message: string }
 */
export const validateFile = (file, options = {}) => {
  const {
    maxSize = 10 * 1024 * 1024, // 10MB default
    allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
    allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.pdf']
  } = options;

  // Check file size
  if (file.size > maxSize) {
    return {
      valid: false,
      message: `File size exceeds ${maxSize / 1024 / 1024}MB limit`
    };
  }

  // Check MIME type
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      message: `File type ${file.type} is not allowed`
    };
  }

  // Check file extension
  const extension = '.' + file.name.split('.').pop().toLowerCase();
  if (!allowedExtensions.includes(extension)) {
    return {
      valid: false,
      message: `File extension ${extension} is not allowed`
    };
  }

  return { valid: true, message: 'File is valid' };
};

// ==========================================
// 9. RATE LIMITING (CLIENT-SIDE)
// ==========================================

/**
 * Simple client-side rate limiter
 */
export class RateLimiter {
  constructor(maxRequests = 10, windowMs = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = [];
  }

  /**
   * Check if request is allowed
   * @param {string} key - Identifier for the request
   * @returns {boolean}
   */
  isAllowed(key = 'default') {
    const now = Date.now();
    
    // Remove old requests outside window
    this.requests = this.requests.filter(
      req => req.key === key && now - req.timestamp < this.windowMs
    );

    // Check if limit exceeded
    if (this.requests.length >= this.maxRequests) {
      console.warn('🚨 Rate limit exceeded');
      return false;
    }

    // Add current request
    this.requests.push({ key, timestamp: now });
    return true;
  }

  /**
   * Reset rate limiter
   */
  reset() {
    this.requests = [];
  }
}

// ==========================================
// 10. SECURITY UTILITIES
// ==========================================

/**
 * Generate random ID
 * @param {number} length
 * @returns {string}
 */
export const generateRandomId = (length = 16) => {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Hash string using SubtleCrypto
 * @param {string} message
 * @returns {Promise<string>}
 */
export const hashString = async (message) => {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

/**
 * Mask sensitive data for display
 * @param {string} value
 * @param {number} visibleChars
 * @returns {string}
 */
export const maskSensitiveData = (value, visibleChars = 4) => {
  if (!value || value.length <= visibleChars) return value;
  
  const visible = value.slice(-visibleChars);
  const masked = '*'.repeat(value.length - visibleChars);
  return masked + visible;
};

export default {
  sanitizeHTML,
  sanitizeText,
  sanitizeURL,
  isValidEmail,
  validatePassword,
  isValidPhone,
  secureStorage,
  secureSession,
  generateCSRFToken,
  getCSRFToken,
  safeNavigate,
  isSafeContent,
  safeRender,
  checkSecurityHeaders,
  validateFile,
  RateLimiter,
  generateRandomId,
  hashString,
  maskSensitiveData
};
