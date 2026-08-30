import { notFound } from "next/navigation";
import Link from "next/link";
import { regions } from "@/data/regions";

export default async function RegionDestinationPage({ params }: { params: Promise<{ locale: string; region: string }> }) {
  const { locale, region: slug } = await params;
  const region = regions.find((item) => item.slug === slug);
  if (!region) notFound();

  return (
    <div className="container">
      <section className="page-hero">
        <p className="eyebrow">Destinasi · {region.name}</p>
        <h1>{region.tagline}</h1>
        <p>Area awal: {region.areas.join(", ")}. Data ini sudah disiapkan sebagai seed database dan nanti dapat disinkronkan dari Google Sheets.</p>
      </section>
      <section className="placeholder-panel">
        <h2>Area di {region.name}</h2>
        <p>{region.areas.join(" · ")}</p>
        <Link className="button-link" href={`/${locale}/destinasi`}>Kembali ke Destinasi</Link>
      </section>
    </div>
  );
}
