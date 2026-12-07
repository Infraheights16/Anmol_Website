// Who is signed in (customers, with Google). Shared by the navbar, checkout
// and My Orders.
//
//   const { customer, loading, signIn, signOut } = useAuth();
//
// The login itself is an httpOnly cookie the server sets; page code can't
// read it, so we ask the server (GET /api/auth/me) once on load.
// The admin has its own, separate login and never uses this.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../api/client";
import type { Customer } from "../types/api";

interface AuthValue {
  /** The signed-in customer, or null. */
  customer: Customer | null;
  /** True until we know whether someone is signed in. */
  loading: boolean;
  /** Send Google's credential to the server; resolves with the customer. */
  signIn: (credential: string) => Promise<Customer>;
  signOut: () => Promise<void>;
  /** Call when the server says SIGN_IN_REQUIRED (e.g. the 30-day login ran out). */
  forget: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get<{ customer: Customer | null }>("/auth/me") // null = nobody signed in
      .then((d) => active && setCustomer(d.customer))
      .catch((err: unknown) => console.warn("[auth] couldn't check sign-in:", err))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (credential: string) => {
    const d = await api.post<{ customer: Customer }>("/auth/google", { credential });
    setCustomer(d.customer);
    return d.customer;
  }, []);

  const signOut = useCallback(async () => {
    await api.post("/auth/logout").catch(() => {});
    setCustomer(null);
  }, []);

  const forget = useCallback(() => setCustomer(null), []);

  const value = useMemo(
    () => ({ customer, loading, signIn, signOut, forget }),
    [customer, loading, signIn, signOut, forget]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
