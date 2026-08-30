import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Bebalek Stay" title="Tinggal lebih dekat dengan Lombok." description="Stay akan memakai Region → Area → Property → Room Type → Inventory, lalu masuk ke alur reservasi terverifikasi." locale={locale} />;
}
