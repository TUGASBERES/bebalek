import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { parsePropertyInput } from "@/lib/admin/validation";

export const runtime = "nodejs";

function errorCode(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error ? String((error as { code?: unknown }).code ?? "") : "";
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  const parsed = parsePropertyInput(body as Record<string, unknown>);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { id } = await params;
  const { prisma } = await import("@/lib/prisma");
  const [existing, area, propertyType] = await Promise.all([
    prisma.property.findUnique({ where: { id }, select: { id: true } }),
    prisma.area.findFirst({ where: { id: parsed.data.areaId, regionId: parsed.data.regionId }, select: { id: true } }),
    prisma.propertyType.findUnique({ where: { id: parsed.data.propertyTypeId }, select: { id: true } }),
  ]);
  if (!existing) return NextResponse.json({ error: "Properti tidak ditemukan." }, { status: 404 });
  if (!area) return NextResponse.json({ error: "Area tidak sesuai dengan wilayah yang dipilih." }, { status: 400 });
  if (!propertyType) return NextResponse.json({ error: "Tipe properti tidak ditemukan." }, { status: 400 });

  try {
    const property = await prisma.property.update({ where: { id }, data: parsed.data, select: { id: true, name: true, slug: true, status: true, updatedAt: true } });
    return NextResponse.json({ ok: true, property });
  } catch (error) {
    if (errorCode(error) === "P2002") return NextResponse.json({ error: "Slug properti sudah digunakan. Gunakan slug lain." }, { status: 409 });
    console.error("[admin/properties/:id] update failed", error);
    return NextResponse.json({ error: "Properti gagal diperbarui." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });

  const { id } = await params;
  const { prisma } = await import("@/lib/prisma");
  const property = await prisma.property.findUnique({ where: { id }, select: { id: true, _count: { select: { bookings: true } } } });
  if (!property) return NextResponse.json({ error: "Properti tidak ditemukan." }, { status: 404 });
  if (property._count.bookings > 0) return NextResponse.json({ error: "Properti yang sudah memiliki booking tidak dapat dihapus. Ubah status menjadi INACTIVE." }, { status: 409 });

  await prisma.property.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
