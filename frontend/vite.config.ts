import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The enums and error codes the backend also uses (../shared).
const SHARED = fileURLToPath(new URL("../shared", import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@shared": SHARED }, // same alias as "paths" in tsconfig.json
  },
  server: {
    // In development, forward /api/* to the Express backend. The browser
    // only ever talks to the Vite origin, so there is no CORS to configure
    // and cookies just work. On Netlify a redirect in netlify.toml does the
    // same forwarding.
    proxy: {
      "/api": "http://localhost:4000",
    },
    // Let the dev server read ../shared, and nothing else outside frontend/
    // (in particular not ../backend/.env).
    fs: { allow: [".", SHARED] },
  },
});
