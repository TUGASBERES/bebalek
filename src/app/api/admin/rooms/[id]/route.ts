import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { parseRoomAdminInput } from "@/lib/admin/room-validation";
export const runtime = "nodejs";
function code(error: unknown) { return typeof error === "object" && error && "code" in error ? String((error as { code?: unknown }).code || "") : ""; }
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null); if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  const parsed = parseRoomAdminInput(body as Record<string, unknown>); if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { id } = await params; const { prisma } = await import("@/lib/prisma"); const existing = await prisma.roomType.findUnique({ where: { id }, select: { id: true, propertyId: true } }); if (!existing) return NextResponse.json({ error: "Kamar tidak ditemukan." }, { status: 404 }); if (existing.propertyId !== parsed.data.propertyId) return NextResponse.json({ error: "Properti kamar tidak cocok." }, { status: 400 });
  try { const approved = parsed.data.rateStatus === "APPROVED"; const room = await prisma.roomType.update({ where: { id }, data: { ...parsed.data, rateSubmittedAt: new Date(), rateApprovedAt: approved ? new Date() : null, rateApprovedBy: approved ? session.email : null }, select: { id: true, name: true, basePrice: true, rateStatus: true } }); return NextResponse.json({ ok: true, room }); }
  catch (error) { if (code(error) === "P2002") return NextResponse.json({ error: "Slug kamar sudah digunakan." }, { status: 409 }); return NextResponse.json({ error: "Kamar gagal diperbarui." }, { status: 500 }); }
}
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params; const { prisma } = await import("@/lib/prisma"); const room = await prisma.roomType.findUnique({ where: { id }, select: { id: true, _count: { select: { bookings: true } } } }); if (!room) return NextResponse.json({ error: "Kamar tidak ditemukan." }, { status: 404 }); if (room._count.bookings > 0) return NextResponse.json({ error: "Kamar yang sudah memiliki booking tidak dapat dihapus." }, { status: 409 }); await prisma.roomType.delete({ where: { id } }); return NextResponse.json({ ok: true });
}
