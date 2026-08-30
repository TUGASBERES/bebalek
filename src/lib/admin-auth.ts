import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "bebalek_admin";
const MAX_AGE = 60 * 60 * 8;

type Payload = { email: string; exp: number };

function secret() { return process.env.ADMIN_SESSION_SECRET ?? ""; }
function sign(value:string) { return createHmac("sha256", secret()).update(value).digest("base64url"); }

export function createAdminToken(email:string) {
  if (!secret()) throw new Error("ADMIN_SESSION_SECRET is not configured");
  const payload:Payload = { email, exp: Math.floor(Date.now()/1000) + MAX_AGE };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifyAdminToken(token?:string|null):Payload|null {
  if (!token || !secret()) return null;
  const [body,sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  const a = Buffer.from(sig); const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a,b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body,"base64url").toString()) as Payload;
    if (!payload.exp || payload.exp < Math.floor(Date.now()/1000)) return null;
    return payload;
  } catch { return null; }
}

export async function getAdminSession() {
  const store = await cookies();
  return verifyAdminToken(store.get(COOKIE_NAME)?.value);
}

export const adminCookie = { name: COOKIE_NAME, maxAge: MAX_AGE };
