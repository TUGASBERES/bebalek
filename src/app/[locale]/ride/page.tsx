import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Bebalek Ride" title="Biar jalannya kami bantu." description="Ride akan menerima origin dan destination dari Stay, destinasi, lokasi pengguna, atau alamat manual." locale={locale} />;
}
