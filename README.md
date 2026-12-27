# BrandCarer Website Starter

A free-tier-first Cloudflare Pages + Pages Functions + D1 starter.

## Stack
- Frontend: Vite + React + TypeScript
- Hosting/API: Cloudflare Pages Functions
- Database: Cloudflare D1
- Admin: single-owner account (secure implementation is Phase 2)

## Important
This starter is a foundation, not a finished production CMS. Do not publish admin credentials in frontend code.
Never commit `.dev.vars`, API secrets, or passwords.

## Local setup
1. Install Node.js LTS.
2. Run `npm install`.
3. Run `npm run dev` for the frontend.
4. Use `npm run build` to create `dist/`.

## Cloudflare setup
1. Create a D1 database named `brandcarer-db`.
2. Copy its database ID into `wrangler.toml`.
3. Apply the schema:
   `npx wrangler d1 migrations apply brandcarer-db --local`
   then for production:
   `npx wrangler d1 migrations apply brandcarer-db --remote`
4. Deploy Pages with:
   - Build command: `npm run build`
   - Build output directory: `dist`
5. Add the D1 binding named `DB` to the Pages project and redeploy.

## Custom domain
In Cloudflare Pages: project -> Custom domains -> Set up a domain.
If your domain is registered elsewhere, follow Cloudflare's instructions for the DNS records.
Domain registration/renewal may cost money even when hosting is free.

## Current API
- `POST /api/contact`: validates and stores a contact lead in D1.
- `GET /api/health`: simple deployment health check.

Admin authentication, CRUD endpoints, Turnstile verification, email notifications,
image storage, and audit logging should be completed before public production launch.
BrandCarer deployment update.
