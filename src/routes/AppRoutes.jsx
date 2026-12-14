import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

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
import ParkingList from "../pages/visitor/ParkingList";
import ParkingDetail from "../pages/visitor/ParkingDetail";
import Recommendation from "../pages/visitor/Recommendation";
import Support from "../pages/visitor/Support";
import Privacy from "../pages/visitor/Privacy";

// Dashboard Petugas dan Admin
import OfficerDashboard from "../pages/officer/OfficerDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminParking from "../pages/admin/AdminParking";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminMessages from "../pages/admin/AdminMessages";
import AdminActivity from "../pages/admin/AdminActivity";
import OfficerMessages from "../pages/officer/OfficerMessages";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman sambutan */}
        <Route path="/" element={<Welcome />} />

        {/* Login petugas dan admin */}
        <Route path="/login" element={<Login />} />

        {/* Halaman pengunjung */}
        <Route element={<VisitorLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/guide" element={<AccessGuide />} />
          <Route path="/parking" element={<ParkingList />} />
          <Route path="/parking/:id" element={<ParkingDetail />} />
          <Route path="/recommend" element={<Recommendation />} />
          <Route path="/support" element={<Support />} />
          <Route path="/privacy" element={<Privacy />} />
        </Route>

        {/* Dashboard petugas */}
        <Route
          element={<ProtectedRoute allowedRole="officer" loginPath="/login" />}
        >
          <Route element={<OfficerLayout />}>
            <Route path="/officer/dashboard" element={<OfficerDashboard />} />
            <Route path="/officer/messages" element={<OfficerMessages />} />
          </Route>
        </Route>

        {/* Dashboard admin */}
        <Route
          element={<ProtectedRoute allowedRole="admin" loginPath="/login" />}
        >
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/parking" element={<AdminParking />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/messages" element={<AdminMessages />} />
          </Route>
        </Route>

        {/* Khusus Super Admin */}
        <Route
          element={
            <ProtectedRoute allowedRole="admin" loginPath="/login" superOnly />
          }
        >
          <Route element={<AdminLayout />}>
            <Route path="/admin/activity" element={<AdminActivity />} />
          </Route>
        </Route>

        {/* Halaman tidak ditemukan */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
