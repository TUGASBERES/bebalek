import { NextResponse } from "next/server";
import { adminCookie, createAdminToken } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request:Request) {
  const { email, password } = await request.json().catch(() => ({email:"",password:""}));
  const expectedEmail = process.env.ADMIN_EMAIL;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedEmail || !expectedPassword || !process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json({ error: "Admin environment variables are not configured." }, { status: 503 });
  }
  if (email !== expectedEmail || password !== expectedPassword) {
    return NextResponse.json({ error: "Email atau password admin tidak sesuai." }, { status: 401 });
  }
  const response = NextResponse.json({ ok:true });
  response.cookies.set(adminCookie.name, createAdminToken(email), {
    httpOnly:true, secure:process.env.NODE_ENV === "production", sameSite:"lax", path:"/", maxAge:adminCookie.maxAge,
  });
  return response;
}
