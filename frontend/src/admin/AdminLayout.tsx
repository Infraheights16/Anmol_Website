// Sidebar + the logged-in check for every admin page except Login.
//
// The browser can't read the httpOnly login cookie, so the only way to
// know "am I logged in?" is to ask the server: GET /api/admin/me.
//
// Sidebar: on a computer it can collapse to a thin strip of icons (the
// choice is remembered in localStorage). On a phone it's a top bar with a
// menu button that opens and closes the links.

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api, ApiError } from "../api/client";
import logo from "../assets/anmol-logo.webp";
import type { Admin } from "../types/api";

const COLLAPSED_KEY = "anmol_admin_nav_collapsed";

/** GET /api/admin/summary: the "N new" badges in the sidebar. */
interface Summary {
  newOrders: number;
  newEnquiries: number;
}

/** What every admin page gets from useOutletContext<AdminOutletContext>(). */
export interface AdminOutletContext {
  admin: Admin;
  /** Turns any caught error into words to show ("" after a 401: we're leaving for the login page). */
  handleError: (err: unknown) => string;
  refreshSummary: () => void;
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [summary, setSummary] = useState<Summary>({ newOrders: 0, newEnquiries: 0 });
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === "1");
  const [menuOpen, setMenuOpen] = useState(false); // phone only

  function toggleCollapsed() {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSED_KEY, c ? "0" : "1");
      return !c;
    });
  }

  const toLogin = useCallback(() => {
    navigate("/admin/login", { replace: true, state: { from: location.pathname + location.search } });
  }, [navigate, location.pathname, location.search]);

  // Pages call this with any error. A 401 means the login expired (or the
  // password was reset): go to the login page. Anything else: show it.
  const handleError = useCallback(
    (err: unknown): string => {
      if (err instanceof ApiError && err.status === 401) {
        toLogin();
        return "";
      }
      return (err instanceof Error && err.message) || "Something went wrong";
    },
    [toLogin]
  );

  const refreshSummary = useCallback(() => {
    api.get<Summary>("/admin/summary").then(setSummary).catch(() => {});
  }, []);

  useEffect(() => {
    api
      .get<{ admin: Admin }>("/admin/me")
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

  if (!admin) return <div className="anm-loading">Loading…</div>;

  const links = [
    { to: "/admin/dashboard", label: "Dashboard", icon: <IconChart />, count: 0 },
    { to: "/admin/orders", label: "Orders", icon: <IconBag />, count: summary.newOrders, gold: true },
    { to: "/admin/customers", label: "Customers", icon: <IconPeople />, count: 0 },
    { to: "/admin/enquiries", label: "Enquiries", icon: <IconChat />, count: summary.newEnquiries },
    { to: "/admin/products", label: "Products", icon: <IconEgg />, count: 0 },
    { to: "/admin/settings", label: "Settings", icon: <IconSliders />, count: 0 },
  ];

  return (
    <div className={`anm-shell${collapsed ? " is-collapsed" : ""}`}>
      <nav className={`anm-nav${menuOpen ? " is-open" : ""}`} aria-label="Admin">
        <div className="anm-nav-top">
          <div className="anm-brand">
            <img src={logo} alt="" />
            <div className="anm-nav-text">
              <p className="anm-brand-name">ANMOL EGG</p>
              <p className="anm-brand-tag">ADMIN</p>
            </div>
          </div>
          {/* Phone: open / close the menu */}
          <button
            type="button"
            className="anm-menu-btn"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <IconClose /> : <IconMenu />}
            {!menuOpen && summary.newOrders + summary.newEnquiries > 0 && <span className="anm-dot-badge" />}
          </button>
        </div>

        <div className="anm-nav-links">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className="anm-nav-link"
              title={collapsed ? l.label : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <span className="anm-nav-icon">
                {l.icon}
                {l.count > 0 && <span className="anm-dot-badge anm-dot-badge--icon" />}
              </span>
              <span className="anm-nav-text anm-nav-label">{l.label}</span>
              {l.count > 0 && <span className={`anm-badge anm-nav-text${l.gold ? " anm-badge--gold" : ""}`}>{l.count} new</span>}
            </NavLink>
          ))}
        </div>

        <div className="anm-nav-foot">
          <a href="/" target="_blank" rel="noreferrer" title={collapsed ? "View website" : undefined}>
            <span className="anm-nav-icon">
              <IconExternal />
            </span>
            <span className="anm-nav-text">View website ↗</span>
          </a>
          <button type="button" onClick={logout} title={collapsed ? "Log out" : undefined}>
            <span className="anm-nav-icon">
              <IconLogout />
            </span>
            <span className="anm-nav-text">Log out</span>
          </button>
          {/* Computer: collapse / expand the sidebar */}
          <button
            type="button"
            className="anm-collapse-btn"
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : undefined}
            onClick={toggleCollapsed}
          >
            <span className="anm-nav-icon">
              <IconChevron />
            </span>
            <span className="anm-nav-text">Collapse</span>
          </button>
        </div>
      </nav>

      <main className="anm-main">
        <Outlet context={{ admin, handleError, refreshSummary } satisfies AdminOutletContext} />
      </main>
    </div>
  );
}

// Simple line icons (inline SVG, coloured by the text colour).
const Svg = ({ children }: { children: ReactNode }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);
const IconChart = () => (
  <Svg>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </Svg>
);
const IconBag = () => (
  <Svg>
    <path d="M3 7h18l-2 12H5z" />
    <path d="M8 7a4 4 0 0 1 8 0" />
  </Svg>
);
const IconPeople = () => (
  <Svg>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
    <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.2A6.5 6.5 0 0 1 21.5 20" />
  </Svg>
);
const IconChat = () => (
  <Svg>
    <path d="M4 5h16v11H8l-4 4z" />
  </Svg>
);
const IconEgg = () => (
  <Svg>
    <ellipse cx="12" cy="13" rx="6.5" ry="8" />
  </Svg>
);
const IconSliders = () => (
  <Svg>
    <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
    <circle cx="15" cy="6" r="2" />
    <circle cx="9" cy="12" r="2" />
    <circle cx="17" cy="18" r="2" />
  </Svg>
);
const IconExternal = () => (
  <Svg>
    <path d="M14 4h6v6" />
    <path d="M20 4l-9 9" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </Svg>
);
const IconLogout = () => (
  <Svg>
    <path d="M9 20H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h4" />
    <path d="M16 16l4-4-4-4" />
    <path d="M20 12H9" />
  </Svg>
);
const IconChevron = () => (
  <Svg>
    <path d="M15 6l-6 6 6 6" />
  </Svg>
);
const IconMenu = () => (
  <Svg>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
);
const IconClose = () => (
  <Svg>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);
