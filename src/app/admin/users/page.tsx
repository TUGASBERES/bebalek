import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { UserAdminActions } from "@/components/admin/UserAdminActions";
import { getAdminSession } from "@/lib/admin-auth";
import { formatUserRegistrationStatus } from "@/lib/admin/validation";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const query = await searchParams;
  const search = single(query.q).trim();
  const role = single(query.role).toUpperCase();
  const status = single(query.status).toUpperCase();

  if (!process.env.DATABASE_URL) {
    return <AdminShell active="users" title="Pengguna" sessionEmail={session.email}><section className="admin-section admin-panel admin-warning-panel"><h2>Database belum dikonfigurasi.</h2><p>Tambahkan <code>DATABASE_URL</code> agar data registrasi dapat ditampilkan.</p></section></AdminShell>;
  }

  const { prisma } = await import("@/lib/prisma");
  const roleValue = (["SUPER_ADMIN", "ADMIN", "PARTNER", "CUSTOMER"].includes(role) ? role : "") as "SUPER_ADMIN" | "ADMIN" | "PARTNER" | "CUSTOMER" | "";
  const statusValue = (["ACTIVE", "SUSPENDED", "DISABLED"].includes(status) ? status : "") as "ACTIVE" | "SUSPENDED" | "DISABLED" | "";
  const where = {
    ...(roleValue ? { role: roleValue } : {}),
    ...(statusValue ? { status: statusValue } : {}),
    ...(search ? { OR: [
      { name: { contains: search, mode: "insensitive" as const } },
      { email: { contains: search, mode: "insensitive" as const } },
      { phone: { contains: search, mode: "insensitive" as const } },
    ] } : {}),
  };

  const [users, total, active, partners, suspended] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { id: true, name: true, email: true, phone: true, role: true, status: true, emailVerifiedAt: true, phoneVerifiedAt: true, createdAt: true },
    }),
    prisma.user.count(),
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.user.count({ where: { role: "PARTNER" } }),
    prisma.user.count({ where: { status: "SUSPENDED" } }),
  ]);

  return <AdminShell active="users" title="Pengguna" sessionEmail={session.email}>
    <section className="admin-section">
      <div className="admin-stat-grid">
        <div className="admin-stat"><strong>{total}</strong><span>Total Registrasi</span></div>
        <div className="admin-stat"><strong>{active}</strong><span>Akun Aktif</span></div>
        <div className="admin-stat"><strong>{partners}</strong><span>Partner</span></div>
        <div className="admin-stat"><strong>{suspended}</strong><span>Suspended</span></div>
      </div>
    </section>

    <section className="admin-section admin-panel">
      <div className="admin-section-head"><div><p>Registrasi</p><h2>Daftar pengguna Bebalek.</h2></div><span>Maksimal 100 hasil per pencarian.</span></div>
      <form className="admin-toolbar" method="get">
        <input type="search" name="q" defaultValue={search} placeholder="Cari nama, email, atau telepon" />
        <select name="role" defaultValue={roleValue}><option value="">Semua role</option><option value="CUSTOMER">Customer</option><option value="PARTNER">Partner</option><option value="ADMIN">Admin</option><option value="SUPER_ADMIN">Super Admin</option></select>
        <select name="status" defaultValue={statusValue}><option value="">Semua status</option><option value="ACTIVE">Aktif</option><option value="SUSPENDED">Suspended</option><option value="DISABLED">Disabled</option></select>
        <button type="submit">Filter</button>
        {(search || roleValue || statusValue) && <Link href="/admin/users" className="admin-toolbar-reset">Reset</Link>}
      </form>

      {users.length ? <div className="admin-table-wrap"><table className="admin-table admin-users-table"><thead><tr><th>Pengguna</th><th>Kontak</th><th>Registrasi</th><th>Verifikasi</th><th>Kelola</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}>
        <td><strong>{user.name}</strong><div className="admin-cell-badges"><span className="admin-badge">{user.role}</span><span className={`admin-badge admin-status-${user.status.toLowerCase()}`}>{user.status}</span></div></td>
        <td>{user.email}<small>{user.phone || "Nomor HP belum diisi"}</small></td>
        <td>{user.createdAt.toLocaleDateString("id-ID", { timeZone: "Asia/Makassar", day: "2-digit", month: "short", year: "numeric" })}<small>{user.createdAt.toLocaleTimeString("id-ID", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit" })} WITA</small></td>
        <td>{formatUserRegistrationStatus(user)}</td>
        <td><UserAdminActions userId={user.id} role={user.role} status={user.status} isSelf={user.email.toLowerCase() === session.email.toLowerCase()} protectedAccount={user.role === "SUPER_ADMIN" || user.role === "ADMIN"} /></td>
      </tr>)}</tbody></table></div> : <div className="admin-empty">Tidak ada pengguna yang cocok dengan filter.</div>}
    </section>
  </AdminShell>;
}
