import { useNavigate, Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function OfficerLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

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
      label: "Keluar",
      exit: true,
      onClick: handleLogout,
    },
  ];

  return (
    <div className="min-h-dvh bg-paper">
      <Navbar title="Petugas" items={navigation} />

      <main className="mx-auto w-full max-w-7xl px-4 py-5 pb-24 sm:px-6 md:pb-8">
        <Outlet />
      </main>
    </div>
  );
}

export default OfficerLayout;
