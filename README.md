# Sanabal Sweets — Next.js

Full-stack Next.js 15 version of the original MERN project (storefront + API + admin panel in one app).
Same stack as before where it matters: **MongoDB + Mongoose, bcryptjs, JWT**, same env vars, same collections.

## Run it
```bash
npm install
cp .env.example .env.local     # fill in MONGOURI and JWT_SECRET (same values as backEnd/.env)
npm run dev                    # http://localhost:3000
```

### Using your existing database
Point `MONGOURI` at the same MongoDB Atlas database. Existing data keeps working:
- `users` — same fields; existing logins (bcrypt hashes) and the `role` field work unchanged.
- `items` — same fields (`itemCode, title, price, category, image, quantity`). New optional fields
  (`description, unit, featured, active`) are added with defaults.
- `orders` — same fields. On first start, old orders get an order number, totals and the status `delivered`
  (they pre-date status tracking). New orders also store `status, subtotal, deliveryFee, total, city, note`.
- `contacts` — same fields, plus `isRead`.
- Product photos uploaded from the admin panel are stored in an `imagedocs` collection (works on Vercel).
- Seeding only happens when `items` is empty, so your real menu is never overwritten.

### First admin
If your database already has an admin user, just log in. Otherwise set `ADMIN_EMAIL` and `ADMIN_PASSWORD`
in `.env.local` (created once on startup), or change a user's `role` to `"admin"` in Atlas.

## What's included
**Storefront:** home, menu (search / category / sort), product pages, cart (saved in the browser), guest or
logged-in checkout (cash on delivery, free delivery over Rs 3,000), order tracking by order number + phone,
contact form, signup/login, "my orders".

**Admin (`/admin`, admin role only):** dashboard (sales, 14-day chart, top sellers, low stock), orders (search,
filter, status workflow, cancelling returns stock), products (add/edit/delete, image upload or link, quick stock,
hide/show, bestseller flag), customer messages.

**API (`/api/*`):** zod validation; prices and stock always checked on the server (atomic stock decrement);
bcrypt + httpOnly `jwt` cookie (1 day, same payload as the Express backend); admin routes verify the role in the
database; rate limiting on login/signup/orders/contact; uploads verified by file signature.

## Deploying (Vercel)
Add `MONGOURI`, `JWT_SECRET` (and optionally `ADMIN_EMAIL`/`ADMIN_PASSWORD`) as environment variables.
In MongoDB Atlas, allow network access from anywhere (`0.0.0.0/0`) or Vercel's IPs.
Delete the old `frontEnd/vercel.json` rewrite — Next.js handles routing itself.

Shop details (phone, address, hours, delivery fee) live in `src/lib/shop.ts`.

## Security note
The original repo committed `backEnd/.env` (MongoDB URI and JWT secret). Rotate that database password and the
JWT secret, and keep `.env*` out of git (they are ignored here).
