# Artfuli Jewelry (`opt1`)

Active Next.js 16 (App Router) storefront and wholesale platform deployed to [artfulijewelry.id](https://artfulijewelry.id).

See the repository root [README.md](../README.md) for full architecture, routes, environment variables, and deployment instructions.

## Local Development

```bash
npm install
cp .env.local.example .env.local
nice -n 19 npm run dev
```

Open `http://localhost:3000`. Dev uses `next dev --webpack`.

## Scripts & Checks

```bash
# Type check
npx tsc --noEmit

# Unit tests (65 tests, Node.js native test runner)
npm test

# Production build
nice -n 19 npx next build --webpack

# Drizzle ORM (uses file:local.db if TURSO_DATABASE_URL is unset)
npx drizzle-kit generate
npx drizzle-kit push
npx drizzle-kit studio
```

## Notes

- Contact email: `info@artfulijewelry.id` (Cloudflare Email Routing inbound + Resend API outbound).
- Auth: Better Auth + Google OAuth backed by Turso (libSQL). Admin console (`/admin/login`) uses HMAC-signed cookies with `ADMIN_SESSION_SECRET`, Google SSO (`ADMIN_EMAILS`), and rate-limited `ADMIN_PASSWORD`.
- Vercel Root Directory is set to `opt1`; run `vercel --prod` from the repository root.
