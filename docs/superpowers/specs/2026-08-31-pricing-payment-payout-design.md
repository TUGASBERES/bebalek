# Bebalek Pricing, Payment, and Partner Payout Design

## Goal
Build the first production-ready financial foundation for Bebalek with Midtrans sandbox checkout, while keeping live/production money movement disabled until merchant onboarding is ready.

## Pricing model
Bebalek uses three pricing layers per room/night:
1. Partner Net Rate — amount owed to the property partner.
2. Approval Markup — admin adjustment applied while reviewing partner pricing.
3. Retail Markup — additional Bebalek selling markup.

Public Selling Rate = Partner Net Rate + Approval Markup + Retail Markup.
The customer sees only Public Selling Rate. Partner and customer never see Bebalek internal margin breakdown.

Bebalek also records an internal Platform Fee allocation (default 10% of customer selling amount) for reporting. It does not create a second transfer; the entire customer payment already settles to the Bebalek merchant account.

## Booking financial snapshot
Every booking stores the financial values at booking time so future room-rate changes never rewrite old transactions: partner net amount, approval markup, retail markup, platform fee rate/amount, discount, tax, gateway fee, other cost, partner payable, gross margin, and estimated net margin.

Tax is configurable and defaults to zero. No 12% tax is hard-coded.

## Room price approval
Room types can be DRAFT, PENDING_REVIEW, APPROVED, or REJECTED. Admin can enter/review partner net rate, approval markup, retail markup, and resulting selling price. Date-specific RoomRate records use the same layered pricing model.

## Payment model
Initial supported methods are QRIS, Virtual Account, and manual bank transfer. Midtrans Snap transaction creation is sandbox-first and enabled only when environment keys are present; existing verified bookings can redirect customers to the Midtrans sandbox payment page.

Midtrans webhooks are verified with SHA-512 using order_id + status_code + gross_amount + server key and processed idempotently. Successful gateway or manually verified payment updates Payment and Booking consistently.

## Manual transfer
Manual transfers can store proof URL, verification timestamp, and verifier. Admin can approve or reject pending manual payments.

## Partner payout
Partner payout remains manual in phase 1. Only COMPLETED bookings are eligible. Admin records bank destination, reference, proof, paid timestamp, and status. Automated disbursement is explicitly out of scope.

## Admin Center
Add navigation and screens for:
- Kamar & Harga
- Pembayaran
- Payout Mitra

Property list links directly to its Kamar & Harga page.

## Migration safety
Existing production rows must remain valid. New financial columns use nullable/default values. No destructive rename or removal is performed. Because the repository has no Prisma migration history, ship a reviewed SQL upgrade script rather than pretending an automatic migration can safely baseline the existing production database.

## Out of scope for this phase
- Partner self-service portal and partner price submission UI
- Full customer booking creation/availability engine
- Production/live Midtrans activation
- Automated payout/disbursement
- Refund automation
- Tax determination or tax advice
