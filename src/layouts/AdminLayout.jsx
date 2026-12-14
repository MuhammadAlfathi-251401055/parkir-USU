import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import ErrorBoundary from "../components/ErrorBoundary";
import { useAuth } from "../context/AuthContext";

function AdminLayout() {
  const { isSuperAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navigation = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      end: true,
    },
    {
      label: "Lokasi",
      path: "/admin/parking",
    },
    {
      label: "Akun",
      path: "/admin/users",
    },
    {
      label: "Pesan",
      path: "/admin/messages",
    },
    ...(isSuperAdmin ? [{ label: "Log", path: "/admin/activity" }] : []),
    {
      label: "Keluar",
      exit: true,
      onClick: handleLogout,
    },
  ];

  return (
    <Navbar title={isSuperAdmin ? "Super Admin" : "Admin"} items={navigation}>
      <ErrorBoundary key={pathname}>
        <Outlet />
      </ErrorBoundary>
    </Navbar>
  );
}

export default AdminLayout;
