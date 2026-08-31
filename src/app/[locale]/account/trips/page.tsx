import { AccountNav } from "@/components/account/AccountNav";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/prisma";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireCurrentUser(locale, `/${locale}/account/trips`);
  const trips = await prisma.userTrip.findMany({
    where: { userId: user.id }, orderBy: { updatedAt: "desc" }, take: 30,
    include: { _count: { select: { items: true } } },
  });
  return <div className="container account-page">
    <div className="account-heading"><p className="eyebrow">Akun</p><h1>Trip Saya</h1><p>Itinerary tersimpan yang menggabungkan Stay, destinasi, aktivitas, dan Ride.</p></div>
    <AccountNav locale={locale} />
    {trips.length === 0 ? <section className="account-panel empty-state"><h2>Belum ada trip tersimpan.</h2><p>Trip yang Anda susun nanti akan tersimpan di sini.</p></section> :
      <section className="account-list">{trips.map((trip) => <article className="account-list-card" key={trip.id}>
        <div><small>{trip.status.toLowerCase()}</small><h2>{trip.name}</h2><p>{trip.startDate?.toISOString().slice(0,10) ?? "Tanggal fleksibel"} · {trip._count.items} item</p></div>
        <div className="account-list-meta"><span>Diperbarui</span><strong>{trip.updatedAt.toISOString().slice(0,10)}</strong></div>
      </article>)}</section>}
  </div>;
}
