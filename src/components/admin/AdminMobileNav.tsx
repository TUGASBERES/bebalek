"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminLogoutButton } from "./AdminLogoutButton";

type AdminNavKey = "dashboard" | "users" | "properties" | "rates" | "bookings" | "payments" | "payouts" | "google";
const items: Array<{ key: AdminNavKey; href: string; label: string }> = [
  { key: "dashboard", href: "/admin/dashboard", label: "Dashboard" },
  { key: "users", href: "/admin/users", label: "Pengguna" },
  { key: "properties", href: "/admin/properties", label: "Properti" },
  { key: "rates", href: "/admin/rates", label: "Kamar & Harga" },
  { key: "bookings", href: "/admin/bookings", label: "Booking" },
  { key: "payments", href: "/admin/payments", label: "Pembayaran" },
  { key: "payouts", href: "/admin/payouts", label: "Payout Mitra" },
  { key: "google", href: "/admin/google", label: "Google CMS" },
];

export function AdminMobileNav({ active }: { active?: AdminNavKey }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);
  return <>
    <button className="admin-mobile-menu" aria-label="Admin menu" aria-expanded={open} onClick={() => setOpen(true)}><span /><span /><span /></button>
    {open && <div className="mobile-drawer-backdrop" onMouseDown={() => setOpen(false)}>
      <aside className="mobile-drawer admin-mobile-drawer" onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-head"><Image src="/logo-bebalek.png" alt="Bebalek" width={1448} height={1086} className="brand-logo brand-logo-drawer" /><button className="drawer-close" aria-label="Tutup menu" onClick={() => setOpen(false)}>×</button></div>
        <p className="drawer-section">Admin Center</p>
        <nav className="drawer-links">
          {items.map((item) => <Link key={item.key} href={item.href} className={active === item.key ? "drawer-link-active" : undefined} onClick={() => setOpen(false)}>{item.label}</Link>)}
        </nav>
        <p className="drawer-section">Akses</p><nav className="drawer-links"><Link href="/id" onClick={() => setOpen(false)}>Buka Website</Link></nav>
        <div style={{ marginTop: 16 }}><AdminLogoutButton /></div>
      </aside>
    </div>}
  </>;
}
