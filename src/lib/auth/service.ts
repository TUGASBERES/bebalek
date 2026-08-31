import { hashPassword, verifyPassword } from "./password.ts";
import { validateLoginInput, validateRegisterInput } from "./validation.ts";

type UserStatus = "ACTIVE" | "SUSPENDED" | "DISABLED" | string;

type AuthUser = {
  id: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  status: UserStatus;
  role: string;
};

type CreatedUser = {
  id: string;
  email: string;
};

export type AuthRepository = {
  findByEmail(email: string): Promise<AuthUser | null>;
  findByPhone(phone: string): Promise<AuthUser | null>;
  createCustomer(input: {
    name: string;
    email: string;
    phone: string;
    passwordHash: string;
    role: "CUSTOMER";
    status: "ACTIVE";
  }): Promise<CreatedUser>;
};

type Failure = { ok: false; status: number; error: string };
type RegisterSuccess = { ok: true; user: { id: string; email: string } };
type LoginSuccess = { ok: true; user: { id: string; email: string } };

export function isUniqueConstraintError(error: unknown): boolean {
  return Boolean(error && typeof error === "object" && "code" in error && (error as { code?: unknown }).code === "P2002");
}

export async function registerCustomer(input: unknown, repository: AuthRepository): Promise<RegisterSuccess | Failure> {
  const parsed = validateRegisterInput(input);
  if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

  const { name, email, phone, password } = parsed.data;
  if (await repository.findByEmail(email)) return { ok: false, status: 409, error: "Email sudah terdaftar." };
  if (await repository.findByPhone(phone)) return { ok: false, status: 409, error: "Nomor HP sudah terdaftar." };

  const passwordHash = await hashPassword(password);
  const user = await repository.createCustomer({
    name,
    email,
    phone,
    passwordHash,
    role: "CUSTOMER",
    status: "ACTIVE",
  });

  return { ok: true, user: { id: user.id, email: user.email } };
}

export async function loginCustomer(input: unknown, repository: AuthRepository): Promise<LoginSuccess | Failure> {
  const parsed = validateLoginInput(input);
  if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

  const user = await repository.findByEmail(parsed.data.email);
  if (!user || user.status !== "ACTIVE" || user.role !== "CUSTOMER") return { ok: false, status: 401, error: "Email atau password tidak sesuai." };

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) return { ok: false, status: 401, error: "Email atau password tidak sesuai." };

  return { ok: true, user: { id: user.id, email: user.email } };
}
