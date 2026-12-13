import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import VisitorLayout from "../layouts/VisitorLayout";
import OfficerLayout from "../layouts/OfficerLayout";
import AdminLayout from "../layouts/AdminLayout";

import ProtectedRoute from "./ProtectedRoute";

// Halaman Utama
import Welcome from "../pages/Welcome";
import Login from "../pages/Login";

// Halaman Pengunjung
import Home from "../pages/visitor/Home";
import AccessGuide from "../pages/visitor/AccessGuide";
import ParkingMap from "../pages/visitor/ParkingMap";
import ParkingList from "../pages/visitor/ParkingList";
import ParkingDetail from "../pages/visitor/ParkingDetail";

// Dashboard Petugas dan Admin
import OfficerDashboard from "../pages/officer/OfficerDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* HALAMAN SAMBUTAN */}
        <Route path="/" element={<Welcome />} />

        {/* LOGIN PETUGAS DAN ADMIN */}
        <Route path="/login" element={<Login />} />

        {/* HALAMAN PENGUNJUNG */}
        <Route element={<VisitorLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/guide" element={<AccessGuide />} />
          <Route path="/parking/map" element={<ParkingMap />} />
          <Route path="/parking" element={<ParkingList />} />
          <Route
            path="/parking/:id"
            element={<ParkingDetail />}
          />
        </Route>

        {/* DASHBOARD PETUGAS */}
        <Route
          element={
            <ProtectedRoute
              allowedRole="officer"
              loginPath="/login"
            />
          }
        >
          <Route element={<OfficerLayout />}>
            <Route
              path="/officer/dashboard"
              element={<OfficerDashboard />}
            />
          </Route>
        </Route>

        {/* DASHBOARD ADMIN */}
        <Route
          element={
            <ProtectedRoute
              allowedRole="admin"
              loginPath="/login"
            />
          }
        >
          <Route element={<AdminLayout />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />
          </Route>
        </Route>

        {/* HALAMAN TIDAK DITEMUKAN */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;