import { useNavigate, Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import ErrorBoundary from "../components/ErrorBoundary";
import { useAuth } from "../context/AuthContext";
import {
  NotificationProvider,
  useNotifications,
} from "../context/NotificationContext";

// Menu petugas dengan jumlah notifikasi
function OfficerShell() {
  const { items } = useNotifications();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navigation = [
    {
      label: "Dashboard",
      path: "/officer/dashboard",
      end: true,
    },
    {
      label: "Notifikasi",
      path: "/officer/notifications",
      badge: items.length,
    },
    {
      label: "Akun",
      path: "/officer/account",
    },
    {
      label: "Keluar",
      exit: true,
      onClick: handleLogout,
    },
  ];

  return (
    <Navbar title="Petugas" items={navigation}>
      <ErrorBoundary key={pathname}>
        <Outlet />
      </ErrorBoundary>
    </Navbar>
  );
}

function OfficerLayout() {
  return (
    <NotificationProvider>
      <OfficerShell />
    </NotificationProvider>
  );
}

export default OfficerLayout;
