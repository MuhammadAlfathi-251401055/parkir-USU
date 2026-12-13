import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

function VisitorLayout() {
  const navigation = [
    {
      label: "Beranda",
      path: "/home",
      end: true,
    },
    {
      label: "Lokasi",
      path: "/parking",
    },
    {
      label: "Panduan",
      path: "/guide",
    },
    {
      label: "Login",
      path: "/",
      end: true,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        title="Parkir USU"
        items={navigation}
      />

      <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-5 pb-24 sm:px-6 md:pb-8">
        <Outlet />
      </main>
    </div>
  );
}

export default VisitorLayout;