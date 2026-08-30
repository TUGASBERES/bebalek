import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Akun" title="Favorit" description="Tempat yang disimpan pengguna untuk dibuka lagi atau dimasukkan ke perjalanan." locale={locale} />;
}
