import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/admin-auth";
import { formatUserRegistrationStatus } from "@/lib/admin/validation";

export const dynamic = "force-dynamic";

type DashboardData = {
  totalUsers: number;
  recentRegistrations: number;
  totalProperties: number;
  activeProperties: number;
  draftProperties: number;
  activeBookings: number;
  users: Array<{ id: string; name: string; email: string; role: string; status: string; emailVerifiedAt: Date | null; phoneVerifiedAt: Date | null; createdAt: Date }>;
  properties: Array<{ id: string; name: string; status: string; createdAt: Date; region: { name: string }; area: { name: string } }>;
};

async function loadDashboardData(): Promise<DashboardData | null> {
  if (!process.env.DATABASE_URL) return null;
  try {
    const { prisma } = await import("@/lib/prisma");
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [totalUsers, recentRegistrations, totalProperties, activeProperties, draftProperties, activeBookings, users, properties] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      prisma.property.count(),
      prisma.property.count({ where: { status: "ACTIVE" } }),
      prisma.property.count({ where: { status: "DRAFT" } }),
      prisma.booking.count({ where: { status: { in: ["PENDING_VERIFICATION", "VERIFIED", "AWAITING_PAYMENT", "PAID", "CONFIRMED"] } } }),
      prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, name: true, email: true, role: true, status: true, emailVerifiedAt: true, phoneVerifiedAt: true, createdAt: true } }),
      prisma.property.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, status: true, createdAt: true, region: { select: { name: true } }, area: { select: { name: true } } } }),
    ]);
    return { totalUsers, recentRegistrations, totalProperties, activeProperties, draftProperties, activeBookings, users, properties };
  } catch (error) {
    console.error("[admin/dashboard] failed loading data", error);
    return null;
  }
}

export default async function AdminDashboard() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const data = await loadDashboardData();

  return <AdminShell active="dashboard" title="Dashboard" sessionEmail={session.email}>
    {!data ? <section className="admin-section admin-panel admin-warning-panel"><p className="admin-label">DATABASE</p><h2>Data admin belum dapat dibaca.</h2><p>Pastikan <code>DATABASE_URL</code> aktif dan tabel Prisma sudah tersedia di database production.</p></section> : <>
      <section className="admin-section">
        <div className="admin-section-head"><div><p>Ringkasan</p><h2>Kondisi Bebalek saat ini.</h2></div><span>Data langsung dari PostgreSQL.</span></div>
        <div className="admin-stat-grid admin-stat-grid-six">
          <div className="admin-stat"><strong>{data.totalUsers}</strong><span>Total Pengguna</span></div>
          <div className="admin-stat"><strong>{data.recentRegistrations}</strong><span>Registrasi 7 Hari</span></div>
          <div className="admin-stat"><strong>{data.totalProperties}</strong><span>Total Properti</span></div>
          <div className="admin-stat"><strong>{data.activeProperties}</strong><span>Properti Aktif</span></div>
          <div className="admin-stat"><strong>{data.draftProperties}</strong><span>Properti Draft</span></div>
          <div className="admin-stat"><strong>{data.activeBookings}</strong><span>Booking Berjalan</span></div>
        </div>
      </section>

      <section className="admin-section admin-panel">
        <div className="admin-section-head"><div><p>Registrasi terbaru</p><h2>Pengguna baru.</h2></div><Link className="admin-inline-link" href="/admin/users">Kelola Pengguna →</Link></div>
        {data.users.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Nama</th><th>Role</th><th>Status</th><th>Verifikasi</th><th>Terdaftar</th></tr></thead><tbody>{data.users.map((user) => <tr key={user.id}><td><strong>{user.name}</strong><small>{user.email}</small></td><td><span className="admin-badge">{user.role}</span></td><td><span className={`admin-badge admin-status-${user.status.toLowerCase()}`}>{user.status}</span></td><td>{formatUserRegistrationStatus(user)}</td><td>{user.createdAt.toLocaleDateString("id-ID", { timeZone: "Asia/Makassar" })}</td></tr>)}</tbody></table></div> : <div className="admin-empty">Belum ada pengguna terdaftar.</div>}
      </section>

      <section className="admin-section admin-panel">
        <div className="admin-section-head"><div><p>Properti terbaru</p><h2>Stay yang dikelola.</h2></div><Link className="admin-inline-link" href="/admin/properties">Kelola Properti →</Link></div>
        {data.properties.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Properti</th><th>Wilayah</th><th>Status</th><th>Dibuat</th></tr></thead><tbody>{data.properties.map((property) => <tr key={property.id}><td><strong>{property.name}</strong></td><td>{property.area.name}<small>{property.region.name}</small></td><td><span className={`admin-badge admin-property-${property.status.toLowerCase()}`}>{property.status}</span></td><td>{property.createdAt.toLocaleDateString("id-ID", { timeZone: "Asia/Makassar" })}</td></tr>)}</tbody></table></div> : <div className="admin-empty">Belum ada properti. <Link href="/admin/properties/new">Tambah properti pertama →</Link></div>}
      </section>
    </>}
  </AdminShell>;
}
