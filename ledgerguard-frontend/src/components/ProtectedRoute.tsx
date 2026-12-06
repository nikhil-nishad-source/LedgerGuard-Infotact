import { Navigate, Outlet } from 'react-router-dom';

interface ProtectedRouteProps {
  requireSuperAdmin?: boolean;
}

const ProtectedRoute = ({ requireSuperAdmin = false }: ProtectedRouteProps) => {
  const userInfoStr = sessionStorage.getItem('userInfo');

  // 1. Agar user login nahi hai, toh login page par bhej do
  if (!userInfoStr) {
    return <Navigate to="/login" replace />;
  }

  try {
    const userInfo = JSON.parse(userInfoStr);

    // Validate structure
    if (!userInfo || typeof userInfo.token !== 'string' || !userInfo.token) {
      sessionStorage.removeItem('userInfo');
      return <Navigate to="/login" replace />;
    }

    if (requireSuperAdmin && userInfo.role !== 'superadmin') {
      return <Navigate to="/dashboard" replace />;
    }

    if (!requireSuperAdmin && userInfo.role === 'superadmin') {
      return <Navigate to="/admin" replace />;
    }

    return <Outlet />;
  } catch {
    sessionStorage.removeItem('userInfo');
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;