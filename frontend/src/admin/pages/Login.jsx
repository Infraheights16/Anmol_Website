import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import logo from "../../assets/anmol-logo.webp";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      // The server answers with a Set-Cookie header; the browser stores the
      // cookie and sends it with every later /api/admin request by itself.
      await api.post("/admin/login", { email, password });
      navigate(location.state?.from || "/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      setPassword("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ad-login-page">
      <div className="ad-login-card">
        <div className="ad-login-side">
          <div className="ad-brand">
            <img src={logo} alt="Anmol Egg logo" className="ad-login-logo" />
            <div>
              <p className="ad-brand-name ad-brand-name--lg">ANMOL EGG</p>
              <p className="ad-brand-tag">ADMIN</p>
            </div>
          </div>
          <div>
            <h1>Orders, enquiries and stock in one place.</h1>
            <p>For the Anmol team only. Customers never see this page.</p>
          </div>
          <p className="ad-login-motto">Aashirwad Apka, Zimmedari Hamari.</p>
        </div>

        <form className="ad-login-form" onSubmit={submit}>
          <div>
            <h2>Log in</h2>
            <p className="ad-muted">Use the admin email and password.</p>
          </div>

          {error && (
            <p role="alert" className="ad-alert">
              {error}
            </p>
          )}

          <div className="ad-field">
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

          <div className="ad-field">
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

          <button type="submit" className="ad-btn ad-btn--primary ad-btn--tall" disabled={busy}>
            {busy ? "LOGGING IN…" : "LOG IN"}
          </button>

          <p className="ad-small">Forgot the password? Ask your developer to reset it.</p>
          <p className="ad-small ad-small--faint">After 5 wrong tries the login pauses for 15 minutes.</p>
        </form>
      </div>
    </div>
  );
}
