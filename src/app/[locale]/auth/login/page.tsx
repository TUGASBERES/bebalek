import { LoginForm } from "@/components/auth/LoginForm";
import { safeReturnUrl } from "@/lib/auth/return-url";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ registered?: string; return_url?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const returnUrl = safeReturnUrl(query.return_url, locale);
  return <div className="container auth-page">
    <section className="auth-card">
      <p className="eyebrow">Akun Bebalek</p>
      <h1>Masuk</h1>
      <p className="auth-copy">Masuk untuk membuka booking, trip tersimpan, favorit, dan profil Anda.</p>
      <LoginForm locale={locale} returnUrl={returnUrl} registered={query.registered === "1"} />
    </section>
  </div>;
}
