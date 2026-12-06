// Customer sign-in settings (see components/SignInButton.tsx).

/** Google OAuth Web client ID. Empty = sign-in (and ordering) is off. */
export const GOOGLE_CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";

/** Local development only: a fake sign-in to test without Google. */
export const AUTH_TEST_MODE = import.meta.env.DEV && import.meta.env.VITE_AUTH_TEST_MODE === "true";
