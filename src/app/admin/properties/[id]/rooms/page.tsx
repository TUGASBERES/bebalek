import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { RoomPriceForm } from "@/components/admin/RoomPriceForm";
import { RoomAdminActions } from "@/components/admin/RoomAdminActions";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
function money(value: unknown) { return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value || 0)); }

export default async function PropertyRoomsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession(); if (!session) redirect("/admin/login");
  if (!process.env.DATABASE_URL) return <AdminShell active="rates" title="Kamar & Harga" sessionEmail={session.email}><section className="admin-section admin-panel admin-warning-panel"><h2>Database belum dikonfigurasi.</h2></section></AdminShell>;
  const { id } = await params; const { prisma } = await import("@/lib/prisma");
  let property;
  try {
    property = await prisma.property.findUnique({ where: { id }, select: { id: true, name: true, rooms: { orderBy: { createdAt: "asc" }, select: { id: true, name: true, slug: true, description: true, capacity: true, totalRooms: true, partnerNetRate: true, approvalMarkup: true, retailMarkup: true, basePrice: true, rateStatus: true, isActive: true, _count: { select: { bookings: true } } } } } });
  } catch (error) {
    console.error("[admin/rooms] schema not ready", error);
    return <AdminShell active="rates" title="Kamar & Harga" sessionEmail={session.email}><section className="admin-section admin-panel admin-warning-panel"><h2>Schema harga belum aktif.</h2><p>Jalankan <code>prisma/payment-foundation-upgrade.sql</code> pada database production terlebih dahulu.</p></section></AdminShell>;
  }
  if (!property) notFound();
  return <AdminShell active="rates" title="Kamar & Harga" sessionEmail={session.email}>
    <section className="admin-section"><div className="admin-section-head"><div><p>Pricing Management</p><h2>{property.name}</h2></div><Link className="admin-inline-link" href="/admin/properties">← Properti</Link></div></section>
    <section className="admin-section admin-panel"><h2>Tambah tipe kamar</h2><p className="admin-muted">Harga publik dihitung otomatis: Net Mitra + Approval Markup + Retail Markup.</p><RoomPriceForm propertyId={property.id} /></section>
    <section className="admin-section admin-panel"><div className="admin-section-head"><div><p>Room Types</p><h2>{property.rooms.length} tipe kamar</h2></div></div>
      {!property.rooms.length ? <div className="admin-empty">Belum ada tipe kamar.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Kamar</th><th>Net Mitra</th><th>Approval</th><th>Retail</th><th>Harga Publik</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{property.rooms.map((room) => <tr key={room.id}>
        <td><strong>{room.name}</strong><small>{room.capacity} tamu · {room.totalRooms} kamar · {room._count.bookings} booking</small></td><td>{money(room.partnerNetRate)}</td><td>{money(room.approvalMarkup)}</td><td>{money(room.retailMarkup)}</td><td><strong>{money(room.basePrice)}</strong></td><td><span className="admin-badge">{room.rateStatus}</span></td>
        <td><details className="admin-edit-details"><summary>Edit Harga</summary><div className="admin-edit-details-body"><RoomPriceForm compact propertyId={property.id} initial={{ ...room, partnerNetRate: room.partnerNetRate === null ? null : Number(room.partnerNetRate), approvalMarkup: Number(room.approvalMarkup), retailMarkup: Number(room.retailMarkup), rateStatus: String(room.rateStatus) }} /></div></details><RoomAdminActions id={room.id} name={room.name} bookingCount={room._count.bookings} /></td>
      </tr>)}</tbody></table></div>}
    </section>
  </AdminShell>;
}
