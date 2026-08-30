import Link from "next/link";

export function SimplePage({ eyebrow, title, description, locale, primaryHref, primaryLabel }: {
  eyebrow: string;
  title: string;
  description: string;
  locale: string;
  primaryHref?: string;
  primaryLabel?: string;
}) {
  return (
    <div className="container">
      <section className="page-hero">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </section>
      <section className="placeholder-panel">
        <h2>Fondasi route sudah aktif.</h2>
        <p>Halaman ini sudah menjadi route nyata pada starter Bebalek V2. Fitur operasionalnya akan ditambahkan pada sprint terkait; tidak ada CTA transaksi palsu pada versi fondasi.</p>
        {primaryHref && primaryLabel ? <Link className="button-link" href={`/${locale}/${primaryHref}`}>{primaryLabel}</Link> : null}
      </section>
    </div>
  );
}
