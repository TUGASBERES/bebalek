import { NextResponse } from "next/server";
import { prismaAuthRepository } from "@/lib/auth/prisma-repository";
import { loginCustomer } from "@/lib/auth/service";
import { createUserToken, isUserSessionConfigured, userCookie } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL || !isUserSessionConfigured()) {
    return NextResponse.json(
      { error: "Login belum dikonfigurasi pada server." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);

  try {
    const result = await loginCustomer(body, prismaAuthRepository);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });

    const response = NextResponse.json({ ok: true });
    response.cookies.set(userCookie.name, createUserToken({ userId: result.user.id, email: result.user.email }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: userCookie.maxAge,
    });
    return response;
  } catch (error) {
    console.error("[auth/login] unexpected error", error);
    return NextResponse.json({ error: "Login gagal. Silakan coba lagi." }, { status: 500 });
  }
}
