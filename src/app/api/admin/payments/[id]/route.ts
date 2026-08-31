import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { canVerifyManualPayment } from "@/lib/admin/payment-validation";
export const runtime = "nodejs";
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null) as { action?: unknown } | null; const action = typeof body?.action === "string" ? body.action : ""; if (!['approve','reject'].includes(action)) return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
  const { id } = await params; const { prisma } = await import("@/lib/prisma"); const payment = await prisma.payment.findUnique({ where: { id }, include: { booking: { select: { id: true, status: true } } } }); if (!payment) return NextResponse.json({ error: "Pembayaran tidak ditemukan." }, { status: 404 });
  const manual = payment.provider.toUpperCase() === "MANUAL" || payment.method === "BANK_TRANSFER_MANUAL"; if (!manual) return NextResponse.json({ error: "Hanya transfer manual yang dapat diverifikasi dari Admin Center." }, { status: 409 });
  if (!canVerifyManualPayment(payment.status, payment.booking.status)) return NextResponse.json({ error: "Pembayaran ini sudah diproses atau booking tidak lagi dalam status pembayaran." }, { status: 409 });
  const now = new Date();
  if (action === "approve") {
    await prisma.$transaction([prisma.payment.update({ where: { id }, data: { status: "PAID", paidAt: payment.paidAt ?? now, verifiedAt: now, verifiedBy: session.email, providerStatus: "MANUALLY_VERIFIED" } }), prisma.booking.update({ where: { id: payment.booking.id }, data: { status: "CONFIRMED", paidAt: now, confirmedAt: now } })]);
  } else {
    await prisma.$transaction([prisma.payment.update({ where: { id }, data: { status: "FAILED", verifiedAt: now, verifiedBy: session.email, providerStatus: "MANUALLY_REJECTED" } }), prisma.booking.update({ where: { id: payment.booking.id }, data: { status: "AWAITING_PAYMENT" } })]);
  }
  return NextResponse.json({ ok: true });
}
