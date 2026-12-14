import { Outlet, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useParking } from "../context/ParkingContext";

function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const openReports = useParking().reports.filter(
    (report) => !report.done,
  ).length;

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
      label: openReports ? `Pesan (${openReports})` : "Pesan",
      path: "/admin/messages",
    },
    {
      label: "Keluar",
      exit: true,
      onClick: handleLogout,
    },
  ];

  return (
    <div className="min-h-dvh bg-paper">
      <Navbar title="Admin" items={navigation} />

      <main className="mx-auto w-full max-w-7xl px-4 py-5 pb-24 sm:px-6 md:pb-8">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
