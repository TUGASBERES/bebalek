import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Ketentuan" title="Kebijakan Privasi" description="Pengelolaan data pengguna dan data transaksi Bebalek." locale={locale} />;
}
