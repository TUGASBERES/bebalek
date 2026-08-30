# Bebalek V2 Architecture

## Product graph

```text
Stay ─────┐
          ├── Trip Saya ── Account
Destinasi ┤
          ├── Ride
Trip ─────┘
```

## Location hierarchy

```text
Region -> Area -> Property / Destination
```

Primary regions:

- Lombok Tengah
- Lombok Timur
- Lombok Utara
- Lombok Barat
- Mataram

## Content architecture

```text
Google Drive  ── media/documents ──┐
                                   ├─ Sync layer -> PostgreSQL -> Next.js
Google Sheets ── editorial metadata┘

Users / Bookings / Payments / Inventory / Trips -> PostgreSQL only
```

## Localization

`src/i18n/config.ts` owns supported locales and writing direction.
`src/i18n/messages.ts` owns interface copy.

The public app uses `/{locale}/...`. Arabic sets RTL direction. The language selector changes only the locale segment, preserving the rest of the current route.

## Admin starter authentication

`/admin/login` validates `ADMIN_EMAIL` and `ADMIN_PASSWORD` from environment variables and creates an 8-hour HTTP-only, same-site signed cookie using `ADMIN_SESSION_SECRET`.

This is suitable for bringing up the greenfield admin surface. Replace it with database-backed hashed staff credentials or SSO before expanding internal staff access.

## No dead controls

Visible interactive controls must have a real route or action. Transaction buttons should not be exposed until their backend workflow exists.
