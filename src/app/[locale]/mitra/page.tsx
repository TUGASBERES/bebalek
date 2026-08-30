import { SimplePage } from "@/components/ui/SimplePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SimplePage eyebrow="Mitra" title="Tumbuh bersama Bebalek." description="Onboarding properti, Trip, dan Ride akan masuk melalui modul mitra." locale={locale} />;
}
