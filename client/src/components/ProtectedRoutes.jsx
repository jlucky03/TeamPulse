import { Navigate, useLocation } from 'react-router-dom';

/**
 * Wraps routes that require Admin-only access.
 * Expects user/role from context or storage; redirects non-admins to home or login.
 */
export default function ProtectedRoutes({ children, requireAdmin = false, user = null }) {
  const location = useLocation();

  // Resolve user from prop or localStorage (e.g. decoded token or stored user)
  const currentUser = user ?? (() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && currentUser.role !== 'Admin') {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return children;
}
