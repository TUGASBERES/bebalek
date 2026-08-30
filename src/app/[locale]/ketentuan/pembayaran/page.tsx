import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Ketentuan" title="Ketentuan Pembayaran" description="Aturan pembayaran, konfirmasi kamar, tenggat pembayaran, dan status transaksi." locale={locale} />;
}
