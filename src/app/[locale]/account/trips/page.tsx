import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Akun" title="Trip Saya" description="Itinerary tersimpan yang menggabungkan Stay, destinasi, aktivitas, dan Ride." locale={locale} />;
}
