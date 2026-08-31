import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { PayoutAdminActions } from "@/components/admin/PayoutAdminActions";
import { getAdminSession } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
function money(value: unknown) { return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value || 0)); }
export default async function AdminPayoutsPage() {
  const session = await getAdminSession(); if (!session) redirect("/admin/login"); const { prisma } = await import("@/lib/prisma");
  try {
    const bookings = await prisma.booking.findMany({ where: { status: "COMPLETED", partnerPayable: { gt: 0 } }, orderBy: { checkOut: "desc" }, take: 100, select: { id: true, bookingCode: true, partnerPayable: true, totalAmount: true, property: { select: { name: true } }, roomType: { select: { name: true } }, payout: true } });
    return <AdminShell active="payouts" title="Payout Mitra" sessionEmail={session.email}><section className="admin-section"><div className="admin-section-head"><div><p>Partner Settlement</p><h2>Bayar mitra setelah booking selesai.</h2></div><span>Phase 1: transfer manual + pencatatan bukti.</span></div></section><section className="admin-section admin-panel">{!bookings.length ? <div className="admin-empty">Belum ada booking COMPLETED yang siap payout.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Booking</th><th>Properti</th><th>Customer Pay</th><th>Hak Mitra</th><th>Status Payout</th><th>Aksi</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id}><td><strong>{booking.bookingCode}</strong><small>{booking.roomType.name}</small></td><td>{booking.property.name}</td><td>{money(booking.totalAmount)}</td><td><strong>{money(booking.partnerPayable)}</strong></td><td><span className="admin-badge">{booking.payout?.status || "BELUM DIBAYAR"}</span>{booking.payout?.reference && <small>Ref: {booking.payout.reference}</small>}</td><td>{booking.payout?.status === "PAID" ? <span className="admin-action-ok">Sudah dibayar</span> : <PayoutAdminActions bookingId={booking.id} />}</td></tr>)}</tbody></table></div>}</section></AdminShell>;
  } catch (error) { console.error("[admin/payouts] schema not ready", error); return <AdminShell active="payouts" title="Payout Mitra" sessionEmail={session.email}><section className="admin-section admin-panel admin-warning-panel"><h2>Schema payout belum aktif.</h2><p>Jalankan upgrade SQL terlebih dahulu.</p></section></AdminShell>; }
}
