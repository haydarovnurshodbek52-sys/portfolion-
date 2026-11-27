# Nurshodbek Haydarov Portfolio

Next.js App Router portfolio with PostgreSQL/Prisma content APIs, a protected admin dashboard, contact inbox, image library, and a lazily loaded React Three Fiber hero scene.

## Requirements

- Node.js 20.9 or newer
- PostgreSQL 14 or newer
- npm

## Local setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `SESSION_SECRET`, `RATE_LIMIT_SALT`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
2. Use a unique session secret of at least 32 characters, a rate-limit salt of at least 16 characters, and an admin password of at least 12 characters. Keep `.env` private.
3. Install dependencies and generate the Prisma client:

	```powershell
	npm install
	npm run db:generate
	```

4. Create database tables and the first administrator:

	```powershell
	npm run db:migrate -- --name init
	npm run admin:create
	```

	The setup script hashes the password with bcrypt before saving it. It can be rerun to rotate the configured admin password.

5. Start the site with `npm run dev`, then open `http://localhost:3000`. The root redirects to `/uz`; Russian and English use `/ru` and `/en`. Admin access is available from the header at `/admin/login`.

## Database and content

The Prisma schema is in `prisma/schema.prisma`. Project, service, skill, testimonial, and site-setting translations are stored in optional JSON fields; old rows remain valid and each missing translation falls back to the existing Uzbek/base text. Contact messages retain the language used to submit them.

For a fresh database, use `npm run db:migrate -- --name init`. For a database created by an earlier portfolio version with existing records, back it up and run `npx prisma db push` to add only nullable translation columns and a `locale` column with the `uz` default; no existing content fields are dropped. Use migrations for subsequent production schema changes. No projects or testimonials are invented; add real content in the admin dashboard and edit each translatable field using the UZ/RU/EN tabs.

## Admin security

- Admin credentials are provisioned server-side and are never embedded in frontend code.
- Passwords use bcrypt. Sessions use a signed JWT in an HttpOnly, SameSite=Strict cookie with an eight-hour expiry; Secure is enabled in production.
- Admin API operations verify the active user in PostgreSQL and check request origin. Login attempts and contact submissions use PostgreSQL-backed limits with salted, hashed identifiers.
- Password recovery is intentionally not enabled in this first version. Rotate the password in the private environment and rerun `npm run admin:create`.

## Media storage

Local development uploads JPG, PNG, and WebP images up to 5 MB into `public/uploads/`, which is ignored by Git. Production uploads require a public-read Supabase Storage bucket configured with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET`. The service-role key is server-only and must not use the `NEXT_PUBLIC_` prefix.

## Checks

```powershell
npm run lint
npm run typecheck
npm run build
```

The contact form and admin APIs need a reachable PostgreSQL database and applied migration. Without those, database-backed actions return a service-unavailable response while the public page retains truthful empty states.

## Deployment

1. Provision PostgreSQL and, for uploads, Supabase Storage.
2. Configure `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `SESSION_SECRET`, `RATE_LIMIT_SALT`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in the host's private environment; add the storage variables for media.
3. Run `npm run db:deploy` as a release step, build, then deploy the Next.js application.
4. Run `npm run admin:create` securely once. Do not commit `.env` or print its values in CI logs.

The WebGL scene loads on the client, remains active on mobile at reduced pixel density, supports pointer/touch input and native scrolling, honors reduced-motion preferences, and retains a CSS fallback. The dashboard sidebar becomes a hamburger drawer on small screens; media upload accepts images from the device file picker.
