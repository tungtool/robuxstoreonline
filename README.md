# Robux Store — local starter

A Next.js storefront starter for local development, with PostgreSQL/Prisma, a server-only ShouldCare API adapter, and an order schema. This is a staged MVP foundation, not yet a production-ready shop: authentication, payment-provider verification, admin authorization, and documented webhook verification must be completed before launch.

## Requirements
- Node.js 20.9+
- PostgreSQL 15+
- npm

## Run locally
1. Copy `.env.example` to `.env` and set `DATABASE_URL` for your local PostgreSQL database.
2. Install packages: `npm install`
3. Generate Prisma client: `npm run db:generate`
4. Apply schema: `npm run db:push`
5. Start app: `npm run dev`
6. Open `http://localhost:3000`

Health check: `http://localhost:3000/api/health`

## ShouldCare integration
The API adapter is in `lib/shouldcare.ts`. It supports the documented rates, stock, Roblox lookup, gamepass lookup, and order-status routes from the supplied Postman collection. Provider order submission is intentionally not exposed as a public route. Before enabling it, verify lawful distribution authorization, confirm the provider's current API contract, and add idempotent order submission/payment checks.

## Webhook
The supplied Postman collection did not define webhook event names, signature headers, signing algorithm, or payload schema. Do not guess them. Keep `SHOULDCARE_WEBHOOK_ENABLED=false` until the provider's official webhook documentation is available. Rotate any webhook secret that was shared in chat.

## Security / production checklist
- Keep API keys and webhook secrets in server environment variables only.
- Do not commit `.env`.
- Add Auth.js and enforce admin roles before exposing `/admin`.
- Integrate a payment provider and verify payment server-side before fulfilling orders.
- Implement provider webhook signature verification, event deduplication, and replay protection using official documentation.
- Add rate limits, monitoring, backups, HTTPS, and error logging.
- Keep Robux distribution disabled unless the relevant distribution rights and platform terms permit it.

## Main structure
- `app/`: storefront pages and API routes
- `components/`: shared UI
- `lib/`: Prisma client, feature flags, provider adapter
- `prisma/`: database schema and seed

## Deploy to Render
See [RENDER_DEPLOY.md](./RENDER_DEPLOY.md). A `render.yaml` Blueprint is included. Configure database credentials and secrets in Render Environment, never in Git.
