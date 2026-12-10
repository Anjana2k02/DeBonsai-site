# De Bonsai: online bonsai store

React + Vite + Tailwind storefront backed by Supabase. Customers shop and check out as guests (no login).

## Features
- Home page: hero with featured tree, shop by style, new arrivals, how-to-order, gift banner, care tips, FAQ
- Shop page: search, category filter, sort
- Product page: gallery, quantity, add to cart / buy now, care tips, related trees
- Cart drawer (saved in the browser), guest checkout, order confirmation
- Care guide page

## Setup
1. `cp .env.example .env` and fill in the Supabase URL and anon key.
2. Optional: set `VITE_WHATSAPP_NUMBER` (digits incl. country code) to enable WhatsApp buttons.
3. Run `supabase/orders.sql` once in the Supabase SQL editor so orders are saved.
   New orders appear in Supabase → Table Editor → `orders`.
4. `npm install` then `npm run dev`.

Store details (phone, email, delivery fee, free-delivery threshold, payment methods, social links) are in `src/config/store.js`.
