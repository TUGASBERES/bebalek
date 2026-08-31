import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminLogoutButton } from "./AdminLogoutButton";
import { AdminMobileNav } from "./AdminMobileNav";

type AdminNavKey = "dashboard" | "users" | "properties" | "rates" | "bookings" | "payments" | "payouts" | "google";

const navItems: Array<{ key: AdminNavKey; href: string; label: string }> = [
  { key: "dashboard", href: "/admin/dashboard", label: "Dashboard" },
  { key: "users", href: "/admin/users", label: "Pengguna" },
  { key: "properties", href: "/admin/properties", label: "Properti" },
  { key: "rates", href: "/admin/rates", label: "Kamar & Harga" },
  { key: "bookings", href: "/admin/bookings", label: "Booking" },
  { key: "payments", href: "/admin/payments", label: "Pembayaran" },
  { key: "payouts", href: "/admin/payouts", label: "Payout Mitra" },
  { key: "google", href: "/admin/google", label: "Google CMS" },
];

export function AdminShell({
  active,
  title,
  sessionEmail,
  children,
}: {
  active: AdminNavKey;
  title: string;
  sessionEmail: string;
  children: ReactNode;
}) {
  return <main className="admin-shell">
    <aside className="admin-sidebar">
      <Image src="/logo-bebalek.png" alt="Bebalek" width={1448} height={1086} className="admin-sidebar-logo" />
      <strong>ADMIN CENTER</strong>
      <nav>
        {navItems.map((item) => <Link key={item.key} href={item.href} className={active === item.key ? "admin-nav-active" : undefined}>{item.label}</Link>)}
      </nav>
      <div className="admin-sidebar-bottom"><Link href="/id">Buka Website ↗</Link><AdminLogoutButton /></div>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar">
        <div className="admin-topbar-title"><AdminMobileNav active={active} /><div><p>BEBALEK ADMIN</p><h1>{title}</h1></div></div>
        <div className="admin-user">{sessionEmail}</div>
      </header>
      {children}
    </div>
  </main>;
}
