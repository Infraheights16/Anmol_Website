import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
  },
  {
    // Edge functions run on Netlify's Deno runtime, which provides `Netlify`.
    files: ["netlify/edge-functions/**/*.ts"],
    languageOptions: { globals: { ...globals.browser, Netlify: "readonly" } },
  },
  {
    // The API functions run on Node.
    files: ["netlify/functions/**/*.ts"],
    languageOptions: { globals: globals.node },
  },
]);
