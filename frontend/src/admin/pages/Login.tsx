import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import logo from "../../assets/anmol-logo.webp";
import type { Admin } from "../../types/api";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      // The server answers with a Set-Cookie header; the browser stores the
      // cookie and sends it with every later /api/admin request by itself.
      await api.post<{ admin: Admin }>("/admin/login", { email, password });
      // AdminLayout sends us here with { from: "/admin/orders?..." } in the state.
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from || "/admin/dashboard", { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setPassword("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="anm-login-page">
      <div className="anm-login-card">
        <div className="anm-login-side">
          <div className="anm-brand">
            <img src={logo} alt="Anmol Egg logo" className="anm-login-logo" />
            <div>
              <p className="anm-brand-name anm-brand-name--lg">ANMOL EGG</p>
              <p className="anm-brand-tag">ADMIN</p>
            </div>
          </div>
          <div>
            <h1>Orders, enquiries and stock in one place.</h1>
            <p>For the Anmol team only. Customers never see this page.</p>
          </div>
          <p className="anm-login-motto">Aashirwad Apka, Zimmedari Hamari.</p>
        </div>

        <form className="anm-login-form" onSubmit={submit}>
          <div>
            <h2>Log in</h2>
            <p className="anm-muted">Use the admin email and password.</p>
          </div>

          {error && (
            <p role="alert" className="anm-alert">
              {error}
            </p>
          )}

          <div className="anm-field">
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="anm-field">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="anm-btn anm-btn--primary anm-btn--tall" disabled={busy}>
            {busy ? "LOGGING IN…" : "LOG IN"}
          </button>

          <p className="anm-small">Forgot the password? Ask your developer to reset it.</p>
          <p className="anm-small anm-small--faint">After 5 wrong tries the login pauses for 15 minutes.</p>
        </form>
      </div>
    </div>
  );
}
