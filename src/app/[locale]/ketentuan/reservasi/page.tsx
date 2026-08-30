import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Ketentuan" title="Ketentuan Reservasi" description="Ketentuan reservasi ditampilkan sebelum pengguna mengirim permintaan dan melanjutkan pembayaran." locale={locale} />;
}
