import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./pages/Dashboard";
import { DataArsip } from "./pages/DataArsip";
import { DetailArsip } from "./pages/DetailArsip";
import { Laporan } from "./pages/Laporan";
import { Login } from "./pages/Login";
import { MasterLokasi } from "./pages/MasterLokasi";
import { PengajuanArsip } from "./pages/PengajuanArsip";
import { getVerifiedAdminUser } from "./services/authService";
import { supabase } from "./services/supabase";

const pageTitles: Record<string, string> = {
  "/": "Dashboard Inventaris",
  "/arsip": "Data Arsip Inventaris",
  "/master-lokasi": "Master Kategori & Lokasi/Rak",
  "/laporan": "Laporan Rekap Inventaris",
  "/pengajuan-arsip": "Pengajuan Arsip Mahasiswa",
};

function AdminShell({ email }: { email?: string }) {
  const location = useLocation();
  const title = location.pathname.startsWith("/arsip/")
    ? "Detail Arsip Inventaris"
    : pageTitles[location.pathname] || "Panel Admin";

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Navbar title={title} email={email} />
        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/arsip" element={<DataArsip />} />
            <Route path="/arsip/:id" element={<DetailArsip />} />
            <Route path="/master-lokasi" element={<MasterLokasi />} />
            <Route path="/laporan" element={<Laporan />} />
            <Route path="/pengajuan-arsip" element={<PengajuanArsip />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [checking, setChecking] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const checkAdmin = async () => {
      try {
        const user = await getVerifiedAdminUser();
        if (active) setAdminEmail(user?.email ?? null);
      } finally {
        if (active) setChecking(false);
      }
    };

    void checkAdmin();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void checkAdmin();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (checking) {
    return <div className="loading-center">Memeriksa akses Admin...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={adminEmail ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/*"
          element={
            adminEmail ? (
              <AdminShell email={adminEmail} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
