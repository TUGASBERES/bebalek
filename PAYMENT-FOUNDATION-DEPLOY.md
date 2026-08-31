# Bebalek Pricing & Payment Foundation — Deploy Order

This release adds layered room pricing, payment administration, Midtrans sandbox webhook handling, and manual partner payout recording.

## 1. Database first
Before deploying the new application code, run the SQL in:

`prisma/payment-foundation-upgrade.sql`

against the same PostgreSQL database used by Vercel `DATABASE_URL`.

The upgrade is additive: it adds price snapshot fields and a PartnerPayout table. It does not rename or delete existing columns.

## 2. Vercel environment variables
Keep Midtrans in sandbox initially:

- `MIDTRANS_IS_PRODUCTION=false`
- `MIDTRANS_SERVER_KEY=<sandbox server key>`
- `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=<sandbox client key>`

Do not commit real keys to GitHub.

The webhook endpoint is:

`https://bebalek.vercel.app/api/payments/midtrans/notification`

Configure it as the Midtrans sandbox HTTP notification URL only after the deployment is live.

## 3. Admin workflow
1. Admin → Properti → Kamar & Harga.
2. Enter Partner Net Rate, Approval Markup, and Retail Markup.
3. Mark the room price APPROVED when ready.
4. Existing customer bookings with status `VERIFIED`, `AWAITING_PAYMENT`, or `PAYMENT_EXPIRED` can start payment from Account → Booking.
5. **Bayar QRIS / Virtual Account** creates a Midtrans Snap transaction and redirects to the sandbox payment page.
6. **Transfer Bank Manual** shows the configured Bebalek bank account and creates a PENDING manual payment for Admin verification.
7. Manual transfers are reviewed in Admin → Pembayaran.
8. Partner payout is recorded only for bookings with status COMPLETED and `partnerPayable > 0`.

## 4. Pricing example
Partner Net Rate: Rp350.000
Approval Markup: Rp50.000
Retail Markup: Rp100.000
Public Selling Rate: Rp500.000
Gross margin before gateway/tax/other cost: Rp150.000

The internal 10% Platform Fee is a reporting allocation, not an extra transfer. Tax defaults to 0 and must be configured based on the actual legal/tax treatment later.

## 5. Important scope limits
- Public booking creation/search-to-book flow is not included yet; payment actions work for booking records that already exist and have passed admin verification.
- Midtrans remains sandbox-only until merchant onboarding is complete and `MIDTRANS_IS_PRODUCTION=true` is deliberately configured.
- Automated disbursement is not included.
- Partner self-service submission is the next phase.
- Existing Google CMS SyncLog production migration issue is separate from this release.
