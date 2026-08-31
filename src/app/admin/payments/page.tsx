import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { PaymentAdminActions } from "@/components/admin/PaymentAdminActions";
import { getAdminSession } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
function money(value: unknown) { return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value || 0)); }
export default async function AdminPaymentsPage() {
  const session = await getAdminSession(); if (!session) redirect("/admin/login");
  if (!process.env.DATABASE_URL) return <AdminShell active="payments" title="Pembayaran" sessionEmail={session.email}><section className="admin-section admin-panel admin-warning-panel"><h2>Database belum dikonfigurasi.</h2></section></AdminShell>;
  const { prisma } = await import("@/lib/prisma");
  try {
    const [payments, pending, paid, failed] = await Promise.all([
      prisma.payment.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { booking: { select: { bookingCode: true, totalAmount: true, partnerPayable: true, grossMargin: true, platformFeeRate: true, platformFeeAmount: true, taxAmount: true, paymentFeeAmount: true, estimatedNetMargin: true, property: { select: { name: true } }, user: { select: { name: true, email: true } } } } } }),
      prisma.payment.count({ where: { status: "PENDING" } }), prisma.payment.count({ where: { status: "PAID" } }), prisma.payment.count({ where: { status: { in: ["FAILED", "EXPIRED", "CANCELLED"] } } }),
    ]);
    return <AdminShell active="payments" title="Pembayaran" sessionEmail={session.email}>
      <section className="admin-section"><div className="admin-section-head"><div><p>Finance</p><h2>Transaksi customer.</h2></div><span>QRIS/VA sandbox + transfer manual.</span></div><div className="admin-stat-grid"><div className="admin-stat"><strong>{payments.length}</strong><span>100 transaksi terakhir</span></div><div className="admin-stat"><strong>{pending}</strong><span>Pending</span></div><div className="admin-stat"><strong>{paid}</strong><span>Paid</span></div><div className="admin-stat"><strong>{failed}</strong><span>Failed/Expired</span></div></div></section>
      <section className="admin-section admin-panel">{!payments.length ? <div className="admin-empty">Belum ada transaksi pembayaran.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Booking</th><th>Customer</th><th>Metode</th><th>Total</th><th>Hak Mitra</th><th>Fee Bebalek</th><th>Margin</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{payments.map((payment) => <tr key={payment.id}><td><strong>{payment.booking.bookingCode}</strong><small>{payment.booking.property.name}</small></td><td>{payment.booking.user.name}<small>{payment.booking.user.email}</small></td><td>{payment.method || payment.provider}<small>{payment.provider}</small></td><td>{money(payment.amount)}</td><td>{money(payment.booking.partnerPayable)}</td><td>{money(payment.booking.platformFeeAmount)}<small>{Number(payment.booking.platformFeeRate)}% dari customer pay</small></td><td>{money(payment.booking.estimatedNetMargin)}<small>gross {money(payment.booking.grossMargin)} · pajak {money(payment.booking.taxAmount)} · gateway {money(payment.booking.paymentFeeAmount)}</small></td><td><span className="admin-badge">{payment.status}</span></td><td><PaymentAdminActions id={payment.id} provider={payment.provider} method={payment.method} status={payment.status} /></td></tr>)}</tbody></table></div>}</section>
    </AdminShell>;
  } catch (error) { console.error("[admin/payments] schema not ready", error); return <AdminShell active="payments" title="Pembayaran" sessionEmail={session.email}><section className="admin-section admin-panel admin-warning-panel"><h2>Schema pembayaran belum aktif.</h2><p>Jalankan <code>prisma/payment-foundation-upgrade.sql</code> terlebih dahulu.</p></section></AdminShell>; }
}
