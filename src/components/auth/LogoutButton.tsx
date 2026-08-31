"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton({ locale, className = "auth-logout" }: { locale: string; className?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.replace(`/${locale}`);
    router.refresh();
  }

  return <button type="button" className={className} onClick={logout} disabled={loading}>{loading ? "Keluar..." : "Keluar"}</button>;
}
