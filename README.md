# De Bonsai: online bonsai store

React + Vite + Tailwind storefront backed by Supabase. Customers shop and check out as guests (no login).

## Features
- Home page: hero with featured tree, shop by style, new arrivals, how-to-order, gift banner, care tips, FAQ
- Shop page: search, category filter, sort
- Product page: gallery, quantity, add to cart / buy now, care tips, related trees
- Cart drawer (saved in the browser), guest checkout, order confirmation
- Offers, sale prices, coupon codes, stock / sold out, filters (category, price, on sale, in stock, size, care level, placement)
- Care guide page

## Setup
1. `cp .env.example .env` and fill in the Supabase URL and anon key.
2. Optional: set `VITE_WHATSAPP_NUMBER` (digits incl. country code) to enable WhatsApp buttons.
3. Run `supabase/schema.sql` once in the Supabase SQL editor (safe to re-run).
   Then manage everything in Supabase → Table Editor:
   - `plants`: `price`, `sale_price`, `stock` (empty = unlimited, 0 = sold out), `is_active` (hide), `is_featured`, `size`, `care_level`, `placement`, `images`
   - `categories`: names, `sort_order`, optional `image_url`
   - `offers`: automatic % or fixed discounts for the whole store, a category (`category_id`) or one product (`plant_id`), with `starts_at` / `ends_at`
   - `coupons`: codes typed at checkout (`min_order`, `max_discount`, `usage_limit`, dates)
   - `orders`: incoming orders; update `status` as you process them
   Product photos: upload to Storage → `plant-images` and paste the public URLs into `plants.images`.
4. `npm install` then `npm run dev`.

Store details (phone, email, delivery fee, free-delivery threshold, payment methods, social links) are in `src/config/store.js`.
