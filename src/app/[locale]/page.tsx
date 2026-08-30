import Image from "next/image";
import Link from "next/link";
import { regions } from "@/data/regions";
import { BookingSearch } from "@/components/home/BookingSearch";
import { getMessages } from "@/i18n/messages";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";

const photos = {
  senggigi: "https://images.unsplash.com/photo-1689434325954-e2c927705d7b?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=78&w=2400",
  mandalika: "https://images.unsplash.com/photo-1735637042701-5ef24abee944?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=76&w=1600",
  sembalun: "https://images.unsplash.com/photo-1714645219293-106a5bb6d289?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=76&w=1600",
};

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const m = getMessages(locale);
  const h = m.home;

  return <>
    <section className="hero hero-pro">
      <div className="container hero-pro-inner">
        <div className="hero-copy-wrap">
          <p className="eyebrow">{h.eyebrow}</p>
          <h1>{h.title}</h1>
          <p className="hero-copy">{h.description}</p>
        </div>
        <BookingSearch locale={locale} />

        <Link className="hero-photo" href={`/${locale}/destinasi/lombok-barat`} aria-label={h.photoCta}>
          <Image src={photos.senggigi} alt="Senggigi Beach, Lombok" fill sizes="(max-width: 900px) 100vw, 1240px" priority />
          <div className="hero-photo-shade" />
          <div className="hero-photo-copy">
            <p>{h.photoEyebrow}</p><h2>{h.photoTitle}</h2><span>{h.photoCta} →</span>
          </div>
        </Link>

        <div className="trust-row">
          {h.trust.map((item, index) => <div key={item}><span>{index + 1}</span>{item}</div>)}
        </div>
      </div>
    </section>

    <section className="section">
      <div className="container">
        <div className="section-head"><div><p className="eyebrow">{h.regionsEyebrow}</p><h2>{h.regionsTitle}</h2></div><p className="section-copy">{h.regionsDescription}</p></div>
        <div className="region-grid">
          {regions.map((region) => <Link className="region-card" href={`/${locale}/destinasi/${region.slug}`} key={region.slug}><span>{region.shortName}</span><h3>{region.name}</h3><p>{region.tagline}</p><strong>{h.exploreRegion} →</strong></Link>)}
        </div>
      </div>
    </section>

    <section className="section soft">
      <div className="container">
        <div className="section-head"><div><p className="eyebrow">{h.trendingEyebrow}</p><h2>{h.trendingTitle}</h2></div><p className="section-copy">{h.trendingDescription}</p></div>
        <div className="travel-photo-grid">
          <Link href={`/${locale}/destinasi/lombok-tengah`} className="travel-photo-card">
            <Image src={photos.mandalika} alt="Mandalika, Lombok" fill sizes="(max-width: 700px) 100vw, 50vw" />
            <div className="travel-photo-shade"/><div className="travel-photo-copy"><small>Lombok Tengah</small><h3>Mandalika</h3><span>Coast · Beach · Trip →</span></div>
          </Link>
          <Link href={`/${locale}/destinasi/lombok-timur`} className="travel-photo-card">
            <Image src={photos.sembalun} alt="Sembalun, Lombok" fill sizes="(max-width: 700px) 100vw, 50vw" />
            <div className="travel-photo-shade"/><div className="travel-photo-copy"><small>Lombok Timur</small><h3>Sembalun</h3><span>Highland · Nature · Stay →</span></div>
          </Link>
        </div>
      </div>
    </section>

    <section className="section">
      <div className="container">
        <div className="section-head"><div><p className="eyebrow">{h.ecosystemEyebrow}</p><h2>{h.ecosystemTitle}</h2></div></div>
        <div className="product-grid">
          <Link href={`/${locale}/stay`} className="product-card"><p className="eyebrow">Stay</p><h3>{h.stayTitle}</h3><p>{h.stayCopy}</p><span>{m.nav.stay} →</span></Link>
          <Link href={`/${locale}/destinasi`} className="product-card"><p className="eyebrow">{m.nav.destinations}</p><h3>{h.destinationTitle}</h3><p>{h.destinationCopy}</p><span>{m.nav.destinations} →</span></Link>
          <Link href={`/${locale}/trip`} className="product-card"><p className="eyebrow">Trip + Ride</p><h3>{h.tripTitle}</h3><p>{h.tripCopy}</p><span>{m.nav.trip} →</span></Link>
        </div>
      </div>
    </section>
  </>;
}
