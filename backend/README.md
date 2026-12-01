# Anmol Egg - Backend API

Express 5 + MongoDB (Mongoose). Serves the API the React frontend calls under `/api`.

## Run locally

```bash
cd backend
npm install
cp .env.example .env     # then put your MongoDB Atlas URI in .env
npm run seed             # load the 3 packs (safe to re-run)
npm run dev              # http://localhost:4000, restarts on save
```

Run the frontend (`cd frontend && npm run dev`) in a second terminal. Vite forwards
`/api/*` to this server, so the browser never needs CORS.

Check it's alive: <http://localhost:4000/api/health>

## Structure

```
src/
  index.js            entry: load env -> connect DB -> listen
  app.js              express app: middleware + routes (no listen, no DB)
  config/env.js       reads and validates .env
  config/db.js        mongoose connect / disconnect
  config/shop.js      delivery fee, free-delivery threshold, slots, pincodes (placeholders)
  services/pricing.js prices an order from the DB (never trusts browser prices)
  routes/             one file per resource (health, products, orders...)
  models/             mongoose schemas
  middleware/         notFound, errorHandler, rateLimit, requireAdmin
  routes/admin/       admin API: login, orders, enquiries, products
  services/orderFlow.js which order status may follow which
  scripts/create-admin.js  creates the admin / resets its password
  services/mailer.js  sends email via SMTP (optional)
  scripts/seed.js     loads starting data (npm run seed)
  seed/               the starting data itself
  utils/HttpError.js  throw new HttpError(404, "...") from any route
```

## Seeding

`npm run seed` creates any packs from `src/seed/products.js` that don't exist yet and never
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

## Email (optional)

Set `MAIL_USER`, `MAIL_APP_PASSWORD` (and optionally `MAIL_TO`) in `.env` to email the
owner about each contact enquiry. Left empty, enquiries are still saved and the server logs
`[mail] Not configured` at startup. See `.env.example` for Gmail / Brevo settings.

## Error format

Every error response looks like:

```json
{ "error": { "message": "Validation failed", "details": { "phone": "..." } } }
```

## Endpoints

| Method | Path | Status |
|---|---|---|
| GET | `/api/health` | done |
| GET | `/api/products` | done |
| GET | `/api/products/:slug` | done |
| POST | `/api/contact` | done - saves enquiry, emails owner if mail is configured |
| POST | `/api/orders` | done - COD order, priced on the server, ANM-1001 numbering |
| GET | `/api/delivery/:pincode` | done - instant "do we deliver here?" check |
| POST | `/api/admin/login` · `/logout` | done - sets / clears the httpOnly login cookie |
| GET | `/api/admin/me` · `/summary` | done - who is logged in · "new" counts for the sidebar |
| GET | `/api/admin/stats?days=14` | done - dashboard numbers: per-day orders and value, packs sold, statuses |
| GET | `/api/admin/orders?status=&q=&page=` | done - list, search by order no. / phone / name |
| GET | `/api/admin/customers?q=&sort=&page=` | done - one row per phone number, built from orders (recent / most orders / top spenders) |
| GET | `/api/admin/orders/:id` | done - full order + allowed next statuses |
| PATCH | `/api/admin/orders/:id/status` | done - `{ status, note }`, only allowed moves; cancel needs a note |
| GET / PATCH | `/api/admin/enquiries` · `/:id` | done - list by status · change status |
| GET / PATCH | `/api/admin/products` · `/:id` | done - price, mrp, inStock, isActive |

Every `/api/admin/*` route except login/logout needs the login cookie (401 otherwise).
