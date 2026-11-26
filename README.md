# OrderFlow CRM
Local full-stack starter: React/Vite/TypeScript, Express/TypeScript, Prisma/PostgreSQL. Database name: crm.

## Windows setup
Install Node 22 and PostgreSQL. In pgAdmin Query Tool connected to postgres run `CREATE DATABASE crm;` once.
Open two terminals in VS Code.

Backend (PowerShell):
```
cd backend
Copy-Item .env.example .env
```
Edit .env: replace YOUR_PASSWORD with PostgreSQL password (URL-encode special characters), set a random JWT secret of at least 24 characters and choose admin credentials.
```
npm install
npm run db:setup
npm run dev
```
For a migration-based setup on a fresh database, use `npx prisma migrate dev --name init` instead of db push, then `npx tsx src/seed.ts`. Do not mix migration and db push workflows without reconciling schema history.
Frontend:
```
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```
Open http://localhost:5173 and sign in with the admin credentials from backend .env. API health: http://localhost:5000/api/health. Prisma Studio: `npx prisma studio` from backend.

## Architecture
Browser -> centralized Axios/JWT -> Express -> Prisma -> crm PostgreSQL. User, Customer, Order, OrderItem, History, WebhookEvent and ImportLog models. Orders reference customers and contain multiple items. Unique order number and Shopify ID prevent duplicates. Soft deletion affects CRM only. Import preview accepts one order per row with exact template headers; confirm revalidates and runs in a transaction. Export is capped at 10,000 records. Revenue grouped by currency, excludes cancelled orders, and represents line-item totals, not settled payments.

## Shopify
Configure SHOPIFY_STORE (example.myshopify.com), SHOPIFY_TOKEN (server-side Admin API token), SHOPIFY_API_VERSION and SHOPIFY_WEBHOOK_SECRET (app signing secret). Obtain token through an authorized Shopify app installation. Request read_orders and relevant protected customer data access; older orders may require read_all_orders approval. Sync reads orders using GraphQL cursor pagination. Configure orders/create and orders/updated webhooks in Shopify to HTTPS endpoints /api/webhooks/shopify/create and /api/webhooks/shopify/update. HMAC verified on raw body; event ID and order writes in one transaction; failed deliveries return errors for Shopify retry. Local create/edit only affects CRM, not Shopify. No live credentials supplied or tested. Current ingestion uses line item prices rather than Shopify authoritative totals; discounts/tax/shipping and full status mapping need improvement before production.

## AI
Optional OPENAI_API_KEY and OPENAI_MODEL. Only aggregate counts/totals by currency and status are sent. Without key the endpoint returns database aggregates. No arbitrary SQL or customer PII sent.

## Deployment
Build frontend with npm run build and deploy dist to Vercel. Backend service root backend, install npm dependencies, generate Prisma client, apply reviewed migrations via prisma migrate deploy, start npm start. Configure hosted PostgreSQL URL, frontend origin, JWT and integration secrets. Use HTTPS. Never commit .env. No deployment performed.

## Limitations and verification
Starter source, not a completed interview submission. No automated tests or live execution against PostgreSQL, Shopify or OpenAI performed. Shopify order creation, OAuth installation flow, full RBAC, customer CRUD, advanced reports/charts, AI search, column mapping, downloadable import errors, full modular controllers, committed migrations, and deployment verification remain incomplete. Review before using real customer data. JWT stored in localStorage; consider secure cookies and token revocation for production. Import inserts sequentially inside transaction. No guarantee of compatibility with configured Shopify API version until tested. Test login, create/edit, duplicate import, filtering, delete/restore and invalid/duplicate webhook delivery locally before submission.
