# Store Template Setup

This project is a reusable React + Supabase store template. Each new store should use its own Supabase project and environment variables.

## 1. Create Environment File

Copy `.env.example` to `.env.local` for local development:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_PRIMARY_ADMIN_EMAIL=
VITE_CART_STORAGE_KEY=store_template_cart
```

For production, set the same variables in the hosting provider dashboard.

## 2. Supabase Per Store

Use a separate Supabase project for every store. This keeps products, orders, customers, images, and dashboard settings isolated.

Required buckets:

- `products`
- `site-images`

Required tables are the existing generated Supabase tables used by the app:

- `products`
- `categories`
- `orders`
- `order_items`
- `profiles`
- `wishlists`
- `site_settings`

## 3. Customize Store From Dashboard

After connecting Supabase, open the admin dashboard and configure:

- Store name
- Store logo
- Hero image and text
- Products page banner
- Footer content
- Theme colors
- Categories and products

## 4. Template Rules

- Do not hardcode store names, phone numbers, social links, or addresses in code.
- Put project-specific Supabase values in env files only.
- Add new database access through `src/services`.
- Keep reusable UI inside `src/components/store`.
