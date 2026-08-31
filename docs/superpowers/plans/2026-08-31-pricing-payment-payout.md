# Pricing Payment Payout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add layered room pricing, payment administration, Midtrans sandbox checkout/webhooks, manual transfer fallback, and manual partner payout tracking to Bebalek.

**Architecture:** Extend the Prisma financial model without destructive changes, put all money calculations in pure tested helpers, expose admin APIs/screens around those helpers, and keep Midtrans behind environment configuration. Existing bookings remain readable through defaulted snapshot columns.

**Tech Stack:** Next.js 16 App Router, React 19, Prisma 7/PostgreSQL, Node 22, native fetch/crypto.

**Spec:** `docs/superpowers/specs/2026-08-31-pricing-payment-payout-design.md`

## Global Constraints
- Public selling price = partner net + approval markup + retail markup.
- Platform fee defaults to 10% for reporting and does not create another fund transfer.
- Tax defaults to 0 and is never hard-coded to 12%.
- Midtrans stays sandbox-first and live keys are not committed.
- Existing rows must remain valid after schema upgrade.
- Automated partner disbursement is out of scope.

---

### Task 1: Pricing and payment domain helpers
**Files:**
- Create: `src/lib/finance/pricing.ts`
- Create: `src/lib/payments/midtrans.ts`
- Test: `tests/finance/pricing.test.mjs`
- Test: `tests/payments/midtrans.test.mjs`

**Interfaces:**
- Produces: `calculateRoomPrice`, `calculateBookingFinance`, `calculateMidtransSignature`, `mapMidtransTransactionStatus`.

- [ ] Write failing tests for layered room price and booking margin snapshots.
- [ ] Run tests and verify missing-module failure.
- [ ] Implement minimal pure helpers.
- [ ] Run tests until green.

### Task 2: Admin room input validation
**Files:**
- Create: `src/lib/admin/room-validation.ts`
- Test: `tests/admin/room-validation.test.mjs`

**Interfaces:**
- Produces: `parseRoomAdminInput` for admin room APIs.

- [ ] Write failing tests for positive price rules, selling-price derivation, status validation, and capacity/room-count validation.
- [ ] Verify RED.
- [ ] Implement parser using finance helper.
- [ ] Verify GREEN.

### Task 3: Prisma financial schema and SQL upgrade
**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/payment-foundation-upgrade.sql`

**Interfaces:**
- Adds `RateApprovalStatus`, `PayoutStatus`, room financial fields, booking snapshot fields, payment verification fields, and `PartnerPayout`.

- [ ] Add only additive/defaulted schema changes.
- [ ] Add idempotent PostgreSQL upgrade SQL matching schema.
- [ ] Review that no existing column is removed or renamed.

### Task 4: Admin Kamar & Harga
**Files:**
- Create: `src/app/admin/properties/[id]/rooms/page.tsx`
- Create: `src/components/admin/RoomPriceForm.tsx`
- Create: `src/components/admin/RoomAdminActions.tsx`
- Create: `src/app/api/admin/rooms/route.ts`
- Create: `src/app/api/admin/rooms/[id]/route.ts`
- Modify: `src/app/admin/properties/page.tsx`

**Interfaces:**
- Admin can create/edit/delete room types and layered prices. Deletion is blocked when bookings exist.

- [ ] Implement page data loading and empty/database-warning states.
- [ ] Implement client form and row actions.
- [ ] Implement authenticated APIs using `parseRoomAdminInput`.
- [ ] Add direct Kamar & Harga link from property list.

### Task 5: Admin payments and manual verification
**Files:**
- Create: `src/app/admin/payments/page.tsx`
- Create: `src/components/admin/PaymentAdminActions.tsx`
- Create: `src/app/api/admin/payments/[id]/route.ts`

**Interfaces:**
- Admin lists payment records and can approve/reject manual bank transfer payments.

- [ ] Add payment list with booking/property/method/status/amount.
- [ ] Implement manual approve/reject API guarded by admin session and provider/method.
- [ ] Approve updates Payment and Booking atomically.

### Task 6: Midtrans sandbox checkout and webhook
**Files:**
- Create: `src/app/api/payments/midtrans/notification/route.ts`
- Create: `src/app/api/payments/midtrans/snap/route.ts`
- Create: `src/app/api/payments/manual/route.ts`
- Create: `src/components/payment/BookingPaymentActions.tsx`
- Modify: `src/app/[locale]/account/bookings/page.tsx`
- Modify: `.env.example`

**Interfaces:**
- Customer payment endpoints create sandbox Snap/manual transactions; public Midtrans notification endpoint validates signature and updates a known payment by `reference=order_id`.

- [ ] Create sandbox Snap transaction for a verified customer booking.
- [ ] Create/reuse manual transfer payment with configured Bebalek bank details.
- [ ] Reject missing server key and invalid signatures.
- [ ] Map Midtrans status to Bebalek payment status and protect terminal states from stale notifications.
- [ ] Process notification idempotently and update booking on successful settlement/capture.
- [ ] Document sandbox env keys only.

### Task 7: Partner payout admin
**Files:**
- Create: `src/app/admin/payouts/page.tsx`
- Create: `src/components/admin/PayoutAdminActions.tsx`
- Create: `src/app/api/admin/payouts/[bookingId]/route.ts`

**Interfaces:**
- COMPLETED bookings with partner payable can be recorded as PAID manually with reference/proof/bank snapshot.

- [ ] List completed bookings and existing payout status.
- [ ] Implement paid recording API and duplicate protection.
- [ ] Keep automatic disbursement out of scope.

### Task 8: Admin navigation, dashboard and deployment docs
**Files:**
- Modify: `src/components/admin/AdminShell.tsx`
- Modify: `src/components/admin/AdminMobileNav.tsx`
- Modify: `src/app/globals.css`
- Modify: `package.json`
- Create: `PAYMENT-FOUNDATION-DEPLOY.md`

**Interfaces:**
- Admin navigation exposes financial modules and deployment documentation explains the safe rollout order.

- [ ] Add navigation entries.
- [ ] Add styling for finance cards/forms.
- [ ] Add test scripts for finance/payment tests.
- [ ] Document required SQL upgrade, environment variables, and safe deployment order.

### Task 9: Verification and patch package
- [ ] Run finance/payment/admin/auth unit suites.
- [ ] Syntax-check non-TSX TypeScript changed files with Node strip-types where possible.
- [ ] Validate ZIP integrity.
- [ ] Build a patch-only ZIP relative to the Admin Center package; exclude generated `tsconfig.tsbuildinfo`.
