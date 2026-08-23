import "../styles/Footer.css";
import { NavLink } from "react-router-dom";
import logo from "../assets/ANMOL LOGO.png";

const QUICK_LINKS = [
  [
    { name: "Home", path: "/" },
    { name: "Our Story", path: "/our-story" },
    { name: "Our Process", path: "/our-process" },
    { name: "Our Products", path: "/our-products" },
  ],
  [
    { name: "The Yolk Report", path: "/the-yolk-report" },
    { name: "For Partners", path: "/for-partners" },
    { name: "Contact", path: "/contact" },
  ],
];

const Leaf = () => (
  <svg viewBox="0 0 24 24" className="ft-leaf" aria-hidden="true">
    <path
      d="M21 3C13 3 5 6 5 13c0 4 3 7 7 7 7 0 9-8 9-17Z"
      fill="currentColor"
      stroke="none"
    />
    <path
      d="M4 21c3-5 7-9 13-12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

function Footer() {
  return (
    <footer className="site-footer">

      {/* ---------- BRAND ---------- */}
      <div className="ft-brand">
        <img src={logo} alt="Anmol Egg" />
      </div>

      {/* ---------- QUICK LINKS ---------- */}
      <nav className="ft-col ft-links">
        <h4>QUICK LINKS</h4>

        <div className="ft-link-cols">
          {QUICK_LINKS.map((col, i) => (
            <ul key={i}>
              {col.map((l) => (
                <li key={l.name}>
                  <NavLink to={l.path}>{l.name}</NavLink>
                </li>
              ))}
            </ul>
          ))}
        </div>

        <Leaf />
      </nav>

      {/* ---------- PROMISE ---------- */}
      <div className="ft-col ft-promise">
        <h4>OUR PROMISE</h4>

        <p>
          Farm fresh. Natural feed.
          <br />
          Ethical farming. Pure goodness.
          <br />
          Delivered with care.
        </p>

        <Leaf />
      </div>

      {/* ---------- FARM LINE ART ---------- */}
      <svg viewBox="0 0 320 130" className="ft-art" aria-hidden="true">
        {/* rolling hills */}
        <path d="M0 46c34-12 62-12 96 0s62 12 96 0 62-12 128 2" />
        <path d="M0 56c40-10 70-8 104 2" />

        {/* barn */}
        <path d="M214 96V60l24-14 24 14v36" />
        <path d="M214 96h48" />
        <path d="M228 96V76h20v20" />
        <path d="M238 46v-8" />

        {/* hen */}
        <path d="M74 84c-6-4-7-12-3-17 4-5 11-5 16-1 5 4 6 11 2 16s-11 5-15 2Z" />
        <path d="M87 66c3-3 7-3 10 1M97 67l5-3M97 67l5 2" />
        <path d="M72 86l-3 7M82 88v7" />

        {/* furrows */}
        <path d="M0 130l64-42M40 130l52-42M92 130l44-42M148 130l38-42M204 130l34-42M258 130l30-42M310 130l10-14" />
        <path d="M0 108h320" opacity="0.5" />
      </svg>

      {/* ---------- SOCIAL ---------- */}
      <div className="ft-col ft-social">
        <h4>FOLLOW US</h4>

        <div className="ft-social-icons">
          <a href="#instagram" aria-label="Instagram">
            <svg viewBox="0 0 24 24">
              <rect x="2" y="2" width="20" height="20" rx="5.5" />
              <circle cx="12" cy="12" r="4.4" />
              <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
            </svg>
          </a>

          <a href="#facebook" aria-label="Facebook">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="11" fill="currentColor" stroke="none" />
              <path
                d="M14.6 8.2h-1.4c-.5 0-.8.3-.8.8v1.6h2.2l-.3 2.4h-1.9v5.6h-2.4V13h-1.7v-2.4h1.7V8.8c0-1.8 1-2.9 2.8-2.9h1.8Z"
                fill="#17351f"
                stroke="none"
              />
            </svg>
          </a>
        </div>
      </div>

    </footer>
  );
}

export default Footer;
