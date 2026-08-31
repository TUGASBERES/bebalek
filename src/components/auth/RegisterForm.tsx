"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function RegisterForm({ locale }: { locale: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");
    if (password !== confirmPassword) return setError("Konfirmasi password tidak sama.");

    setLoading(true);
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        password,
      }),
    }).catch(() => null);

    if (!response) {
      setLoading(false);
      return setError("Tidak dapat terhubung ke server.");
    }
    const payload = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) return setError(payload.error ?? "Registrasi gagal.");
    router.replace(`/${locale}/auth/login?registered=1`);
  }

  return <form className="customer-auth-form" onSubmit={submit}>
    <label>Nama lengkap<input name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder="Nama lengkap" /></label>
    <label>Email<input name="email" type="email" required autoComplete="email" placeholder="nama@email.com" /></label>
    <label>Nomor HP<input name="phone" type="tel" required autoComplete="tel" placeholder="0812 3456 7890" /></label>
    <label>Password<input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" placeholder="Minimal 8 karakter" /></label>
    <label>Konfirmasi password<input name="confirmPassword" type="password" required minLength={8} maxLength={128} autoComplete="new-password" placeholder="Ulangi password" /></label>
    <p className="auth-hint">Gunakan minimal 8 karakter yang mengandung huruf dan angka.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button-link customer-auth-submit" disabled={loading}>{loading ? "Mendaftarkan..." : "Daftar"}</button>
    <p className="auth-switch">Sudah punya akun? <Link href={`/${locale}/auth/login`}>Masuk</Link></p>
  </form>;
}
