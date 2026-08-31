import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if (!process.env.DATABASE_URL) return <AdminShell active="properties" title="Edit Properti" sessionEmail={session.email}><section className="admin-panel admin-warning-panel"><h2>Database belum dikonfigurasi.</h2></section></AdminShell>;

  const { id } = await params;
  const { prisma } = await import("@/lib/prisma");
  const [property, regions, areas, propertyTypes] = await Promise.all([
    prisma.property.findUnique({ where: { id }, select: { id: true, regionId: true, areaId: true, propertyTypeId: true, name: true, slug: true, shortDescription: true, description: true, address: true, postalCode: true, latitude: true, longitude: true, googlePlaceId: true, checkinTime: true, checkoutTime: true, featuredImage: true, driveFolderId: true, isBebalekPick: true, status: true } }),
    prisma.region.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.area.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, regionId: true, name: true } }),
    prisma.propertyType.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!property) notFound();

  return <AdminShell active="properties" title="Edit Properti" sessionEmail={session.email}>
    <section className="admin-section admin-panel"><div className="admin-section-head"><div><p>Properti</p><h2>{property.name}</h2></div><span>ID: {property.id}</span></div><PropertyForm regions={regions} areas={areas} propertyTypes={propertyTypes} initial={property} /></section>
  </AdminShell>;
}
