import { Outlet, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  const navigation = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      end: true,
    },
    {
      label: "Keluar",
      onClick: handleLogout,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Admin" items={navigation} />

      <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-5 pb-24 sm:px-6 md:pb-8">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;