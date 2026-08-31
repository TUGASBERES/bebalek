import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { parseRoomAdminInput } from "@/lib/admin/room-validation";
export const runtime = "nodejs";
function code(error: unknown) { return typeof error === "object" && error && "code" in error ? String((error as { code?: unknown }).code || "") : ""; }
export async function POST(request: Request) {
  const session = await getAdminSession(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });
  const body = await request.json().catch(() => null); if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  const parsed = parseRoomAdminInput(body as Record<string, unknown>); if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { prisma } = await import("@/lib/prisma"); const property = await prisma.property.findUnique({ where: { id: parsed.data.propertyId }, select: { id: true } }); if (!property) return NextResponse.json({ error: "Properti tidak ditemukan." }, { status: 404 });
  try {
    const now = new Date(); const approved = parsed.data.rateStatus === "APPROVED";
    const room = await prisma.roomType.create({ data: { ...parsed.data, rateSubmittedAt: now, rateApprovedAt: approved ? now : null, rateApprovedBy: approved ? session.email : null }, select: { id: true, name: true, basePrice: true, rateStatus: true } });
    return NextResponse.json({ ok: true, room }, { status: 201 });
  } catch (error) { if (code(error) === "P2002") return NextResponse.json({ error: "Slug kamar sudah digunakan pada properti ini." }, { status: 409 }); console.error("[admin/rooms] create failed", error); return NextResponse.json({ error: "Kamar gagal dibuat." }, { status: 500 }); }
}
