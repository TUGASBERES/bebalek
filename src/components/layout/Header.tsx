import Image from "next/image";
import Link from "next/link";
import { MobileMenu } from "./MobileMenu";
import { LanguageSelector } from "./LanguageSelector";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { getUserSession } from "@/lib/auth/server-session";
import { LogoutButton } from "@/components/auth/LogoutButton";

export async function Header({ locale }: { locale: Locale }) {
  const t = getMessages(locale).nav;
  const session = await getUserSession();
  const links = [[t.stay,"stay"],[t.destinations,"destinasi"],[t.trip,"trip"],[t.ride,"ride"],[t.stories,"cerita"]] as const;
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href={`/${locale}`} className="brand-logo-link" aria-label="Bebalek">
          <Image src="/logo-bebalek.png" alt="Bebalek" width={1448} height={1086} className="brand-logo brand-logo-header" priority />
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {links.map(([label,path]) => <Link key={path} href={`/${locale}/${path}`}>{label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link href={`/${locale}/account/trips`}>{t.myTrip}</Link>
          <Link href={`/${locale}/account/bookings`}>{t.bookings}</Link>
          <LanguageSelector locale={locale} compact />
          {session ? <>
            <Link href={`/${locale}/account/profile`}>Akun</Link>
            <LogoutButton locale={locale} className="header-logout" />
          </> : <>
            <Link href={`/${locale}/auth/login`}>{t.login}</Link>
            <Link href={`/${locale}/auth/register`} className="button-link">{t.register}</Link>
          </>}
        </div>
        <MobileMenu locale={locale} authenticated={Boolean(session)} />
      </div>
    </header>
  );
}
