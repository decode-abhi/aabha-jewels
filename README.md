# Aabha Jewels
Run: `cp .env.example .env` (edit it), `docker compose up -d`, `npm install`, `npm run seed`, `npm start`.
Store: http://localhost:3000, admin: /admin

## LLD
Routes -> Services (OrderService, MediaService) -> Repositories (Product, Category, Order) -> PostgreSQL/Redis.
`Container` builds and caches dependencies. `PaymentStrategy` has Cod, Mock and Razorpay subclasses.
Transactions: placing an order locks product rows (FOR UPDATE) and reduces stock; cancelling restores it.
Tables: categories 1-n products; orders 1-n order_items n-1 products.

## Before real use
Add HTTPS with secure cookies, CSRF tokens, login rate limiting, Razorpay webhooks, expiry of unpaid orders, and object storage/CDN for large videos.
