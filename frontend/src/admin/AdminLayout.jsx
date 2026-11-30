// Sidebar + the logged-in check for every admin page except Login.
//
// The browser can't read the httpOnly login cookie, so the only way to
// know "am I logged in?" is to ask the server: GET /api/admin/me.

import { useCallback, useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import logo from "../assets/anmol-logo.png";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [admin, setAdmin] = useState(null);
  const [summary, setSummary] = useState({ newOrders: 0, newEnquiries: 0 });

  const toLogin = useCallback(() => {
    navigate("/admin/login", { replace: true, state: { from: location.pathname + location.search } });
  }, [navigate, location.pathname, location.search]);

  // Pages call this with any error. A 401 means the login expired (or the
  // password was reset): go to the login page. Anything else: show it.
  const handleError = useCallback(
    (err) => {
      if (err?.status === 401) {
        toLogin();
        return "";
      }
      return err?.message || "Something went wrong";
    },
    [toLogin]
  );

  const refreshSummary = useCallback(() => {
    api.get("/admin/summary").then(setSummary).catch(() => {});
  }, []);

  useEffect(() => {
    api
      .get("/admin/me")
      .then((d) => {
        setAdmin(d.admin);
        refreshSummary();
      })
      .catch(toLogin);
    // Only on first load; pages handle expiry later via handleError.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function logout() {
    await api.post("/admin/logout").catch(() => {});
    navigate("/admin/login", { replace: true });
  }

  if (!admin) return <div className="ad-loading">Loading…</div>;

  return (
    <div className="ad-shell">
      <nav className="ad-nav" aria-label="Admin">
        <div className="ad-brand">
          <img src={logo} alt="" />
          <div>
            <p className="ad-brand-name">ANMOL EGG</p>
            <p className="ad-brand-tag">ADMIN</p>
          </div>
        </div>

        <div className="ad-nav-links">
          <NavLink to="/admin/orders" className="ad-nav-link">
            Orders
            {summary.newOrders > 0 && <span className="ad-badge">{summary.newOrders} new</span>}
          </NavLink>
          <NavLink to="/admin/enquiries" className="ad-nav-link">
            Enquiries
            {summary.newEnquiries > 0 && <span className="ad-badge">{summary.newEnquiries} new</span>}
          </NavLink>
          <NavLink to="/admin/products" className="ad-nav-link">
            Products
          </NavLink>
        </div>

        <div className="ad-nav-foot">
          <a href="/" target="_blank" rel="noreferrer">
            View website ↗
          </a>
          <button type="button" onClick={logout}>
            Log out
          </button>
        </div>
      </nav>

      <main className="ad-main">
        <Outlet context={{ admin, handleError, refreshSummary }} />
      </main>
    </div>
  );
}
