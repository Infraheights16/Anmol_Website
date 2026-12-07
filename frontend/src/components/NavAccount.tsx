// The account item in the navbar.
//
//   Signed out: "Sign in" opens a small panel with Google's button.
//   Signed in:  first name (or Google photo) opens "My Orders" / "Sign out".
//
// Two layouts: NavAccountMenu is the desktop dropdown (hidden at 900px and
// below by NavAccount.css); NavAccountDrawer is rows inside the phone menu
// (hidden above 900px). Both render nothing until we know who is signed in,
// so the navbar never flashes "Sign in" at someone who is.

import { useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDismiss } from "../hooks/useDismiss";
import type { Customer } from "../types/api";
import SignInButton from "./SignInButton";
import "../styles/NavAccount.css";

const firstName = (c: Customer) => c.name.trim().split(/\s+/)[0] || c.email.split("@")[0];

const IconUser = () => (
  <svg className="nav-account-ico" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="8" r="3.6" />
    <path d="M5 19.5c1.2-3.2 4-4.8 7-4.8s5.8 1.6 7 4.8" />
  </svg>
);

function Avatar({ customer }: { customer: Customer }) {
  // Google photos refuse to load when sent a Referer from another site.
  return customer.picture ? (
    <img className="nav-account-photo" src={customer.picture} alt="" referrerPolicy="no-referrer" />
  ) : (
    <IconUser />
  );
}

/* ----------------------------- desktop ----------------------------- */

export function NavAccountMenu() {
  const { customer, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useDismiss(wrapRef, open, () => setOpen(false));

  if (loading) return null;

  const name = customer ? firstName(customer) : "";
  const label = customer ? `Account: ${name}` : "Sign in";

  return (
    <div className="nav-account" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className={customer ? "nav-account-btn is-signed-in" : "nav-account-btn"}
        aria-expanded={open}
        aria-controls="nav-account-panel"
        aria-label={label}
        title={label}
        onClick={() => setOpen((o) => !o)}
      >
        {customer ? <Avatar customer={customer} /> : <IconUser />}
        <span className="nav-account-label">{customer ? name : "SIGN IN"}</span>
      </button>

      {open && (
        <div id="nav-account-panel" className="nav-account-panel">
          {customer ? (
            <>
              <p className="nav-account-who">
                Signed in as
                <strong>{customer.email}</strong>
              </p>
              <Link to="/my-orders" className="nav-account-item" onClick={() => setOpen(false)}>
                My Orders
              </Link>
              <button
                type="button"
                className="nav-account-item"
                onClick={() => {
                  setOpen(false);
                  buttonRef.current?.focus();
                  void signOut();
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <p className="nav-account-who">Sign in to place orders and track them.</p>
              <SignInButton onSignedIn={() => setOpen(false)} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------ phone ------------------------------ */

interface DrawerProps {
  /** Close the phone menu (after following a link or signing in/out). */
  onDone: () => void;
}

/** List items for the phone menu's <ul>. */
export function NavAccountDrawer({ onDone }: DrawerProps) {
  const { customer, loading, signOut } = useAuth();
  const [signingIn, setSigningIn] = useState(false);

  if (loading) return null;

  if (!customer) {
    return (
      <li className="nav-drawer-account">
        <button
          type="button"
          className="nav-drawer-btn"
          aria-expanded={signingIn}
          aria-controls="nav-drawer-signin"
          onClick={() => setSigningIn((s) => !s)}
        >
          <IconUser />
          SIGN IN
        </button>
        {signingIn && (
          <div id="nav-drawer-signin" className="nav-drawer-signin">
            <SignInButton
              onSignedIn={() => {
                setSigningIn(false);
                onDone();
              }}
            />
          </div>
        )}
      </li>
    );
  }

  return (
    <>
      <li className="nav-drawer-account">
        <NavLink to="/my-orders" className={({ isActive }) => (isActive ? "active" : "")} onClick={onDone}>
          MY ORDERS
        </NavLink>
      </li>
      <li className="nav-drawer-account nav-drawer-signout">
        <span className="nav-drawer-who">
          <Avatar customer={customer} />
          {customer.email}
        </span>
        <button
          type="button"
          className="nav-drawer-btn"
          onClick={() => {
            onDone();
            void signOut();
          }}
        >
          SIGN OUT
        </button>
      </li>
    </>
  );
}
