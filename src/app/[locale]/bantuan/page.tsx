import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Dukungan" title="Pusat Bantuan" description="FAQ, kontak, dan bantuan operasional Bebalek." locale={locale} />;
}
