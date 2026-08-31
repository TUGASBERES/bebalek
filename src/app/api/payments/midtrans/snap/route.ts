import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { buildMidtransSnapPayload, getSnapSessionFromMetadata, midtransAuthorizationHeader, midtransSnapEndpoint } from "@/lib/payments/midtrans";
import { calculateBookingSnapshotFromRoom } from "@/lib/finance/pricing";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return NextResponse.json({ error: "Pembayaran QRIS/VA masih dalam tahap konfigurasi." }, { status: 503 });
  const body = await request.json().catch(() => null) as { bookingId?: unknown } | null;
  const bookingId = typeof body?.bookingId === "string" ? body.bookingId : "";
  if (!bookingId) return NextResponse.json({ error: "Booking tidak valid." }, { status: 400 });

  const { prisma } = await import("@/lib/prisma");
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId: user.id },
    select: { id: true, bookingCode: true, totalAmount: true, status: true, checkIn: true, checkOut: true, partnerNetAmount: true, platformFeeRate: true, property: { select: { name: true } }, roomType: { select: { name: true, partnerNetRate: true, approvalMarkup: true, retailMarkup: true, rateStatus: true } } },
  });
  if (!booking) return NextResponse.json({ error: "Booking tidak ditemukan." }, { status: 404 });
  if (!["VERIFIED", "AWAITING_PAYMENT", "PAYMENT_EXPIRED"].includes(booking.status)) return NextResponse.json({ error: "Booking belum siap untuk dibayar." }, { status: 409 });
  const grossAmount = Math.round(Number(booking.totalAmount));
  if (!Number.isInteger(grossAmount) || grossAmount <= 0) return NextResponse.json({ error: "Total booking tidak valid." }, { status: 409 });
  if (Number(booking.partnerNetAmount) <= 0) {
    if (booking.roomType.rateStatus !== "APPROVED" || booking.roomType.partnerNetRate === null) return NextResponse.json({ error: "Harga kamar belum disetujui Admin Bebalek." }, { status: 409 });
    const nights = Math.max(1, Math.round((booking.checkOut.getTime() - booking.checkIn.getTime()) / 86400000));
    const snapshot = calculateBookingSnapshotFromRoom({ nights, totalAmount: grossAmount, partnerNetRate: Number(booking.roomType.partnerNetRate), approvalMarkup: Number(booking.roomType.approvalMarkup), retailMarkup: Number(booking.roomType.retailMarkup), platformFeeRate: Number(booking.platformFeeRate) || 10 });
    await prisma.booking.update({ where: { id: booking.id }, data: snapshot });
  }

  const existingPayment = await prisma.payment.findFirst({
    where: { bookingId: booking.id, provider: "MIDTRANS", status: "PENDING", expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    select: { id: true, metadata: true },
  });
  if (existingPayment) {
    const existingSnap = getSnapSessionFromMetadata(existingPayment.metadata);
    if (existingSnap) return NextResponse.json({ ok: true, paymentId: existingPayment.id, token: existingSnap.token, redirectUrl: existingSnap.redirectUrl, sandbox: process.env.MIDTRANS_IS_PRODUCTION !== "true", reused: true });
    return NextResponse.json({ error: "Transaksi pembayaran sedang diproses. Coba lagi setelah beberapa saat atau gunakan transfer manual." }, { status: 409 });
  }

  const orderId = `${booking.bookingCode}-${randomUUID().replaceAll("-", "").slice(0, 10)}`.slice(0, 50);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  const payment = await prisma.payment.create({ data: { bookingId: booking.id, provider: "MIDTRANS", reference: orderId, method: "QRIS_OR_VA", amount: booking.totalAmount, status: "PENDING", expiresAt }, select: { id: true } });

  const payload = buildMidtransSnapPayload({ orderId, grossAmount, customerName: user.name, customerEmail: user.email, customerPhone: user.phone, itemName: `${booking.property.name} - ${booking.roomType.name}` });
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
  try {
    const response = await fetch(midtransSnapEndpoint(isProduction), { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: midtransAuthorizationHeader(serverKey) }, body: JSON.stringify(payload), cache: "no-store" });
    const result = await response.json().catch(() => ({})) as { token?: string; redirect_url?: string; error_messages?: string[] };
    if (!response.ok || !result.redirect_url) {
      await prisma.payment.update({ where: { id: payment.id }, data: { status: "FAILED", providerStatus: "CREATE_FAILED", metadata: result } });
      return NextResponse.json({ error: result.error_messages?.join(" ") || "Midtrans gagal membuat transaksi." }, { status: 502 });
    }
    await prisma.$transaction([
      prisma.payment.update({ where: { id: payment.id }, data: { providerStatus: "PENDING", metadata: result as never } }),
      prisma.booking.update({ where: { id: booking.id }, data: { status: "AWAITING_PAYMENT", paymentDeadline: expiresAt } }),
    ]);
    return NextResponse.json({ ok: true, paymentId: payment.id, token: result.token, redirectUrl: result.redirect_url, sandbox: !isProduction });
  } catch (error) {
    console.error("[payments/midtrans/snap] create failed", error);
    await prisma.payment.update({ where: { id: payment.id }, data: { status: "FAILED", providerStatus: "NETWORK_ERROR" } }).catch(() => undefined);
    return NextResponse.json({ error: "Tidak dapat terhubung ke Midtrans." }, { status: 502 });
  }
}
