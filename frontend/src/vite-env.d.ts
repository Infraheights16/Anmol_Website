/// <reference types="vite/client" />

// The VITE_ variables the app reads (frontend/.env, or Netlify's
// environment variables). Vite puts their values into the built code, so
// never put a secret in one.
interface ImportMetaEnv {
  /** Google OAuth Web client ID (same as the backend's GOOGLE_CLIENT_ID). */
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  /** "true" = show the local test sign-in (development only). */
  readonly VITE_AUTH_TEST_MODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
