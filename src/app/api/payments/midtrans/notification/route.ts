import { NextResponse } from "next/server";
import { canAutoConfirmBooking, mapMidtransTransactionStatus, mergePaymentStatus, verifyMidtransSignature } from "@/lib/payments/midtrans";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY; if (!serverKey) return NextResponse.json({ error: "Midtrans belum dikonfigurasi." }, { status: 503 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null; if (!body) return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  const orderId = String(body.order_id ?? ""), statusCode = String(body.status_code ?? ""), grossAmount = String(body.gross_amount ?? ""), signatureKey = String(body.signature_key ?? "");
  if (!orderId || !statusCode || !grossAmount || !signatureKey) return NextResponse.json({ error: "Field notifikasi tidak lengkap." }, { status: 400 });
  if (!verifyMidtransSignature({ orderId, statusCode, grossAmount, signatureKey, serverKey })) return NextResponse.json({ error: "Signature tidak valid." }, { status: 401 });
  const incomingStatus = mapMidtransTransactionStatus({ transaction_status: String(body.transaction_status ?? ""), status_code: statusCode, fraud_status: String(body.fraud_status ?? "") });
  const { prisma } = await import("@/lib/prisma"); const payment = await prisma.payment.findUnique({ where: { reference: orderId }, select: { id: true, bookingId: true, paidAt: true, status: true, booking: { select: { status: true } } } }); if (!payment) return NextResponse.json({ ok: true, ignored: true });
  const status = mergePaymentStatus(payment.status, incomingStatus);
  const now = new Date(); const providerStatus = String(body.transaction_status ?? "");
  const bookingData = status === "PAID" && canAutoConfirmBooking(payment.booking.status) ? { status: "CONFIRMED" as const, paidAt: now, confirmedAt: now } : status === "EXPIRED" ? { status: "PAYMENT_EXPIRED" as const } : status === "CANCELLED" ? { status: "CANCELLED" as const, cancelledAt: now } : status === "FAILED" ? { status: "AWAITING_PAYMENT" as const } : null;
  await prisma.$transaction(async (tx) => {
    await tx.payment.update({ where: { id: payment.id }, data: { status, providerStatus, method: String(body.payment_type ?? "") || undefined, paidAt: status === "PAID" ? (payment.paidAt ?? now) : payment.paidAt, metadata: body as never } });
    if (bookingData) await tx.booking.update({ where: { id: payment.bookingId }, data: bookingData });
  });
  return NextResponse.json({ ok: true, status });
}
