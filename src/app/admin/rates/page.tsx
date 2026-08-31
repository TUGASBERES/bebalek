import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
export default async function AdminRatesPage() {
  const session = await getAdminSession(); if (!session) redirect("/admin/login");
  if (!process.env.DATABASE_URL) return <AdminShell active="rates" title="Kamar & Harga" sessionEmail={session.email}><section className="admin-section admin-panel admin-warning-panel"><h2>Database belum dikonfigurasi.</h2></section></AdminShell>;
  const { prisma } = await import("@/lib/prisma");
  try {
    const properties = await prisma.property.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, status: true, area: { select: { name: true } }, rooms: { select: { id: true, rateStatus: true } } } });
    return <AdminShell active="rates" title="Kamar & Harga" sessionEmail={session.email}><section className="admin-section"><div className="admin-section-head"><div><p>Pricing Management</p><h2>Pilih properti untuk mengatur net rate dan markup.</h2></div></div></section><section className="admin-section admin-panel">{!properties.length ? <div className="admin-empty">Belum ada properti.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Properti</th><th>Area</th><th>Kamar</th><th>Approved</th><th>Status Properti</th><th>Aksi</th></tr></thead><tbody>{properties.map((property) => <tr key={property.id}><td><strong>{property.name}</strong></td><td>{property.area.name}</td><td>{property.rooms.length}</td><td>{property.rooms.filter((room) => room.rateStatus === "APPROVED").length}</td><td><span className="admin-badge">{property.status}</span></td><td><Link className="admin-action-link" href={`/admin/properties/${property.id}/rooms`}>Atur Kamar & Harga</Link></td></tr>)}</tbody></table></div>}</section></AdminShell>;
  } catch (error) { console.error("[admin/rates] schema not ready", error); return <AdminShell active="rates" title="Kamar & Harga" sessionEmail={session.email}><section className="admin-section admin-panel admin-warning-panel"><h2>Schema harga belum aktif.</h2><p>Jalankan <code>prisma/payment-foundation-upgrade.sql</code>.</p></section></AdminShell>; }
}
