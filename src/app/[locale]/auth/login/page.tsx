import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Akun Bebalek" title="Masuk" description="Login akan mempertahankan return_url agar pengguna kembali ke proses yang sedang dikerjakan." locale={locale} />;
}
