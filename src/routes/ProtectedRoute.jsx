import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRole, loginPath }) {
  const { user, isAuthenticated } = useAuth();

  // Jika belum login
  if (!isAuthenticated) {
    return <Navigate to={loginPath} replace />;
  }

  // Jika role tidak sesuai
  if (user.role !== allowedRole) {
    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (user.role === "officer") {
      return <Navigate to="/officer/dashboard" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;