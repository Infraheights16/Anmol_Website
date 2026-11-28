# Anmol Egg - Website

Marketing site and online ordering for Anmol Egg, built with React + Vite and hosted on Netlify.

## Run locally

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into frontend/dist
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

1. Delete `frontend/netlify/edge-functions/password-gate.js`.
2. Remove the `X-Robots-Tag` block in `netlify.toml`.
3. Change `frontend/public/robots.txt` to allow crawling.
4. Replace placeholder content: prices (`src/data/products.js`), stats (`src/data/homeStats.js`), testimonials (`src/data/testimonials.js`), phone/email/social links.
