import { useState } from "react";
import "../styles/Footer.css";
import { NavLink } from "react-router-dom";
import logoLight from "../assets/anmol-logo-light.webp";
import logoDark from "../assets/anmol-logo.webp";
import { ORDER_PHONE, ORDER_PHONE_HREF, WHATSAPP_HREF, BUSINESS_EMAIL, BUSINESS_EMAIL_HREF } from "../config/shop";

const QUICK_LINKS = [
  { name: "Home", path: "/" },
  { name: "Our Story", path: "/our-story" },
  { name: "Our Process", path: "/our-process" },
  { name: "Our Products", path: "/our-products" },
  { name: "The Yolk Report", path: "/the-yolk-report" },
  { name: "For Partners", path: "/for-partners" },
  { name: "Contact Us", path: "/contact" },
];

const HELP_LINKS = [
  "FAQs",
  "Shipping & Delivery",
  "Returns & Refunds",
  "Privacy Policy",
  "Terms & Conditions",
];

const IconPin = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconPhone = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const IconMail = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const IconWhatsapp = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.5 11.6A8.4 8.4 0 0 1 7.8 19.2L3.5 20.5l1.3-4.2a8.4 8.4 0 1 1 15.7-4.7Z" />
    <path d="M8.9 8.2c.3-.1.6 0 .8.3l.7 1.2c.1.2.1.5 0 .7l-.5.7c.5 1 1.3 1.8 2.3 2.3l.7-.5c.2-.1.5-.2.7 0l1.2.7c.3.2.4.5.3.8-.2.7-.9 1.2-1.7 1.2-2.7-.2-5.1-2.6-5.4-5.4 0-.8.4-1.5 1.1-1.8Z" />
  </svg>
);

/**
 * variant "dark" (default) - cream logo on deep green. Every page that
 * renders <Footer /> with no prop is unaffected by the cream styles.
 * variant "cream"          - dark logo on cream. Cart page only.
 */
/* ---- accordion furniture (phone only; hidden by CSS above 900px) ---- */

const IconLink = () => (
  <svg className="ft-sec-ic" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10.2 13.4a4.6 4.6 0 0 0 6.9.5l2-2a4.6 4.6 0 0 0-6.5-6.5l-1.1 1.1" />
    <path d="M13.8 10.6a4.6 4.6 0 0 0-6.9-.5l-2 2a4.6 4.6 0 0 0 6.5 6.5l1.1-1.1" />
  </svg>
);

const IconHelpCircle = () => (
  <svg className="ft-sec-ic" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9.3" />
    <path d="M9.7 9.4A2.4 2.4 0 0 1 14.4 10c0 1.7-2.4 2-2.4 3.5" />
    <path d="M12 17h.01" />
  </svg>
);

const Chevron = () => (
  <svg className="ft-chev" viewBox="0 0 24 24" aria-hidden="true">
    <path d="m6 9.5 6 6 6-6" />
  </svg>
);

interface FooterProps {
  variant?: "dark" | "cream";
}

function Footer({ variant = "dark" }: FooterProps) {
  /* Phone only: the three link columns collapse to one row each. Above
     900px the CSS shows every list regardless of this value. */
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (key: string) => setOpen((cur) => (cur === key ? null : key));
  const cls = (key: string, base: string) => (open === key ? base + " is-open" : base);

  const cream = variant === "cream";
  const logo = cream ? logoDark : logoLight;

  return (
    <footer className={cream ? "site-footer site-footer--cream" : "site-footer"}>
      <div className="ft-inner">

        {/* ---------- BRAND ---------- */}
        <div className="ft-brand">
          <img src={logo} alt="Anmol Egg" />
        </div>

        {/* ---------- QUICK LINKS ---------- */}
        <nav className={cls("links", "ft-col")}>
          <h4>
            <button
              type="button"
              className="ft-toggle"
              onClick={() => toggle("links")}
              aria-expanded={open === "links"}
            >
              <IconLink />
              QUICK LINKS
              <Chevron />
            </button>
          </h4>

          <ul className="ft-list">
            {QUICK_LINKS.map((l) => (
              <li key={l.name}>
                <NavLink to={l.path}>{l.name}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* ---------- HELP ---------- */}
        <div className={cls("help", "ft-col")}>
          <h4>
            <button
              type="button"
              className="ft-toggle"
              onClick={() => toggle("help")}
              aria-expanded={open === "help"}
            >
              <IconHelpCircle />
              HELP
              <Chevron />
            </button>
          </h4>

          <ul className="ft-list">
            {HELP_LINKS.map((l) => (
              <li key={l}>
                {/* TODO: point at the real policy pages once they exist */}
                <a href="#help">{l}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* ---------- GET IN TOUCH ---------- */}
        <div className={cls("touch", "ft-col ft-contact")}>
          <h4>
            <button
              type="button"
              className="ft-toggle"
              onClick={() => toggle("touch")}
              aria-expanded={open === "touch"}
            >
              <span className="ft-sec-ic"><IconPin /></span>
              GET IN TOUCH
              <Chevron />
            </button>
          </h4>

          <ul className="ft-list">
            <li>
              <span className="ft-ic"><IconPin /></span>
              Local Area, India
            </li>

            <li>
              <span className="ft-ic"><IconPhone /></span>
              <a href={ORDER_PHONE_HREF}>{ORDER_PHONE}</a>
            </li>

            <li>
              <span className="ft-ic"><IconMail /></span>
              <a href={BUSINESS_EMAIL_HREF}>{BUSINESS_EMAIL}</a>
            </li>

            <li>
              <span className="ft-ic"><IconWhatsapp /></span>
              <a href={WHATSAPP_HREF} target="_blank" rel="noreferrer">
                Order on WhatsApp
              </a>
            </li>
          </ul>
        </div>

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
                <circle cx="12" cy="12" r="11" />
                <path d="M14.6 8.2h-1.4c-.5 0-.8.3-.8.8v1.6h2.2l-.3 2.4h-1.9v5.6h-2.4V13h-1.7v-2.4h1.7V8.8c0-1.8 1-2.9 2.8-2.9h1.8Z" />
              </svg>
            </a>
          </div>

          <p className="ft-thanks">
            Thank you for supporting
            <br />
            farm fresh goodness!
          </p>

          <svg className="ft-thanks-swash" viewBox="0 0 120 14" aria-hidden="true">
            <path d="M4 8c6 0 6-4 12-4s6 4 12 4" />
            <path d="M40 7h22M70 7h16" />
          </svg>
        </div>

        {/* ---------- FARM LINE ART ---------- */}
        <svg className="ft-art" viewBox="0 0 320 130" aria-hidden="true">
          <path d="M0 46c34-12 62-12 96 0s62 12 96 0 62-12 128 2" />
          <path d="M0 56c40-10 70-8 104 2" />

          <path d="M214 96V60l24-14 24 14v36" />
          <path d="M214 96h48" />
          <path d="M228 96V76h20v20" />
          <path d="M238 46v-8" />

          <path d="M74 84c-6-4-7-12-3-17 4-5 11-5 16-1 5 4 6 11 2 16s-11 5-15 2Z" />
          <path d="M87 66c3-3 7-3 10 1M97 67l5-3M97 67l5 2" />
          <path d="M72 86l-3 7M82 88v7" />

          <path d="M0 130l64-42M40 130l52-42M92 130l44-42M148 130l38-42M204 130l34-42M258 130l30-42M310 130l10-14" />
          <path d="M0 108h320" opacity="0.5" />
        </svg>

      </div>

      <div className="ft-legal">
        <p>&copy; 2026 ANMOL EGGS. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
