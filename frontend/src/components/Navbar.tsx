import { useEffect, useRef, useState } from "react";
import logo from "../assets/anmol-logo.webp";
import "../styles/Navbar.css";
import { NavLink, useNavigate } from "react-router-dom";
import { topIfSamePage } from "../utils/scroll";
import { useCart } from "../context/CartContext";
import { useContact } from "../hooks/useSettings";
import { useDismiss } from "../hooks/useDismiss";
import { NavAccountDrawer, NavAccountMenu } from "./NavAccount";

const navItems = [
  {
    name: "HOME",
    path: "/",
  },
  {
    name: "OUR STORY",
    path: "/our-story",
  },
  {
    name: "OUR PROCESS",
    path: "/our-process",
  },
  {
    name: "OUR PRODUCTS",
    path: "/our-products",
  },
  {
    name: "THE YOLK REPORT",
    path: "/the-yolk-report",
  },
  {
    name: "CONTACT",
    path: "/contact",
  },
];

function Navbar() {
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const contact = useContact();
  const headerRef = useRef<HTMLElement>(null);

  /* Mobile drawer. Hidden entirely above 900px via CSS, so this state
     has no effect on the desktop navbar. */
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  // Escape or a tap outside the header closes the phone menu.
  useDismiss(headerRef, menuOpen, closeMenu);

  /* The header is position:fixed, so pages need to know exactly how tall it
     is to offset their scroll container. Measure it instead of hard-coding
     a number that drifts every time the logo or padding changes. */
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const apply = () =>
      document.documentElement.style.setProperty(
        "--nav-h",
        `${el.offsetHeight}px`
      );

    apply();

    const observer = new ResizeObserver(apply);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);


  return (
    <header className="header-wrapper" ref={headerRef}>
      {/* Top Dark Green Bar */}
      <div className="top-bar">
        <div className="top-bar-left">
          <span className="top-item">
            {/* Wheat / Leaf Icon */}
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.12 2 7 0 6-4 11-10 11z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
            FARM FRESH EGGS
          </span>
          <span className="separator">|</span>

          <span className="top-item">
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.12 2 7 0 6-4 11-10 11z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
            PURE &amp; NATURAL
          </span>
          <span className="separator">|</span>

          <span className="top-item">
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.12 2 7 0 6-4 11-10 11z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
            ETHICALLY FARMED
          </span>
        </div>

        <div className="top-bar-right">
          {/* Location Pin Icon */}
          <span className="top-item">
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            Aashirwad Farm, Local Area, India
          </span>
          <span className="separator">|</span>

          {/* Phone Icon */}
          <span className="top-item">
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
            </svg>
            {contact.phone}
          </span>
          <span className="separator">|</span>

          {/* Social Icons */}
          <span className="top-item social-item">
            Follow us:
            {/* Instagram Icon */}
            <a href="#instagram" aria-label="Instagram">
              <svg className="icon social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
              </svg>
            </a>
            {/* Facebook Icon */}
            <a href="#facebook" aria-label="Facebook">
              <svg className="icon social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
          </span>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="main-navbar">
        <img src={logo} alt="Anmol Egg Logo" className="logo" />

        <ul
          id="primary-nav"
          className={menuOpen ? "nav-links is-open" : "nav-links"}
        >
        {navItems.map((item) => (
            <li key={item.name}>
            <NavLink
                to={item.path}
                className={({ isActive }) => (isActive ? "active" : "")}
                onClick={() => {
                  setMenuOpen(false);
                  topIfSamePage(item.path); // already on this page: back to its top
                }}
            >
                {item.name}
            </NavLink>
            </li>
        ))}
        {/* Sign in / My Orders / Sign out - phone menu only */}
        <NavAccountDrawer onDone={closeMenu} />
        </ul>

        <div className="nav-buttons">
          {/* Desktop only - the phone menu has its own rows above */}
          <NavAccountMenu />
          <button className="buy-btn" onClick={() => { setMenuOpen(false); navigate("/cart"); }}>
            BUY ANMOL
            {/* Cart Outline Icon */}
            <svg className="cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>

            {totalItems > 0 && (
              <span className="cart-count">{totalItems}</span>
            )}
          </button>
        </div>

        {/* Mobile only - hidden above 900px in Navbar.css */}
        <button
          type="button"
          className={menuOpen ? "nav-toggle is-open" : "nav-toggle"}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="nav-toggle-bar" />
          <span className="nav-toggle-bar" />
          <span className="nav-toggle-bar" />
        </button>
      </nav>
    </header>
  );
}

export default Navbar;
