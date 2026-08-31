import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { parseUserAdminUpdate } from "@/lib/admin/validation";

export const runtime = "nodejs";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  const parsed = parseUserAdminUpdate(body as Record<string, unknown>);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { id } = await params;
  const { prisma } = await import("@/lib/prisma");
  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, email: true, role: true } });
  if (!target) return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
  if (target.role === "SUPER_ADMIN" || target.role === "ADMIN") return NextResponse.json({ error: "Akun admin sistem dilindungi dan tidak dapat diubah dari modul pengguna biasa." }, { status: 403 });

  if (target.email.toLowerCase() === session.email.toLowerCase() && parsed.data.status && parsed.data.status !== "ACTIVE") {
    return NextResponse.json({ error: "Akun admin yang sedang digunakan tidak dapat dinonaktifkan." }, { status: 409 });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: parsed.data,
    select: { id: true, role: true, status: true, updatedAt: true },
  });
  return NextResponse.json({ ok: true, user: updated });
}
