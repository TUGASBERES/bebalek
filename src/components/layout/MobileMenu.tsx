"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LanguageSelector } from "./LanguageSelector";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { LogoutButton } from "@/components/auth/LogoutButton";

export function MobileMenu({ locale, authenticated = false }: { locale: Locale; authenticated?: boolean }) {
  const [open,setOpen] = useState(false);
  const pathname = usePathname();
  const t = getMessages(locale).nav;
  const mainLinks = [[t.stay,"stay"],[t.destinations,"destinasi"],[t.trip,"trip"],[t.ride,"ride"],[t.stories,"cerita"]] as const;

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    const fn = (event:KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown",fn);
    return () => window.removeEventListener("keydown",fn);
  },[]);

  return <>
    <button className="menu-button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(true)}><span></span><span></span><span></span></button>
    {open && <div className="mobile-drawer-backdrop" onMouseDown={() => setOpen(false)}>
      <aside className="mobile-drawer" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <Link href={`/${locale}`} className="brand-logo-link"><Image src="/logo-bebalek.png" alt="Bebalek" width={1448} height={1086} className="brand-logo brand-logo-drawer" /></Link>
          <button className="drawer-close" aria-label="Close" onClick={() => setOpen(false)}>×</button>
        </div>
        <nav className="drawer-links drawer-main-links">{mainLinks.map(([label,path]) => <Link key={path} href={`/${locale}/${path}`}>{label}<span>→</span></Link>)}</nav>
        <div className="drawer-section">{t.myTrip}</div>
        <nav className="drawer-links">
          <Link href={`/${locale}/account/trips`}>{t.myTrip}</Link>
          <Link href={`/${locale}/account/bookings`}>{t.bookings}</Link>
          <Link href={`/${locale}/account/favorites`}>{t.favorites}</Link>
        </nav>
        <div className="drawer-section">{t.language}</div>
        <LanguageSelector locale={locale} />
        <div className="drawer-section">Account</div>
        <div className="drawer-auth-actions">
          {authenticated ? <>
            <Link className="secondary-link" href={`/${locale}/account/profile`}>Akun</Link>
            <LogoutButton locale={locale} className="button-link mobile-logout" />
          </> : <>
            <Link className="secondary-link" href={`/${locale}/auth/login`}>{t.login}</Link>
            <Link className="button-link" href={`/${locale}/auth/register`}>{t.register}</Link>
          </>}
        </div>
      </aside>
    </div>}
  </>;
}
