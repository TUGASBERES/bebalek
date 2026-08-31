# Bebalek V2 — Professional Starter

Greenfield Next.js starter for Bebalek: **Stay + Destinasi + Trip + Ride** with Lombok-first information architecture.

## Included in this revision

- Official Bebalek logo (`public/logo-bebalek.png`) rendered with `object-fit: contain` so it is never cropped.
- Brand palette based on the logo: teal, deep blue, and gold accent.
- Professional homepage with booking search (location, check-in, check-out, guests).
- Large Senggigi hero photo immediately below the booking search, plus Mandalika and Sembalun destination photography.
- 10 locale routes: `id`, `en`, `ar`, `zh`, `ja`, `ko`, `de`, `fr`, `nl`, `es`.
- Searchable language selector that preserves the current route when switching language.
- Arabic RTL support.
- Mobile hamburger/drawer for the public website.
- Admin login at `/admin/login` and protected dashboard at `/admin/dashboard`.
- Mobile hamburger for the admin dashboard.
- Google Sheets + Google Drive CMS environment placeholders.
- Prisma/Vercel fix: `prisma generate` no longer requires `DATABASE_URL` to exist during install.
- Node pinned to `22.x` for predictable Vercel builds.

## Local setup

```bash
cp .env.example .env
npm install
npm run db:generate
docker compose up -d
npm run db:migrate -- --name init
npm run db:seed
npm run dev
```

Open:

- Public Indonesian: `http://localhost:3000/id`
- Public English: `http://localhost:3000/en`
- Admin: `http://localhost:3000/admin/login`

## Vercel environment variables

At minimum, for database-backed features:

```env
DATABASE_URL="postgresql://..."
```

Recommended for migrations/tooling:

```env
DIRECT_URL="postgresql://..."
```

Admin starter authentication:

```env
ADMIN_EMAIL="your-admin-email"
ADMIN_PASSWORD="use-a-strong-unique-password"
ADMIN_SESSION_SECRET="use-at-least-32-random-characters"
```

Google CMS:

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=""
GOOGLE_PRIVATE_KEY=""
GOOGLE_MASTER_SHEET_ID=""
GOOGLE_DRIVE_ROOT_FOLDER_ID=""
```

> `ADMIN_PASSWORD` is intentionally an environment-only starter mechanism. Before broad production use, move staff accounts to PostgreSQL with hashed passwords/SSO and role-based access control.

## Data ownership

**PostgreSQL**
- users / auth
- room inventory
- bookings
- payments
- trips
- favorites
- ride orders

**Google Sheets**
- regions / areas
- editorial Stay metadata
- destination metadata
- content
- trending curation
- SEO
- FAQ / footer metadata

**Google Drive**
- Stay photos
- destination photos
- editorial media
- partner/legal documents

Google Sheets is not the transaction database.

## Language system

The public route always starts with a locale:

```text
/id
/en
/ar
/zh
/ja
/ko
/de
/fr
/nl
/es
```

The language picker filters by native language name, English name, or locale code and keeps the user on the equivalent current route.

Translations live in:

```text
src/i18n/config.ts
src/i18n/messages.ts
```

The homepage, navigation, booking search, core marketing sections, and language UI are localized. Remaining content modules should use the same dictionary approach as they are implemented.

## Photo credits

Homepage photography is loaded from Unsplash using its image CDN:

- Senggigi — Megaswara Rizqy: https://unsplash.com/photos/an-aerial-view-of-a-beach-with-boats-in-the-water-oQ5_smzfWDk
- Mandalika — Afif Ramdhasuma: https://unsplash.com/photos/an-aerial-view-of-an-island-in-the-middle-of-the-ocean-VLZWdtcTyNk
- Sembalun — Johnny Africa: https://unsplash.com/photos/a-view-of-a-valley-with-mountains-in-the-background-OXcjt2e5Z5A

See the Unsplash License for usage terms.

## Important routes

```text
/{locale}                       Homepage
/{locale}/stay                  Stay
/{locale}/destinasi             Destinations
/{locale}/trip                  Trip
/{locale}/ride                  Ride
/{locale}/cerita                Stories
/{locale}/account/trips         My Trip
/{locale}/account/bookings      My Bookings
/admin/login                    Admin login
/admin/dashboard                Admin dashboard
```

## Deployment note

`prisma.config.ts` intentionally uses:

```ts
process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? ""
```

This prevents Vercel `postinstall -> prisma generate` from crashing only because `DATABASE_URL` was not injected during dependency installation. Runtime database features still require a real PostgreSQL connection string.

## Google CMS sync (added)

Admin route:

```text
/admin/google
```

The page performs a real connection check against the configured spreadsheet and Drive root folder. The **Sinkronkan Sekarang** button calls:

```text
POST /api/admin/google/sync
```

Persisted in the current Prisma schema:

- REGIONS
- AREAS
- STAYS
- ROOM_TYPES
- AMENITIES
- PROPERTY_AMENITIES
- DESTINATION_CATEGORIES
- DESTINATIONS
- RIDE_ROUTES
- SEO

Read + validated/staged for the next CMS-model sprint:

- TRIP_ROUTES
- CONTENT
- TRENDING
- FAQ
- FOOTER
- LANGUAGES

Google Drive `featured_drive_file_id` values can be served through the authenticated server-side proxy:

```text
/api/media/google/{fileId}
```

This lets the Drive asset remain readable by the service account without making the source folder public.

Install dependencies after pulling this revision:

```bash
npm install
```

Optional local connectivity check:

```bash
npm run cms:check
```


## Customer authentication

Customer registration and login are available at:

```text
/{locale}/auth/register
/{locale}/auth/login
```

Customer accounts are persisted in PostgreSQL using the existing Prisma `User` model. Passwords are stored as salted scrypt hashes. Browser sessions use the signed, HTTP-only `bebalek_user` cookie. Add a separate production secret in Vercel:

```env
USER_SESSION_SECRET="at-least-32-random-characters"
```

The account routes `/account/profile`, `/account/bookings`, `/account/trips`, `/account/favorites`, and `/account/settings` require a valid active `CUSTOMER` session and redirect unauthenticated visitors to the localized login route with `return_url`.

The deployed PostgreSQL database must contain the `User` table matching `prisma/schema.prisma`.

## Admin Center — Users & Properties

Admin Center kini memiliki modul database-native untuk:

- `/admin/dashboard` — metrik pengguna, properti, dan booking dari PostgreSQL.
- `/admin/users` — registrasi pengguna, pencarian/filter, role, status, dan status verifikasi.
- `/admin/properties` — daftar properti, status, jumlah kamar/booking, edit dan hapus aman.
- `/admin/properties/new` — admin menambahkan properti langsung ke PostgreSQL.
- `/admin/properties/[id]/edit` — admin memperbarui properti.

Properti baru default `DRAFT`. Penghapusan ditolak bila properti sudah memiliki booking; gunakan `INACTIVE` untuk menjaga histori data.

Pada fase Admin Center awal, CRUD properti tidak memerlukan perubahan schema. Fase Pricing/Payment setelahnya menambah schema finance secara aditif melalui `prisma/payment-foundation-upgrade.sql`. Upload binary image langsung masih belum tersedia; `featuredImage` menerima URL publik atau route media Google Drive yang valid.


## Pricing, Payments & Partner Payout

Bebalek now supports the finance foundation for the agreed net-rate model:

```text
Partner Net Rate -> Approval Markup -> Retail Markup -> Public Selling Rate
```

Example: Rp350.000 partner net + Rp50.000 approval markup + Rp100.000 retail markup = Rp500.000 public rate. The 10% Platform Fee is stored as an internal reporting allocation; it is not a second transfer deducted from the partner's agreed net rate. Tax defaults to 0 and remains a configurable snapshot field until Bebalek's actual tax treatment is finalized.

Admin routes:

- `/admin/rates` — room pricing overview.
- `/admin/properties/[id]/rooms` — create/edit room types and layered pricing.
- `/admin/bookings` — booking verification and lifecycle.
- `/admin/payments` — Midtrans/manual payment monitoring and manual verification.
- `/admin/payouts` — record manual partner payouts after completed stays.

Customer account bookings can initiate Midtrans Snap sandbox (QRIS/Virtual Account) or manual bank transfer once a booking is ready for payment. Midtrans HTTP notifications are verified server-side and update payment/booking status idempotently.

Before deploying this feature, run `prisma/payment-foundation-upgrade.sql` against the production PostgreSQL database, then add the Midtrans/manual-bank environment variables documented in `.env.example`. See `PAYMENT-FOUNDATION-DEPLOY.md` for the exact deployment order.
