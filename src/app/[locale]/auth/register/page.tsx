import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Akun Bebalek" title="Daftar Bebalek" description="Registrasi wajib sebelum reservasi dan transaksi. Verifikasi akun akan ditambahkan pada sprint Auth." locale={locale} />;
}
