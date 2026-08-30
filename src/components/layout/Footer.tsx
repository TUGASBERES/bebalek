import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

export function Footer({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  const n = m.nav;
  const f = m.footer;
  const columns = [
    [f.support, [[n.bookings,"account/bookings"],[n.myTrip,"account/trips"],[f.helpCenter,"bantuan"]]],
    [f.explore, [[n.stay,"stay"],[n.trip,"trip"],[n.ride,"ride"],[n.destinations,"destinasi"],[n.stories,"cerita"]]],
    [f.regions, [["Lombok Tengah","destinasi/lombok-tengah"],["Lombok Timur","destinasi/lombok-timur"],["Lombok Utara","destinasi/lombok-utara"],["Lombok Barat","destinasi/lombok-barat"],["Mataram","destinasi/mataram"]]],
    [f.partners, [[f.becomePartner,"mitra"],[f.partnerHelp,"mitra"]]],
    [f.terms, [[f.termsService,"ketentuan/syarat-layanan"],[f.reservation,"ketentuan/reservasi"],[f.cancellation,"ketentuan/pembatalan"],[f.payment,"ketentuan/pembayaran"],[f.privacy,"ketentuan/privasi"]]],
  ] as const;
  return <footer className="site-footer"><div className="container">
    <div className="footer-grid">
      <div className="footer-brand">
        <Link href={`/${locale}`} className="brand-logo-link footer-logo-link"><Image src="/logo-bebalek.png" alt="Bebalek" width={1448} height={1086} className="brand-logo brand-logo-footer" /></Link>
        <p>{f.tagline}</p><Link href={`/${locale}/tentang`}>{f.about} →</Link>
      </div>
      {columns.map(([title,items]) => <div className="footer-col" key={title}><h3>{title}</h3>{items.map(([label,path]) => <Link key={`${title}-${label}`} href={`/${locale}/${path}`}>{label}</Link>)}</div>)}
    </div>
    <div className="footer-bottom">© 2026 Bebalek · Lombok, closer.</div>
  </div></footer>;
}
