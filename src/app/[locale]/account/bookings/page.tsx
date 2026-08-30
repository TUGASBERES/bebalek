import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Akun" title="Booking Saya" description="Semua reservasi aktif, menunggu verifikasi, menunggu pembayaran, terkonfirmasi, selesai, dan dibatalkan." locale={locale} />;
}
