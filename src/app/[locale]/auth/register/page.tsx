import { RegisterForm } from "@/components/auth/RegisterForm";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <div className="container auth-page">
    <section className="auth-card">
      <p className="eyebrow">Akun Bebalek</p>
      <h1>Daftar Bebalek</h1>
      <p className="auth-copy">Buat akun untuk menyimpan trip, melihat booking, dan melanjutkan reservasi Bebalek.</p>
      <RegisterForm locale={locale} />
    </section>
  </div>;
}
