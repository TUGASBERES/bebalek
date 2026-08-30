import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Bebalek Destinasi" title="Mau lihat sisi Lombok yang mana?" description="Destinasi akan mendukung trending, wilayah, alamat, lokasi pengguna, nearby Stay, Tambahkan ke Trip, dan Ride." locale={locale} />;
}
