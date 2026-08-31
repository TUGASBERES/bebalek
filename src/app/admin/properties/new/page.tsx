import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function NewPropertyPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if (!process.env.DATABASE_URL) return <AdminShell active="properties" title="Tambah Properti" sessionEmail={session.email}><section className="admin-panel admin-warning-panel"><h2>Database belum dikonfigurasi.</h2></section></AdminShell>;

  const { prisma } = await import("@/lib/prisma");
  const [regions, areas, propertyTypes] = await Promise.all([
    prisma.region.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.area.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, regionId: true, name: true } }),
    prisma.propertyType.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return <AdminShell active="properties" title="Tambah Properti" sessionEmail={session.email}>
    <section className="admin-section admin-panel"><div className="admin-section-head"><div><p>Properti Baru</p><h2>Masukkan data Stay.</h2></div><span>Default disimpan sebagai Draft.</span></div><PropertyForm regions={regions} areas={areas} propertyTypes={propertyTypes} /></section>
  </AdminShell>;
}
