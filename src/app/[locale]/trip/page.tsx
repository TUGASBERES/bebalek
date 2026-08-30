import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Bebalek Trip" title="Lombokmu. Atur sendiri jalannya." description="Trip Builder akan menyatukan Stay, destinasi, stop, aktivitas, dan Ride ke dalam Trip Saya." locale={locale} />;
}
