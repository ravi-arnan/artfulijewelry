# Artfuli Jewelry

> Handcrafted Balinese 925 Sterling Silver & 18k Gold Vermeil Jewelry Storefront and Wholesale Platform  
> Production: [artfulijewelry.id](https://artfulijewelry.id)  
> Contact: [info@artfulijewelry.id](mailto:info@artfulijewelry.id)  
> Legacy Catalog Archive: [bali-handmade.com](https://bali-handmade.com)  
> Repository: [github.com/ravi-arnan/artfulijewelry](https://github.com/ravi-arnan/artfulijewelry)

---

## 1. Overview

Artfuli Jewelry (established 2004 in Bali) is an editorial storefront and wholesale catalog platform for solid 925 sterling silver, 18k gold vermeil, cast brass, and bronze jewelry and components. It replaces the legacy catalog site with a modern Next.js 16 App Router architecture, multi-language support (EN/ID), dual-currency pricing (USD/IDR), user authentication (email/password and Google OAuth via Better Auth), an internal admin backoffice, and transactional email via Resend.

---

## 2. Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) (App Router, React 19, TypeScript 5, Server Components & Server Actions)
- **Styling & Design System**: Tailwind CSS v4 + custom `.tf-maison` monochrome and turquoise design system (`#ffffff`, `#f6f6f6`, `#000000`, `#595959`, `#e5e5e5`, `#81d8d0`, `#1d6b66`; typography `Cormorant Garamond` + `Inter`). Public storefront uses custom hairline inline SVGs (`lucide-react` is limited to internal `/admin`).
- **Database & ORM**: [Turso](https://turso.tech) (libSQL / edge SQLite) + [Drizzle ORM](https://orm.drizzle.team), with local SQLite fallback (`file:local.db`) for offline development.
- **Authentication**: [Better Auth](https://www.better-auth.com) (email/password + Google OAuth) stored in Turso SQLite, plus dedicated HMAC-signed admin session auth (`/admin/login` with Google SSO whitelist and rate-limited password login).
- **Email**: Cloudflare Email Routing (inbound `info@artfulijewelry.id`) + [Resend](https://resend.com) REST API (outbound notifications and password resets).
- **Payments (configured)**: [Midtrans](https://midtrans.com) Snap integration keys supported.
- **Testing & Security**: Node.js native test runner (`65` unit tests under `opt1/lib/**/*.test.ts`), Playwright E2E, CSP and security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS).
- **Deployment**: Vercel (`Root Directory: opt1`, domain `artfulijewelry.id`).

---

## 3. Repository Structure

```text
.
├── opt1/                    # Active Next.js 16 application (deployed to Vercel)
│   ├── app/                 # App Router routes (public storefront, auth, account, admin, API)
│   │   ├── about/           # Brand story & heritage
│   │   ├── account/         # Customer account & inquiry history
│   │   ├── admin/           # Internal backoffice (orders/inquiries, products, export)
│   │   ├── api/             # Better Auth, Google admin callback, cart sync API
│   │   ├── certificate/     # XRF assay & purity certificates
│   │   ├── contact/         # Direct contact channels & message form
│   │   ├── help/            # Wholesale ordering FAQ
│   │   ├── inquiry/         # Wholesale inquiry bag & submission
│   │   ├── services/        # Workshop services overview & 8 detail pages
│   │   ├── shipping/        # Worldwide DHL/EMS shipping & insurance
│   │   ├── shop/            # Catalog PLP (928+ SKUs) & product detail pages
│   │   ├── sitemap/         # Human-readable site directory (+ dynamic sitemap.xml)
│   │   ├── terms/           # Terms & policies
│   │   └── testimonials/    # Client stories
│   ├── components/          # UI, chrome (MaisonChrome/MaisonFooter), catalog, auth, admin
│   ├── context/             # Language (EN/ID), Currency (USD/IDR), Auth, Inquiry contexts
│   ├── drizzle/             # Drizzle SQL migrations for libSQL/Turso
│   ├── lib/                 # DB schema/client, auth, adminToken, email, catalog, tests
│   └── public/images/       # Optimized WebP editorial assets & brand marks
│
├── old/                     # Legacy bali-handmade.com archive
├── assets/                  # Source brand assets
├── preview/                 # Standalone prototype HTML files
├── ARCHITECTURE.md          # Architecture notes
├── BRAND_IDENTITY.md        # Brand narrative notes
├── DEPLOY.md                # Deployment notes
├── DESIGN-SYSTEM.md         # Design token notes
├── HANDOFF.md               # Session handoff notes
├── PRD.md                   # Product requirements
├── ROADMAP.md               # Development roadmap
└── TIMELINE_KP.md           # KP project timeline
```

---

## 4. Local Development

Wrap heavy commands (`dev`, `build`, `test`) with `nice -n 19` on thermal-constrained machines.

```bash
cd opt1
npm install
cp .env.local.example .env.local
nice -n 19 npm run dev
```

Open `http://localhost:3000`. The dev script runs `next dev --webpack`.

### Useful Commands

```bash
# Type check
npm --prefix opt1 exec -- tsc --noEmit -p opt1/tsconfig.json

# Unit tests (65 tests)
npm --prefix opt1 test

# Production build (webpack)
nice -n 19 npm --prefix opt1 exec -- next build --webpack opt1

# Drizzle ORM (local SQLite file:local.db or Turso cloud)
cd opt1 && npx drizzle-kit generate
cd opt1 && npx drizzle-kit push
cd opt1 && npx drizzle-kit studio
```

---

## 5. Deployment & Environment Variables

Vercel is configured with **Root Directory** set to `opt1`. Always run `vercel --prod` from the repository root (not `--cwd opt1`).

Required and optional environment variables (see `opt1/.env.local.example`):

```env
# Database (Turso libSQL)
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-turso-auth-token

# Better Auth & Google OAuth
BETTER_AUTH_SECRET=random-secret-min-32-chars
BETTER_AUTH_URL=https://artfulijewelry.id
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Admin Console Auth
ADMIN_EMAILS=admin@example.com
ADMIN_PASSWORD=strong-admin-password
ADMIN_SESSION_SECRET=random-secret-min-32-chars

# Transactional Email (Resend)
RESEND_API_KEY=re_xxxxxxxxx
EMAIL_FROM="Artfuli Jewelry <info@artfulijewelry.id>"
EMAIL_NOTIFY_TO=info@artfulijewelry.id

# Midtrans (optional / Snap checkout)
MIDTRANS_IS_PRODUCTION=false
MIDTRANS_SERVER_KEY=
MIDTRANS_CLIENT_KEY=
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=
MIDTRANS_SIGNATURE_KEY=
```

---

## 6. Branch Protection

`main` is protected against force pushes and deletion, requires the `Vercel` status check, requires conversation resolution, and requires pull request review for non-admin contributors.
