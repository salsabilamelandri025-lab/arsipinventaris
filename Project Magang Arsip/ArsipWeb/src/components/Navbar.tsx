import { LogOut, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { signOutAdmin } from "../services/authService";

type NavbarProps = {
  title: string;
  email?: string;
};

export function Navbar({ title, email }: NavbarProps) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOutAdmin();
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar no-print">
      <div>
        <h1 className="navbar-title">{title}</h1>
      </div>

      <div className="navbar-actions">
        <div className="admin-chip">
          <ShieldCheck size={16} />
          <span>{email || "Admin"}</span>
        </div>
        <button className="btn btn-outline-danger" onClick={() => void handleLogout()}>
          <LogOut size={16} />
          <span>Keluar</span>
        </button>
      </div>
    </header>
  );
}
