/**
 * Security Headers Component
 * Adds security meta tags to HTML head
 * Implements browser-level security (clickjacking, cache control)
 */

import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

const SecurityHeaders = () => {
  useEffect(() => {
    // Add security headers via meta tags (as fallback to server headers)
    // Note: Some headers can only be set by server, but meta tags provide additional protection

    // Disable browser caching for sensitive pages
    if (window.location.pathname.includes('/login') || 
        window.location.pathname.includes('/dashboard') ||
        window.location.pathname.includes('/profile')) {
      
      // Clear any existing cached data when leaving page
      window.addEventListener('beforeunload', () => {
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', window.location.href);
        }
      });
    }

    // Prevent page from being cached
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        // Page was loaded from cache, reload it
        window.location.reload();
      }
    });

    return () => {
      window.removeEventListener('beforeunload', () => {});
      window.removeEventListener('pageshow', () => {});
    };
  }, []);

  return (
    <Helmet>
      {/* Page Title */}
      <title>Jobeefie - Secure Job Portal</title>

      {/* Security Meta Tags */}
      
      {/* Content Security Policy (Meta tag version - limited functionality) */}
      <meta
        httpEquiv="Content-Security-Policy"
        content={`
          default-src 'self';
          script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net;
          style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
          img-src 'self' data: https: blob:;
          font-src 'self' https://fonts.gstatic.com;
          connect-src 'self' ${import.meta.env.VITE_API_URL || 'http://localhost:5000'} https://api.nvcf.nvidia.com;
          frame-ancestors 'none';
          base-uri 'self';
          form-action 'self';
        `.replace(/\s+/g, ' ').trim()}
      />

      {/* X-Content-Type-Options */}
      <meta httpEquiv="X-Content-Type-Options" content="nosniff" />

      {/* X-Frame-Options (Clickjacking Protection) */}
      <meta httpEquiv="X-Frame-Options" content="DENY" />

      {/* X-XSS-Protection */}
      <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />

      {/* Referrer Policy */}
      <meta name="referrer" content="strict-origin-when-cross-origin" />

      {/* Permissions Policy (formerly Feature Policy) */}
      <meta
        httpEquiv="Permissions-Policy"
        content="geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=()"
      />

      {/* Cache Control for sensitive pages */}
      <meta httpEquiv="Cache-Control" content="no-store, no-cache, must-revalidate, proxy-revalidate" />
      <meta httpEquiv="Pragma" content="no-cache" />
      <meta httpEquiv="Expires" content="0" />

      {/* Disable DNS prefetching for privacy */}
      <meta httpEquiv="x-dns-prefetch-control" content="off" />

      {/* Viewport for mobile security */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes" />

      {/* Prevent search engines from caching sensitive pages */}
      {(window.location.pathname.includes('/dashboard') || 
        window.location.pathname.includes('/profile') ||
        window.location.pathname.includes('/login')) && (
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
      )}

      {/* Theme color */}
      <meta name="theme-color" content="#4F46E5" />

      {/* Apple Web App */}
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />

      {/* Microsoft */}
      <meta name="msapplication-TileColor" content="#4F46E5" />
      <meta name="msapplication-tap-highlight" content="no" />

      {/* Security: Prevent clickjacking via sandbox */}
      <meta httpEquiv="Content-Security-Policy" content="sandbox allow-forms allow-modals allow-scripts allow-same-origin" />
    </Helmet>
  );
};

/**
 * Security Headers for Login Page
 */
export const LoginSecurityHeaders = () => {
  return (
    <Helmet>
      <title>Login - Jobeefie</title>
      
      {/* Extra strict cache control for login */}
      <meta httpEquiv="Cache-Control" content="no-store, no-cache, must-revalidate, post-check=0, pre-check=0" />
      <meta httpEquiv="Pragma" content="no-cache" />
      <meta httpEquiv="Expires" content="0" />
      
      {/* Prevent login page from being indexed */}
      <meta name="robots" content="noindex, nofollow, noarchive" />
      
      {/* Prevent autocomplete on login forms */}
      <meta name="autocomplete" content="off" />
    </Helmet>
  );
};

/**
 * Security Headers for Dashboard
 */
export const DashboardSecurityHeaders = () => {
  return (
    <Helmet>
      <title>Dashboard - Jobeefie</title>
      
      {/* Strict cache control */}
      <meta httpEquiv="Cache-Control" content="no-store, no-cache, must-revalidate" />
      <meta httpEquiv="Pragma" content="no-cache" />
      
      {/* Prevent indexing */}
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  );
};

/**
 * Disable Right Click Component (Optional - for extra protection)
 */
export const DisableContextMenu = ({ enabled = false }) => {
  useEffect(() => {
    if (!enabled) return;

    const handleContextMenu = (e) => {
      e.preventDefault();
      return false;
    };

    // Disable right-click
    document.addEventListener('contextmenu', handleContextMenu);

    // Disable certain keyboard shortcuts
    const handleKeyDown = (e) => {
      // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
      if (
        e.keyCode === 123 || // F12
        (e.ctrlKey && e.shiftKey && e.keyCode === 73) || // Ctrl+Shift+I
        (e.ctrlKey && e.shiftKey && e.keyCode === 74) || // Ctrl+Shift+J
        (e.ctrlKey && e.keyCode === 85) // Ctrl+U
      ) {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled]);

  return null;
};

/**
 * Anti-Tampering Component
 * Detects if DevTools is open (basic detection)
 */
export const AntiTampering = ({ onDetected }) => {
  useEffect(() => {
    // Basic DevTools detection
    const detectDevTools = () => {
      const threshold = 160;
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;

      if (widthThreshold || heightThreshold) {
        if (onDetected) {
          onDetected();
        } else {
          console.warn('⚠️ Developer tools detected');
        }
      }
    };

    // Check periodically
    const interval = setInterval(detectDevTools, 1000);

    return () => clearInterval(interval);
  }, [onDetected]);

  return null;
};

export default SecurityHeaders;
