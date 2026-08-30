import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Ketentuan" title="Syarat Layanan" description="Ketentuan umum penggunaan Bebalek." locale={locale} />;
}
