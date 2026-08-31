type ValidationSuccess<T> = { ok: true; data: T };
type ValidationFailure = { ok: false; error: string; field?: string };
type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

export type RegisterInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function normalizeEmail(value: unknown): string {
  return asString(value).trim().toLowerCase();
}

export function normalizePhone(value: unknown): string {
  const raw = asString(value).trim();
  if (!raw) return "";

  const compact = raw.replace(/[\s().-]/g, "");
  if (!/^\+?\d+$/.test(compact)) return "";

  let normalized = compact;
  if (normalized.startsWith("00")) normalized = `+${normalized.slice(2)}`;
  else if (normalized.startsWith("0")) normalized = `+62${normalized.slice(1)}`;
  else if (normalized.startsWith("62")) normalized = `+${normalized}`;
  else if (!normalized.startsWith("+")) normalized = `+${normalized}`;

  const digits = normalized.slice(1);
  return /^\d{9,15}$/.test(digits) ? normalized : "";
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function passwordError(password: string): string | null {
  if (password.length < 8) return "Password minimal 8 karakter.";
  if (password.length > 128) return "Password terlalu panjang.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Password harus mengandung huruf dan angka.";
  return null;
}

export function validateRegisterInput(input: unknown): ValidationResult<RegisterInput> {
  const source = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const name = asString(source.name).trim();
  const email = normalizeEmail(source.email);
  const phone = normalizePhone(source.phone);
  const password = asString(source.password);

  if (name.length < 2 || name.length > 100) return { ok: false, field: "name", error: "Nama harus terdiri dari 2–100 karakter." };
  if (!isValidEmail(email)) return { ok: false, field: "email", error: "Alamat email tidak valid." };
  if (!phone) return { ok: false, field: "phone", error: "Nomor HP tidak valid. Gunakan nomor aktif beserta kode negara bila diperlukan." };
  const pError = passwordError(password);
  if (pError) return { ok: false, field: "password", error: pError };

  return { ok: true, data: { name, email, phone, password } };
}

export function validateLoginInput(input: unknown): ValidationResult<LoginInput> {
  const source = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const email = normalizeEmail(source.email);
  const password = asString(source.password);

  if (!isValidEmail(email)) return { ok: false, field: "email", error: "Masukkan alamat email yang valid." };
  if (!password || password.length > 128) return { ok: false, field: "password", error: "Masukkan password Anda." };
  return { ok: true, data: { email, password } };
}
