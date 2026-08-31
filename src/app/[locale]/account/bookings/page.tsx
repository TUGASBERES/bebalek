import { AccountNav } from "@/components/account/AccountNav";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/prisma";
import { BookingPaymentActions } from "@/components/payment/BookingPaymentActions";

function label(value: string) { return value.toLowerCase().replaceAll("_", " "); }

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireCurrentUser(locale, `/${locale}/account/bookings`);
  const bookings = await prisma.booking.findMany({
    where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 30,
    include: { property: { select: { name: true } }, roomType: { select: { name: true } } },
  });
  return <div className="container account-page">
    <div className="account-heading"><p className="eyebrow">Akun</p><h1>Booking Saya</h1><p>Lihat reservasi dan status booking yang terhubung ke akun Anda.</p></div>
    <AccountNav locale={locale} />
    {bookings.length === 0 ? <section className="account-panel empty-state"><h2>Belum ada booking.</h2><p>Booking yang Anda buat nanti akan muncul di halaman ini.</p></section> :
      <section className="account-list">{bookings.map((booking) => <article className="account-list-card" key={booking.id}>
        <div><small>{booking.bookingCode}</small><h2>{booking.property.name}</h2><p>{booking.roomType.name} · {booking.checkIn.toISOString().slice(0,10)} → {booking.checkOut.toISOString().slice(0,10)}</p></div>
        <div className="account-list-meta"><span>{label(booking.status)}</span><strong>Rp {booking.totalAmount.toString()}</strong><BookingPaymentActions bookingId={booking.id} status={booking.status} /></div>
      </article>)}</section>}
  </div>;
}
