import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Bebalek" title="Tentang Bebalek" description="Platform perjalanan lokal yang membantu orang singgah, jalan, dan mengenal Lombok lebih dekat." locale={locale} />;
}
