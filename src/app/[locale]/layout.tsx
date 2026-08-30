import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LocaleHtmlAttributes } from "@/components/layout/LocaleHtmlAttributes";
import { getLocaleDirection, isLocale, locales } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export async function generateMetadata({ params }:{params:Promise<{locale:string}>}):Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return {
    title: m.home.title,
    description: m.home.description,
    alternates: { languages: Object.fromEntries(locales.map((code) => [code, `/${code}`])) },
    openGraph: { title: `Bebalek — ${m.home.title}`, description: m.home.description, images: ["/logo-bebalek.png"] },
  };
}

export default async function LocaleLayout({ children, params }: Readonly<{children:ReactNode; params:Promise<{locale:string}>}>) {
  const {locale:rawLocale} = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const dir = getLocaleDirection(locale);
  return <div dir={dir} className={dir === "rtl" ? "rtl" : undefined}>
    <LocaleHtmlAttributes locale={locale} dir={dir} />
    <Header locale={locale}/><main>{children}</main><Footer locale={locale}/>
  </div>;
}
