import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Ketentuan" title="Kebijakan Pembatalan" description="Setelah booking aktif, tombol pengguna cukup bertuliskan Batalkan; detail kebijakan sudah disampaikan sebelum transaksi." locale={locale} />;
}
