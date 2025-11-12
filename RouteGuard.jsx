/**
 * Route Guard Component
 * Implements access control and route protection
 */

import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { secureStorage } from '@/utils/security';

/**
 * Protected Route Component
 * Requires authentication
 */
export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    try {
      // Check if user is authenticated
      const token = secureStorage.getItem('token');
      const user = secureStorage.getItem('user');

      if (!token || !user) {
        setIsAuthenticated(false);
        setChecking(false);
        return;
      }

      setIsAuthenticated(true);

      // Check role-based access
      if (allowedRoles.length === 0) {
        // No role restriction
        setHasAccess(true);
      } else {
        // Check if user role is allowed
        const userRole = user.role || user.userRole;
        
        // Special handling for employees (dual access)
        if (userRole === 'employee') {
          // Employees have access if route allows student OR recruiter
          setHasAccess(
            allowedRoles.includes('employee') ||
            allowedRoles.includes('student') ||
            allowedRoles.includes('recruiter')
          );
        } else {
          setHasAccess(allowedRoles.includes(userRole));
        }
      }

      setChecking(false);
    } catch (error) {
      console.error('Auth check error:', error);
      setIsAuthenticated(false);
      setChecking(false);
    }
  };

  // Show loading while checking
  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Show access denied if no permission
  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-6">
            You don't have permission to access this page.
          </p>
          <button
            onClick={() => window.history.back()}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Render protected content
  return children;
};

/**
 * Guest Route Component
 * Only accessible when NOT authenticated (login, signup pages)
 */
export const GuestRoute = ({ children }) => {
  const token = secureStorage.getItem('token');
  const user = secureStorage.getItem('user');

  // Redirect to dashboard if already authenticated
  if (token && user) {
    const role = user.role || user.userRole;
    
    // Redirect based on role
    switch (role) {
      case 'student':
        return <Navigate to="/student/dashboard" replace />;
      case 'recruiter':
        return <Navigate to="/recruiter/dashboard" replace />;
      case 'employee':
        return <Navigate to="/recruiter/dashboard" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  // Render guest content
  return children;
};

/**
 * Role Check Hook
 * Check if current user has specific role
 */
export const useRoleCheck = (requiredRole) => {
  const [hasRole, setHasRole] = useState(false);

  useEffect(() => {
    const user = secureStorage.getItem('user');
    if (user) {
      const userRole = user.role || user.userRole;
      
      // Special handling for employees
      if (userRole === 'employee') {
        setHasRole(
          requiredRole === 'employee' ||
          requiredRole === 'student' ||
          requiredRole === 'recruiter'
        );
      } else {
        setHasRole(userRole === requiredRole);
      }
    }
  }, [requiredRole]);

  return hasRole;
};

/**
 * Permission Check Hook
 * Check if user has specific permission
 */
export const usePermission = (permission) => {
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    const user = secureStorage.getItem('user');
    if (user && user.permissions) {
      setHasPermission(user.permissions.includes(permission));
    }
  }, [permission]);

  return hasPermission;
};

/**
 * Admin Check Component
 * Only renders children if user is admin/recruiter
 */
export const AdminOnly = ({ children }) => {
  const user = secureStorage.getItem('user');
  const userRole = user?.role || user?.userRole;

  if (!user || (userRole !== 'recruiter' && userRole !== 'employee')) {
    return null;
  }

  return children;
};

/**
 * Feature Flag Component
 * Conditionally render based on feature flag
 */
export const FeatureFlag = ({ flag, children, fallback = null }) => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Check if feature is enabled
    // This could be from env variables or API
    const features = import.meta.env.VITE_FEATURE_FLAGS?.split(',') || [];
    setEnabled(features.includes(flag));
  }, [flag]);

  return enabled ? children : fallback;
};

export default ProtectedRoute;
