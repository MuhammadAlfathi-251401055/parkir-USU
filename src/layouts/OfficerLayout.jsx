import { useNavigate, Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import ErrorBoundary from "../components/ErrorBoundary";
import { useAuth } from "../context/AuthContext";

function OfficerLayout() {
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
      label: "Pesan",
      path: "/officer/messages",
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

export default OfficerLayout;
