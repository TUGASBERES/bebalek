import { NextResponse } from "next/server";
import { prismaAuthRepository } from "@/lib/auth/prisma-repository";
import { isUniqueConstraintError, registerCustomer } from "@/lib/auth/service";
import { isUserSessionConfigured } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL || !isUserSessionConfigured()) {
    return NextResponse.json(
      { error: "Registrasi belum dikonfigurasi pada server." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);

  try {
    const result = await registerCustomer(body, prismaAuthRepository);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json({ error: "Email atau nomor HP sudah terdaftar." }, { status: 409 });
    }
    console.error("[auth/register] unexpected error", error);
    return NextResponse.json({ error: "Registrasi gagal. Silakan coba lagi." }, { status: 500 });
  }
}
