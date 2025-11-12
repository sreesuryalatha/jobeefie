/**
 * Security Configuration
 * Centralized security settings for the application
 */

export const securityConfig = {
  // ==========================================
  // Authentication & Token Settings
  // ==========================================
  auth: {
    tokenKey: 'token',
    refreshTokenKey: 'refreshToken',
    userKey: 'user',
    tokenExpiryBuffer: 5 * 60 * 1000, // 5 minutes before actual expiry
    autoRefresh: true,
    sessionTimeout: 30 * 60 * 1000, // 30 minutes
  },

  // ==========================================
  // Cookie Settings
  // ==========================================
  cookies: {
    secure: import.meta.env.PROD, // HTTPS only in production
    sameSite: 'strict', // CSRF protection
    httpOnly: true, // JavaScript cannot access
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },

  // ==========================================
  // File Upload Settings
  // ==========================================
  fileUpload: {
    maxSize: parseInt(import.meta.env.VITE_MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
    allowedTypes: {
      images: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      all: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
    },
    allowedExtensions: {
      images: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
      documents: ['.pdf', '.doc', '.docx'],
      all: ['.jpg', '.jpeg', '.png', '.gif', '.pdf'],
    },
  },

  // ==========================================
  // Input Validation
  // ==========================================
  validation: {
    email: {
      maxLength: 254,
      pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    },
    password: {
      minLength: 8,
      maxLength: 128,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false,
    },
    username: {
      minLength: 3,
      maxLength: 30,
      pattern: /^[a-zA-Z0-9_-]+$/,
    },
    phone: {
      pattern: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
    },
  },

  // ==========================================
  // Rate Limiting (Client-Side)
  // ==========================================
  rateLimiting: {
    enabled: import.meta.env.VITE_ENABLE_RATE_LIMIT !== 'false',
    login: {
      maxAttempts: 5,
      window: 15 * 60 * 1000, // 15 minutes
    },
    search: {
      maxAttempts: 20,
      window: 60 * 1000, // 1 minute
    },
    api: {
      maxAttempts: 100,
      window: 60 * 1000, // 1 minute
    },
    fileUpload: {
      maxAttempts: 10,
      window: 60 * 60 * 1000, // 1 hour
    },
  },

  // ==========================================
  // CSRF Protection
  // ==========================================
  csrf: {
    enabled: import.meta.env.VITE_ENABLE_CSRF !== 'false',
    tokenKey: 'csrf_token',
    headerName: 'X-CSRF-Token',
  },

  // ==========================================
  // Content Security
  // ==========================================
  contentSecurity: {
    allowedDomains: [
      'github.com',
      'linkedin.com',
      'twitter.com',
      'facebook.com',
      'fonts.googleapis.com',
      'fonts.gstatic.com',
      'cdn.jsdelivr.net',
    ],
    sanitization: {
      allowedTags: [
        'b', 'i', 'em', 'strong', 'u', 'p', 'br', 'span', 'div',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li',
        'a', 'img',
        'code', 'pre',
        'blockquote',
      ],
      allowedAttributes: [
        'href', 'src', 'alt', 'title', 'class', 'id', 'target', 'rel',
      ],
      allowDataAttributes: false,
    },
  },

  // ==========================================
  // API Security
  // ==========================================
  api: {
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000,
    withCredentials: true,
    validateStatus: (status) => status >= 200 && status < 500,
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
  },

  // ==========================================
  // Session Management
  // ==========================================
  session: {
    inactivityTimeout: 30 * 60 * 1000, // 30 minutes
    checkInterval: 60 * 1000, // Check every minute
    warningThreshold: 5 * 60 * 1000, // Warn 5 minutes before timeout
    enableActivityTracking: true,
  },

  // ==========================================
  // Password Policy
  // ==========================================
  passwordPolicy: {
    minLength: 8,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false,
    preventCommonPasswords: true,
    preventUserInfo: true, // Prevent password containing username/email
    expiryDays: 90, // Password expires after 90 days
    historyCount: 5, // Remember last 5 passwords
  },

  // ==========================================
  // Browser Security
  // ==========================================
  browser: {
    disableContextMenu: false, // Right-click menu
    disableDevTools: false, // Developer tools
    disableCopy: false, // Copy/paste
    disableScreenshots: false, // Print screen
    enableAntiTampering: false, // Detect DevTools
  },

  // ==========================================
  // Encryption (Client-Side)
  // ==========================================
  encryption: {
    algorithm: 'AES-GCM',
    keyLength: 256,
    saltLength: 16,
    iterations: 100000,
  },

  // ==========================================
  // Logging & Monitoring
  // ==========================================
  logging: {
    enabled: import.meta.env.VITE_DEBUG === 'true',
    level: 'info', // 'error', 'warn', 'info', 'debug'
    logToConsole: import.meta.env.DEV,
    logToServer: import.meta.env.PROD,
    sensitiveFields: [
      'password',
      'token',
      'apiKey',
      'secret',
      'creditCard',
      'ssn',
    ],
  },

  // ==========================================
  // Security Headers
  // ==========================================
  headers: {
    csp: import.meta.env.VITE_ENABLE_CSP !== 'false',
    hsts: import.meta.env.PROD,
    noSniff: true,
    xssProtection: true,
    frameOptions: 'DENY',
    referrerPolicy: 'strict-origin-when-cross-origin',
  },

  // ==========================================
  // Feature Flags
  // ==========================================
  features: {
    enabled: (import.meta.env.VITE_FEATURE_FLAGS || '').split(',').filter(Boolean),
  },

  // ==========================================
  // Error Handling
  // ==========================================
  errors: {
    showStackTrace: import.meta.env.DEV,
    reportToServer: import.meta.env.PROD,
    userFriendlyMessages: true,
    logErrors: true,
  },
};

/**
 * Get security config value
 */
export const getSecurityConfig = (path) => {
  const keys = path.split('.');
  let value = securityConfig;

  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return undefined;
    }
  }

  return value;
};

/**
 * Check if feature is enabled
 */
export const isFeatureEnabled = (feature) => {
  return securityConfig.features.enabled.includes(feature);
};

/**
 * Get file upload config for specific type
 */
export const getFileUploadConfig = (type = 'all') => {
  return {
    maxSize: securityConfig.fileUpload.maxSize,
    allowedTypes: securityConfig.fileUpload.allowedTypes[type] || securityConfig.fileUpload.allowedTypes.all,
    allowedExtensions: securityConfig.fileUpload.allowedExtensions[type] || securityConfig.fileUpload.allowedExtensions.all,
  };
};

/**
 * Get rate limit config for specific action
 */
export const getRateLimitConfig = (action = 'api') => {
  return securityConfig.rateLimiting[action] || securityConfig.rateLimiting.api;
};

export default securityConfig;
