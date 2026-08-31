import { AccountNav } from "@/components/account/AccountNav";
import { requireCurrentUser } from "@/lib/auth/current-user";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireCurrentUser(locale, `/${locale}/account/profile`);
  return <div className="container account-page">
    <div className="account-heading"><p className="eyebrow">Akun</p><h1>Profil Saya</h1><p>Informasi akun yang digunakan untuk booking dan trip Bebalek.</p></div>
    <AccountNav locale={locale} />
    <section className="account-panel account-profile-grid">
      <div><span>Nama</span><strong>{user.name}</strong></div>
      <div><span>Email</span><strong>{user.email}</strong><small>{user.emailVerifiedAt ? "Terverifikasi" : "Belum diverifikasi"}</small></div>
      <div><span>Nomor HP</span><strong>{user.phone ?? "Belum diisi"}</strong><small>{user.phoneVerifiedAt ? "Terverifikasi" : "Belum diverifikasi"}</small></div>
      <div><span>Terdaftar sejak</span><strong>{user.createdAt.toISOString().slice(0, 10)}</strong></div>
    </section>
  </div>;
}
