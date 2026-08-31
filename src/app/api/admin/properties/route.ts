import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { parsePropertyInput } from "@/lib/admin/validation";

export const runtime = "nodejs";

function errorCode(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error ? String((error as { code?: unknown }).code ?? "") : "";
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  const parsed = parsePropertyInput(body as Record<string, unknown>);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { prisma } = await import("@/lib/prisma");
  const [area, propertyType] = await Promise.all([
    prisma.area.findFirst({ where: { id: parsed.data.areaId, regionId: parsed.data.regionId }, select: { id: true } }),
    prisma.propertyType.findUnique({ where: { id: parsed.data.propertyTypeId }, select: { id: true } }),
  ]);
  if (!area) return NextResponse.json({ error: "Area tidak sesuai dengan wilayah yang dipilih." }, { status: 400 });
  if (!propertyType) return NextResponse.json({ error: "Tipe properti tidak ditemukan." }, { status: 400 });

  try {
    const property = await prisma.property.create({
      data: parsed.data,
      select: { id: true, name: true, slug: true, status: true },
    });
    return NextResponse.json({ ok: true, property }, { status: 201 });
  } catch (error) {
    if (errorCode(error) === "P2002") return NextResponse.json({ error: "Slug properti sudah digunakan. Gunakan slug lain." }, { status: 409 });
    console.error("[admin/properties] create failed", error);
    return NextResponse.json({ error: "Properti gagal dibuat." }, { status: 500 });
  }
}
