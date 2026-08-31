import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "bebalek_user";
const MAX_AGE = 60 * 60 * 24 * 7;

type UserTokenInput = {
  userId: string;
  email: string;
};

export type UserTokenPayload = UserTokenInput & {
  exp: number;
};

function getSecret(): string {
  return process.env.USER_SESSION_SECRET?.trim() ?? "";
}

function sign(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

export function isUserSessionConfigured(): boolean {
  return getSecret().length >= 32;
}

export function createUserToken(input: UserTokenInput, nowSeconds = Math.floor(Date.now() / 1000)): string {
  const secret = getSecret();
  if (secret.length < 32) throw new Error("USER_SESSION_SECRET is not configured securely");

  const payload: UserTokenPayload = {
    userId: input.userId,
    email: input.email,
    exp: nowSeconds + MAX_AGE,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

export function verifyUserToken(token?: string | null, nowSeconds = Math.floor(Date.now() / 1000)): UserTokenPayload | null {
  const secret = getSecret();
  if (!token || secret.length < 32) return null;

  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;

  const expected = sign(body, secret);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<UserTokenPayload>;
    if (
      typeof payload.userId !== "string" || !payload.userId ||
      typeof payload.email !== "string" || !payload.email ||
      typeof payload.exp !== "number" || payload.exp <= nowSeconds
    ) return null;

    return { userId: payload.userId, email: payload.email, exp: payload.exp };
  } catch {
    return null;
  }
}

export const userCookie = {
  name: COOKIE_NAME,
  maxAge: MAX_AGE,
} as const;
