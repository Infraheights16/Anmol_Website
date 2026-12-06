# Anmol Egg - Website

Marketing site and online ordering for Anmol Egg, built with React + Vite in **TypeScript** and hosted on
Netlify. Words for every error code and status the API sends live in `src/messages/en.ts`; the
enums and error codes themselves are shared with the backend from `../shared` (imported as `@shared`).

## Run locally

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run typecheck  # TypeScript check (strict)
npm run build    # type check, then production build into frontend/dist
npm run lint
```

## Pages

| Route | Page |
|---|---|
| `/` | Home |
| `/our-story` | Our Story |
| `/our-process` | Our Process |
| `/our-products` | Our Products |
| `/the-yolk-report` | The Yolk Report |
| `/contact` | Contact |
| `/cart` | Cart (saved in the browser) |
| `/checkout` | Checkout (UI only until the backend is live) |

## Status

- Done: all pages above, desktop and mobile layouts, cart.
- In progress: backend (products, contact form, cash-on-delivery orders, admin panel).
- Phase 2: online payments, customer accounts, SMS/WhatsApp updates, coupons, QR batch tracing.

## Before going public

The site is currently a password-protected preview. To launch:

1. Delete `frontend/netlify/edge-functions/password-gate.ts`.
2. Remove the `X-Robots-Tag` block in `netlify.toml`.
3. Change `frontend/public/robots.txt` to allow crawling.
4. Replace placeholder content: prices (admin panel → Products), stats (`src/data/homeStats.ts`), testimonials (`src/data/testimonials.ts`), phone/email/social links.
