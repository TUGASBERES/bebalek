import { AccountNav } from "@/components/account/AccountNav";
import { requireCurrentUser } from "@/lib/auth/current-user";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireCurrentUser(locale, `/${locale}/account/settings`);
  return <div className="container account-page">
    <div className="account-heading"><p className="eyebrow">Akun</p><h1>Pengaturan</h1><p>Ringkasan keamanan dan preferensi dasar akun Bebalek.</p></div>
    <AccountNav locale={locale} />
    <section className="account-panel settings-stack">
      <div><h2>Keamanan akun</h2><p>Anda masuk sebagai <strong>{user.email}</strong>. Password tersimpan dalam bentuk hash scrypt dan tidak dapat dibaca kembali oleh sistem.</p></div>
      <div><h2>Verifikasi</h2><p>Email: {user.emailVerifiedAt ? "terverifikasi" : "belum diverifikasi"}. Nomor HP: {user.phoneVerifiedAt ? "terverifikasi" : "belum diverifikasi"}.</p></div>
      <div><h2>Perubahan data</h2><p>Pengubahan profil, reset password, serta verifikasi email/HP belum dibuka pada versi ini agar tidak menampilkan kontrol yang belum memiliki workflow backend.</p></div>
    </section>
  </div>;
}
