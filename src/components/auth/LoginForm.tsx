"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({ locale, returnUrl, registered = false }: { locale: string; returnUrl: string; registered?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    }).catch(() => null);

    if (!response) {
      setLoading(false);
      return setError("Tidak dapat terhubung ke server.");
    }
    const payload = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) return setError(payload.error ?? "Login gagal.");
    router.replace(returnUrl);
    router.refresh();
  }

  return <form className="customer-auth-form" onSubmit={submit}>
    {registered && <p className="form-success" role="status">Pendaftaran berhasil. Silakan masuk dengan akun Anda.</p>}
    <label>Email<input name="email" type="email" required autoComplete="username" placeholder="nama@email.com" /></label>
    <label>Password<input name="password" type="password" required autoComplete="current-password" placeholder="Password" /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button-link customer-auth-submit" disabled={loading}>{loading ? "Memeriksa..." : "Masuk"}</button>
    <p className="auth-switch">Belum punya akun? <Link href={`/${locale}/auth/register`}>Daftar sekarang</Link></p>
  </form>;
}
