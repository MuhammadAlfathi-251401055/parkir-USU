import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import ErrorBoundary from "../components/ErrorBoundary";
import useUserLocation from "../hooks/useUserLocation";

function VisitorLayout() {
  const { pathname } = useLocation();
  const showsDistance = ["/home", "/parking", "/guide"].some((path) =>
    pathname.startsWith(path),
  );
  const location = useUserLocation(showsDistance);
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
      label: "Terdekat",
      path: "/recommend",
    },
    {
      label: "Bantuan",
      path: "/support",
    },
    {
      label: "Panduan",
      path: "/guide",
    },
    {
      label: "Privasi",
      path: "/privacy",
      aside: true,
    },
    {
      label: "Halaman Awal",
      exit: true,
      path: "/",
      end: true,
    },
  ];

  return (
    <Navbar title="Parkir USU" items={navigation}>
      <ErrorBoundary key={pathname}>
        <Outlet context={location} />
      </ErrorBoundary>
    </Navbar>
  );
}

export default VisitorLayout;
