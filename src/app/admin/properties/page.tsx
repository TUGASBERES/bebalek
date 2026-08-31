import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { PropertyAdminActions } from "@/components/admin/PropertyAdminActions";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
type SearchParams = Promise<Record<string, string | string[] | undefined>>;
function single(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] ?? "" : value ?? ""; }

export default async function AdminPropertiesPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if (!process.env.DATABASE_URL) return <AdminShell active="properties" title="Properti" sessionEmail={session.email}><section className="admin-section admin-panel admin-warning-panel"><h2>Database belum dikonfigurasi.</h2><p>Tambahkan <code>DATABASE_URL</code> agar properti dapat dikelola.</p></section></AdminShell>;

  const query = await searchParams;
  const search = single(query.q).trim();
  const status = single(query.status).toUpperCase();
  const statusValue = (["DRAFT", "ACTIVE", "INACTIVE"].includes(status) ? status : "") as "DRAFT" | "ACTIVE" | "INACTIVE" | "";
  const { prisma } = await import("@/lib/prisma");
  const where = {
    ...(statusValue ? { status: statusValue } : {}),
    ...(search ? { OR: [
      { name: { contains: search, mode: "insensitive" as const } },
      { address: { contains: search, mode: "insensitive" as const } },
      { area: { name: { contains: search, mode: "insensitive" as const } } },
    ] } : {}),
  };
  const [properties, total, active, draft, inactive] = await Promise.all([
    prisma.property.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: 100,
      select: {
        id: true, name: true, slug: true, featuredImage: true, status: true, isBebalekPick: true, updatedAt: true,
        region: { select: { name: true } }, area: { select: { name: true } }, propertyType: { select: { name: true } },
        _count: { select: { rooms: true, bookings: true } },
      },
    }),
    prisma.property.count(),
    prisma.property.count({ where: { status: "ACTIVE" } }),
    prisma.property.count({ where: { status: "DRAFT" } }),
    prisma.property.count({ where: { status: "INACTIVE" } }),
  ]);

  return <AdminShell active="properties" title="Properti" sessionEmail={session.email}>
    <section className="admin-section">
      <div className="admin-section-head"><div><p>Stay Management</p><h2>Kelola properti Bebalek.</h2></div><Link className="admin-inline-link" href="/admin/properties/new">+ Tambah Properti</Link></div>
      <div className="admin-stat-grid"><div className="admin-stat"><strong>{total}</strong><span>Total Properti</span></div><div className="admin-stat"><strong>{active}</strong><span>Active</span></div><div className="admin-stat"><strong>{draft}</strong><span>Draft</span></div><div className="admin-stat"><strong>{inactive}</strong><span>Inactive</span></div></div>
    </section>

    <section className="admin-section admin-panel">
      <form className="admin-toolbar" method="get"><input type="search" name="q" defaultValue={search} placeholder="Cari properti, alamat, atau area" /><select name="status" defaultValue={statusValue}><option value="">Semua status</option><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="INACTIVE">Inactive</option></select><button type="submit">Filter</button>{(search || statusValue) && <Link href="/admin/properties" className="admin-toolbar-reset">Reset</Link>}</form>
      {properties.length ? <div className="admin-table-wrap"><table className="admin-table admin-property-table"><thead><tr><th>Properti</th><th>Lokasi</th><th>Tipe</th><th>Kamar</th><th>Status</th><th>Diperbarui</th><th>Aksi</th></tr></thead><tbody>{properties.map((property) => <tr key={property.id}>
        <td><strong>{property.name}</strong><small>/{property.slug}{property.isBebalekPick ? " · Bebalek Pick" : ""}</small></td>
        <td>{property.area.name}<small>{property.region.name}</small></td>
        <td>{property.propertyType.name}</td>
        <td>{property._count.rooms}<small>{property._count.bookings} booking</small></td>
        <td><span className={`admin-badge admin-property-${property.status.toLowerCase()}`}>{property.status}</span></td>
        <td>{property.updatedAt.toLocaleDateString("id-ID", { timeZone: "Asia/Makassar" })}</td>
        <td><PropertyAdminActions id={property.id} name={property.name} bookingCount={property._count.bookings} /></td>
      </tr>)}</tbody></table></div> : <div className="admin-empty">Belum ada properti yang cocok. <Link href="/admin/properties/new">Tambah properti →</Link></div>}
    </section>
  </AdminShell>;
}
