# Anmol Egg - Backend API

Express 5 + MongoDB (Mongoose), written in **TypeScript** (strict). Serves the API the React
frontend calls under `/api`.

## Run locally

```bash
cd backend
npm install
cp .env.example .env     # then put your MongoDB Atlas URI in .env
npm run seed             # load the 3 packs (safe to re-run)
npm run dev              # http://localhost:4000, restarts on save
```

Other scripts:

```bash
npm run typecheck        # the TypeScript check, no output files
npm run build            # compile to plain JavaScript in dist/ (what Netlify runs)
npm start                # run the compiled dist/ build
npm run migrate          # one-time v2 data changes + sync indexes (safe to re-run)
npm run explain-queries  # shows each common query uses an index (IXSCAN), not a full scan
```

Run the frontend (`cd frontend && npm run dev`) in a second terminal. Vite forwards
`/api/*` to this server, so the browser never needs CORS.

Check it's alive: <http://localhost:4000/api/health>

## Structure

```
../shared/            values the backend AND frontend share: enums (order status, slots,
                      enquiry subjects...) and ErrorCode. One definition, used by both.
src/
  index.ts            entry: load env -> connect DB -> listen
  app.ts              express app: middleware + routes (no listen, no DB)
  config/             env.ts (reads + checks .env), db.ts, auth.ts (cookie)
  models/             mongoose schemas + their indexes (one index per way the data is read)
  repositories/       EVERY database query, one file per collection (see repositories/README.md)
  services/           business logic: settings, pricing, delivery check, order flow, emails
  routes/             HTTP only: read the request, call a repository/service, answer
  routes/admin/       admin API: login, dashboard stats, orders, customers, enquiries, products
  middleware/         notFound, errorHandler, rateLimit, requireAdmin
  scripts/            seed, seed-demo, create-admin, migrate, explain-queries
  seed/               the starting product data
  utils/AppError.ts   throw new AppError(404, ErrorCode.ORDER_NOT_FOUND) from anywhere
```

## Shop settings (rules as data)

Delivery fees, the free-delivery amount, pincodes and cities, slots, payment methods, the
quantity limit, contact details and the order status flow are **not in the code**. They are one
document in the `settings` collection, which the owner edits in the admin panel (Settings). The
defaults are in `shared/settings.ts`; `npm run seed` / `npm run migrate` store them if the
document doesn't exist yet. A missing or broken value falls back to its default, so a bad edit
can't stop orders. Each save is recorded in `settingschanges` (who, when, from → to).

## Seeding

`npm run seed` creates any packs from `src/seed/products.ts` that don't exist yet and never
overwrites existing ones (so it's safe on the live database). `npm run seed -- --reset`
overwrites them with the seed data - development only.

## Admin panel

The owner logs in at `/admin` (frontend). One admin, no sign-up page:

```bash
# in .env: JWT_SECRET (random, 32+ chars), ADMIN_EMAIL, ADMIN_PASSWORD (10+ chars)
npm run create-admin     # creates the admin, or resets the password if it exists
```

Then remove `ADMIN_PASSWORD` from `.env`. Running the script again with a new password resets a
forgotten one, and signs out every logged-in device. The login is an httpOnly cookie valid for 7 days;
5 wrong passwords pause the login for 15 minutes.

## Customer sign-in (Google)

Customers sign in with Google to order. Set `GOOGLE_CLIENT_ID` (backend) and
`VITE_GOOGLE_CLIENT_ID` (frontend) to the same OAuth **Web client ID**. The browser gets an ID
token from Google; the server checks it with `google-auth-library` (signature, audience, expiry,
verified email) before trusting it. Customers get their own httpOnly cookie (`anmol_customer`,
30 days), separate from the admin's. For local testing without Google: `AUTH_TEST_MODE=true`
(backend) + `VITE_AUTH_TEST_MODE=true` (frontend); the server refuses to start with it in production.

## Email (optional)

Set `MAIL_USER`, `MAIL_APP_PASSWORD` (and optionally `MAIL_TO`) in `.env` to email the
owner about each contact enquiry. Left empty, enquiries are still saved and the server logs
`[mail] Not configured` at startup. See `.env.example` for Gmail / Brevo settings.

## Error format

The API never sends sentences for people to read. Every error is a **code** from
`shared/errors.ts`, plus the values a message needs. The frontend turns it into words
(`frontend/src/messages/en.ts`), so wording and any future translation live in one place.

```json
{ "error": { "code": "OUT_OF_STOCK", "params": { "product": "ANMOL SIX" } } }
{ "error": { "code": "VALIDATION_FAILED", "details": { "customer.phone": "PHONE_INVALID" } } }
```

## Endpoints

| Method | Path | Status |
|---|---|---|
| GET | `/api/health` | done |
| GET | `/api/products` | done |
| GET | `/api/products/:slug` | done |
| POST | `/api/contact` | done - saves enquiry, emails owner if mail is configured |
| POST | `/api/orders` | done - COD order, **signed-in customers only**, priced on the server, ANM-1001 numbering, emails customer + shop |
| POST | `/api/auth/google` | done - customer sign-in: verifies Google's ID token, sets the customer cookie, links older guest orders by email |
| GET / POST | `/api/auth/me` · `/api/auth/logout` | done - who is signed in · sign out |
| GET | `/api/my/orders` · `/api/my/orders/:orderNumber` | done - the signed-in customer's own orders (My Orders) |
| GET | `/api/settings` | done - the shop rules the website shows (fees, pincodes, slots, contact) |
| GET | `/api/delivery/:pincode` | done - instant "do we deliver here?" check: `{ valid, deliverable, city, code }` |
| POST | `/api/admin/login` · `/logout` | done - sets / clears the httpOnly login cookie |
| GET | `/api/admin/me` · `/summary` | done - who is logged in · "new" counts for the sidebar |
| GET | `/api/admin/stats?days=14` | done - dashboard numbers: per-day orders and value, packs sold, statuses |
| GET | `/api/admin/orders?status=&q=&page=` | done - list, search by order no. / phone / name |
| GET | `/api/admin/customers?q=&sort=&page=` | done - one row per phone number, built from orders (recent / most orders / top spenders) |
| GET | `/api/admin/orders/:id` | done - full order + allowed next statuses |
| PATCH | `/api/admin/orders/:id/status` | done - `{ status, note }`, only allowed moves; cancel needs a note |
| GET / PATCH | `/api/admin/enquiries` · `/:id` | done - list by status · change status |
| GET / PATCH | `/api/admin/products` · `/:id` | done - price, mrp, inStock, isActive |
| GET / PATCH | `/api/admin/settings` | done - edit the shop rules (all-or-nothing, per-field error codes) + the last 10 changes |

Every `/api/admin/*` route except login/logout needs the login cookie (401 otherwise).
