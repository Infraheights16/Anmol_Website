// Load something that belongs to the signed-in customer (My Orders).
//
//   const { customer, authLoading, data, error, pending, retry, signInMessage } =
//     useMyData<{ orders: Order[] }>("/my/orders");
//
// Nothing is fetched until someone is signed in; signing in (or switching
// account) loads it again. If the server says SIGN_IN_REQUIRED (the login
// ran out), we forget the customer so the page shows its sign-in card,
// with signInMessage saying why.

import { useEffect, useState } from "react";
import { ErrorCode } from "@shared";
import { api, ApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";

interface Loaded<T> {
  /** Which customer + path + attempt this answer is for. */
  key: string;
  data?: T;
  error?: ApiError;
}

export function useMyData<T>(path: string) {
  const { customer, loading: authLoading, forget } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);
  const [signInMessage, setSignInMessage] = useState("");

  // An answer is only shown for the request it belongs to, so a stale one
  // (other account, other order, before "Try again") never flashes up.
  const key = customer ? `${customer.id}|${path}|${attempt}` : "";

  useEffect(() => {
    if (!key) return;
    let active = true;
    api
      .get<T>(path)
      .then((data) => {
        if (active) setLoaded({ key, data });
      })
      .catch((err: unknown) => {
        if (!active) return;
        const error = err instanceof ApiError ? err : new ApiError(0, ErrorCode.SERVER_ERROR);
        if (error.code === ErrorCode.SIGN_IN_REQUIRED) {
          setSignInMessage(error.message);
          forget();
          return;
        }
        setLoaded({ key, error });
      });
    return () => {
      active = false;
    };
  }, [key, path, forget]);

  const current = loaded && loaded.key === key ? loaded : null;

  return {
    customer,
    authLoading,
    data: current?.data,
    error: current?.error,
    /** Signed in and waiting for the answer. */
    pending: Boolean(key) && !current,
    retry: () => setAttempt((n) => n + 1),
    signInMessage,
    clearSignInMessage: () => setSignInMessage(""),
  };
}
