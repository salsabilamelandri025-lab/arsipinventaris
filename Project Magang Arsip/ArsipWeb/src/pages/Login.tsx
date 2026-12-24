
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { APP_CONFIG } from "../constants/config";
import { signInAdmin } from "../services/authService";

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      setError("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await signInAdmin(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sip-login-page">
      <div className="sip-login-card">
        <div className="sip-login-logo">
          <svg
            viewBox="0 0 64 64"
            width="48"
            height="48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M32 6L53 14V29C53 43 44 53 32 59C20 53 11 43 11 29V14L32 6Z"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M21 32L28 39L43 23"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="sip-login-brand">SIPARSIP</div>

        <h1>Masuk ke Sistem</h1>

        <p className="sip-login-subtitle">
          {APP_CONFIG.appSubtitle}
        </p>

        <div className="sip-login-admin-label">
          <span className="sip-login-admin-icon">A</span>
          <div>
            <strong>Login Administrator</strong>
            <span>Panel Pengelolaan Arsip</span>
          </div>
        </div>

        {error ? (
          <div className="sip-login-error" role="alert">
            {error}
          </div>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)}>
          <label className="sip-login-field">
            <span>Email Admin</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin.arsip@unimus.ac.id"
              autoComplete="username"
              required
            />
          </label>

          <label className="sip-login-field">
            <span>Kata Sandi / Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              autoComplete="current-password"
              required
            />
          </label>

          <button
            type="submit"
            className="sip-login-button"
            disabled={loading}
          >
            {loading ? "Memverifikasi..." : "MASUK"}
          </button>
        </form>

        <p className="sip-login-footer">
          SIPARSIP · Universitas Muhammadiyah Semarang
        </p>
      </div>
    </div>
  );
}
