import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Akun" title="Pengaturan" description="Preferensi akun, bahasa, dan pengaturan lainnya." locale={locale} />;
}
