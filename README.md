# The Head Shape Clinic website

Public website and staff console for The Head Shape Clinic, built from the product requirements document (PRD).

- **Public site:** home, team directory and profiles, condition and treatment pages, parent resources (blog) and articles, contact and consultation request.
- **Consultation requests:** one short form, validated in the browser and on the server, idempotent, rate limited, with contact details encrypted at rest.
- **Staff console (`/admin`):** request queue, clinical review and publishing workflow, and settings (fee, payment link, phone numbers, service coverage).

## Stack

| Part | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, Tailwind CSS 4 |
| Database | Neon Postgres through Drizzle ORM (`@neondatabase/serverless`, HTTP driver) |
| Validation | zod 4, libphonenumber-js |
| Auth | Signed HTTP-only session cookie (jose, HS256), scrypt password hashes |
| Encryption | AES-256-GCM for request contact fields |
| Tests | vitest |

Public pages use ISR (`revalidate = 300`) and are revalidated on demand when staff publish. Unknown paths return a real 404. Retired legacy paths (`/ols`, `/ols/products`) return 410.

## Getting started

```bash
npm install
cp .env.example .env      # fill in the values
npm run db:migrate        # apply drizzle/ migrations
npm run db:seed           # load content/, people, venues, coverage, settings and the first admin
npm run dev
```

`npm run db:seed` is idempotent. `npm run db:seed -- --force` overwrites seeded content.

`npm run db:sync-legacy` applies `content/legacy-port.ts`: sections, photos, videos and pages the first migration missed from the old site. It writes each change as a new page revision (the old one stays in the history), skips anything already applied, and supports `-- --dry-run`. Run it once after the code that renders the new blocks is deployed.

Other scripts: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run db:generate` (after editing `src/db/schema.ts`).

## Project layout

```
content/            Migrated page, article and people data (committed seed source)
drizzle/            SQL migrations
scripts/seed.ts     Database seed
src/app/(site)/     Public pages
src/app/admin/      Staff console and server actions
src/app/api/        Request intake API and notification retry job
src/components/     Shared UI
src/db/             Drizzle schema and clients
src/lib/            Content queries, blocks, JSON-LD, intake, auth, crypto
src/proxy.ts        Request proxy: 410s, tracking-parameter cleanup, admin gate
tests/              Unit tests
```

## Staff roles

| Role | Can |
|---|---|
| `editor` | Create and edit drafts, submit for review |
| `reviewer` | Approve or request changes (not on revisions they wrote) |
| `publisher` | Publish approved revisions, restore earlier approved revisions, approve coverage |
| `front_desk` | View and work consultation requests |
| `admin` | Everything except clinical review and publishing; settings and page status |

The seed creates one account from `ADMIN_EMAIL` / `ADMIN_PASSWORD` with the `admin`, `editor` and `front_desk` roles. Add reviewers and publishers by inserting into `staff_users` (use `hashPassword` from `src/lib/crypto.ts`).

Publishing checks a hash of the approved revision, so content changed after approval cannot go live without another review.

## Before launch

- [ ] Rotate the Neon database password (it was shared in chat) and update `DATABASE_URL`.
- [ ] Get privacy sign-off for storing requests in Neon `ap-southeast-1` (Singapore), or point `INTAKE_DATABASE_URL` at an approved environment.
- [ ] Clinical review of every migrated page. All migrated content is marked as not yet reviewed, so no reviewer line is shown.
- [ ] Clinical review of `/positional-brachycephaly-1`, restored from the old site by `npm run db:sync-legacy`.
- [ ] Confirm the video consultation fee and Razorpay links in **Settings**, then tick "checked by operations" to show the pay button.
- [ ] Approve or remove Pune, Ahmedabad and Lucknow in **Settings → Service coverage**.
- [ ] Confirm clinic opening hours (shown as "By appointment" until set). The old site's widget showed 09:00 am to 05:00 pm; the seeded venue says 11:00 to 19:00.
- [ ] Replace images still served from the old GoDaddy CDN. The hero and article images are stock or Getty images whose licences may not transfer.
- [ ] Set `NOTIFY_WEBHOOK_URL` so staff are told about new requests, and set `CRON_SECRET` for the retry schedule in `vercel.json`.
- [ ] Add staff MFA (not built yet).
- [ ] Clinical review of the BUMI pillow page. Its information and photos were restored (2026-12-16) without the Buy Now link; enquiries go to phone or WhatsApp.

## Environment variables

See `.env.example`. Never commit `.env`.
