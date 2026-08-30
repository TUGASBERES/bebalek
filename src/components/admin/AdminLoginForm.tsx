"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:data.get("email"),password:data.get("password")})});
    const payload = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) return setError(payload.error ?? "Login gagal.");
    router.replace("/admin/dashboard"); router.refresh();
  }
  return <form className="admin-login-form" onSubmit={submit}>
    <label>Email<input name="email" type="email" required autoComplete="username" placeholder="admin@bebalek.com" /></label>
    <label>Password<input name="password" type="password" required autoComplete="current-password" placeholder="••••••••••••" /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button-link admin-login-button" disabled={loading}>{loading ? "Memeriksa..." : "Masuk ke Admin"}</button>
  </form>;
}
