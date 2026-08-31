# Bebalek User Authentication Design

## Goal

Make the public **Daftar** and **Masuk** flows operational for Bebalek customers, persist customer accounts in PostgreSQL through the existing Prisma `User` model, establish secure browser sessions, and protect customer account pages without changing the existing admin authentication mechanism.

## Scope

This change implements:

- Customer registration with name, email, phone, password, and password confirmation in the UI.
- Server-side registration validation and duplicate-email/duplicate-phone handling.
- Password hashing and verification using Node.js `crypto.scrypt` with a unique random salt.
- Customer login and logout.
- A signed, HTTP-only customer session cookie.
- `return_url` support so protected account pages send unauthenticated visitors to login and return them after successful login.
- Protection for `/[locale]/account/bookings`, `/trips`, `/favorites`, `/profile`, and `/settings`.
- Session-aware header/mobile navigation so authenticated customers see Account/Logout instead of Login/Register.
- Basic real account content for profile/bookings/trips/favorites/settings using the existing Prisma relations where appropriate.
- Environment documentation for `USER_SESSION_SECRET`.

## Non-goals

This change does not implement booking checkout, payment processing, trip-builder mutations, ride ordering, email/SMS verification, password reset, social login, or full functionality for every remaining placeholder marketing/product page. Those are separate product subsystems.

## Existing Architecture

- Next.js 16 App Router with localized public routes under `/{locale}`.
- PostgreSQL accessed with Prisma 7 and `@prisma/adapter-pg`.
- Existing `User` model already contains `name`, unique `email`, unique optional `phone`, `passwordHash`, `role`, and `status` plus booking/trip/favorite/ride relations.
- Admin authentication is environment-based and uses a signed HTTP-only cookie. Customer auth must remain separate from admin auth.

## Authentication Architecture

### Password storage

`src/lib/auth/password.ts` owns password hashing and verification. Stored values use:

```text
scrypt$<salt-base64url>$<derived-key-base64url>
```

A random 16-byte salt and a 64-byte scrypt output are used. Verification uses constant-time comparison.

### Customer session

`src/lib/auth/session.ts` owns the `bebalek_user` cookie. The payload contains only:

- `userId`
- `email`
- `exp`

The payload is base64url encoded and signed with HMAC-SHA256 using `USER_SESSION_SECRET`. The cookie is `httpOnly`, `sameSite=lax`, `secure` in production, `path=/`, and valid for seven days.

### Current-user lookup

`src/lib/auth/current-user.ts` verifies the cookie and queries Prisma for the current user when a protected server page needs authoritative account state. Only `ACTIVE` customers may continue. Invalid, expired, missing, suspended, disabled, or deleted sessions are treated as unauthenticated.

The site header may use the verified session token to decide whether to show account controls without forcing a database query on every public page.

## API Contracts

### POST `/api/auth/register`

Input JSON:

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "phone": "+628123456789",
  "password": "minimum8a"
}
```

Rules:

- Name: 2-100 characters after trimming.
- Email: valid, lowercase normalized.
- Phone: normalized; Indonesian local `08...` becomes `+628...`; 9-15 digits after country normalization.
- Password: 8-128 characters and must contain at least one letter and one number.
- Email and phone must be unique.
- Role is always `CUSTOMER`; client input cannot set role/status.
- `USER_SESSION_SECRET` and `DATABASE_URL` must be configured before mutation proceeds.

Success: `201` with `{ "ok": true }` and no password/hash data.

Errors: `400` invalid input, `409` duplicate email/phone, `503` missing server configuration, `500` unexpected database error.

### POST `/api/auth/login`

Input JSON: email + password. Email is normalized before lookup. Login only succeeds for an `ACTIVE` user with a valid password hash. Success sets the customer session cookie and returns `200 { "ok": true }`.

Use a generic `401` message for invalid credentials to avoid account enumeration.

### POST `/api/auth/logout`

Clears the customer cookie and returns `200 { "ok": true }`.

## Page Flow

### Registration

`/{locale}/auth/register` renders a real client form. Password confirmation is checked client-side before submission. On success the user is redirected to `/{locale}/auth/login?registered=1`; the login page shows a success notice.

### Login

`/{locale}/auth/login` accepts an optional same-origin, locale-preserving `return_url`. After successful login, the browser navigates to the safe return path; otherwise it goes to `/{locale}/account/profile`.

### Protected account routes

Each account page calls the shared current-user guard. If unauthenticated, it redirects to:

```text
/{locale}/auth/login?return_url=<encoded-current-path>
```

The five account pages show real account state rather than the generic starter placeholder. Empty collections display an explicit empty state.

## Security Requirements

- Passwords are never logged or returned.
- Session cookie is HTTP-only and signed.
- User and admin cookie names/secrets are distinct.
- Client input cannot choose roles or status.
- Login failure response is intentionally generic.
- Return URLs are accepted only when they are local paths beginning with `/{locale}/` and do not begin with `//`.
- Suspended/disabled users cannot log in or access protected pages.
- Database uniqueness remains the final authority; API handling catches Prisma unique-constraint races.

## Database Dependency

The Prisma schema already defines `User`; this feature does not alter the schema. The deployed PostgreSQL database must already contain the `User` table matching the schema. The separate observed `SyncLog` production error is a migration-state issue for Google CMS and is not coupled to customer authentication.

## Testing

Unit tests cover:

- Password hash format and verification, including wrong-password rejection.
- Email and phone normalization/validation.
- Session token creation, validation, tamper rejection, and expiry behavior.
- Safe return URL acceptance/rejection.

Static verification covers TypeScript typecheck, ESLint, and Next.js production build once dependencies are available.

