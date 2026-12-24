import { NavLink } from "react-router-dom";
import {
  Archive,
  FileBarChart2,
  FolderKanban,
  LayoutDashboard,
  ClipboardList,
} from "lucide-react";
import { APP_CONFIG } from "../constants/config";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/arsip", label: "Data Arsip", icon: Archive },
  { to: "/pengajuan-arsip", label: "Pengajuan Arsip", icon: ClipboardList },
  { to: "/master-lokasi", label: "Kategori & Lokasi", icon: FolderKanban },
  { to: "/laporan", label: "Laporan Inventaris", icon: FileBarChart2 },
];

export function Sidebar() {
  return (
    <aside className="sidebar no-print">
      <div className="sidebar-brand">
        <div className="brand-mark">A</div>
        <div>
          <div className="brand-title">{APP_CONFIG.appName}</div>
          <div className="brand-subtitle">Web Admin</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "nav-item-active" : ""}`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>Fokus: Pengarsipan Inventaris</p>
        <p className="muted">Akses terbatas hanya untuk Admin</p>
      </div>
    </aside>
  );
}
