import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import ErrorBoundary from "../components/ErrorBoundary";
import useUserLocation from "../hooks/useUserLocation";
import { useParking } from "../context/ParkingContext";

// Kerangka halaman pengunjung
function VisitorLayout() {
  const { pathname } = useLocation();
  const showsDistance = ["/home", "/parking"].some((path) =>
    pathname.startsWith(path),
  );
  const location = useUserLocation(showsDistance);
  const { loaded, loadFailed, reload } = useParking();
  const needsData = !["/privacy", "/guide"].some((path) =>
    pathname.startsWith(path),
  );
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
        {needsData && !loaded ? (
          loadFailed ? (
            <div role="alert" className="card space-y-3">
              <p className="text-sm text-danger">
                Data parkir gagal dimuat. Periksa koneksi internet Anda.
              </p>
              <button type="button" onClick={reload} className="btn btn-neutral">
                Coba lagi
              </button>
            </div>
          ) : (
            <p role="status" className="card text-sm text-muted">
              Memuat data parkir…
            </p>
          )
        ) : (
          <>
            {loaded && loadFailed && (
              <p
                role="alert"
                className="mb-4 rounded-lg border border-orange-ink bg-orange-100 p-3 text-sm font-medium text-orange-ink"
              >
                Gagal memperbarui data. Informasi yang tampil mungkin sudah lama.
              </p>
            )}
            <Outlet context={location} />
          </>
        )}
      </ErrorBoundary>
    </Navbar>
  );
}

export default VisitorLayout;
