import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Cerita Lombok" title="Cerita dari jalan." description="Konten editorial lokal yang nantinya dikelola melalui Google Sheets dan aset Google Drive." locale={locale} />;
}
