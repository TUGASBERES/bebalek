import Link from "next/link";

export function AccountNav({ locale }: { locale: string }) {
  const items = [
    ["Profil", "profile"],
    ["Booking Saya", "bookings"],
    ["Trip Saya", "trips"],
    ["Favorit", "favorites"],
    ["Pengaturan", "settings"],
  ] as const;
  return <nav className="account-nav" aria-label="Navigasi akun">
    {items.map(([label, path]) => <Link key={path} href={`/${locale}/account/${path}`}>{label}</Link>)}
  </nav>;
}
