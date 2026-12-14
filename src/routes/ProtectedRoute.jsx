import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRole, loginPath, superOnly = false }) {
  const { user, isAuthenticated, isSuperAdmin } = useAuth();

  // Belum login
  if (!isAuthenticated) {
    return <Navigate to={loginPath} replace />;
  }

  // Role tidak sesuai
  if (user.role !== allowedRole) {
    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (user.role === "officer") {
      return <Navigate to="/officer/dashboard" replace />;
    }

    return <Navigate to="/" replace />;
  }

  // Halaman khusus Super Admin
  if (superOnly && !isSuperAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
