import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import useUserLocation from "../hooks/useUserLocation";

function VisitorLayout() {
  const location = useUserLocation();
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
      label: "Halaman Awal",
      exit: true,
      path: "/",
      end: true,
    },
  ];

  return (
    <div className="min-h-dvh bg-paper">
      <Navbar title="Parkir USU" items={navigation} />

      <main className="mx-auto w-full max-w-7xl px-4 py-5 pb-24 sm:px-6 md:pb-8">
        <Outlet context={location} />
      </main>
    </div>
  );
}

export default VisitorLayout;
