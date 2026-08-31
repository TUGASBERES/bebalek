import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { GoogleSyncPanel } from "@/components/admin/GoogleSyncPanel";
import { getAdminSession } from "@/lib/admin-auth";
import { getGoogleConnectionStatus } from "@/lib/google/status";

export const dynamic = "force-dynamic";

export default async function AdminGooglePage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const connection = await getGoogleConnectionStatus();
  let lastSync: { status: string; startedAt: Date; insertedCount: number; updatedCount: number; failedCount: number } | null = null;
  if (process.env.DATABASE_URL) {
    const { prisma } = await import("@/lib/prisma");
    lastSync = await prisma.syncLog.findFirst({ where: { source: "GOOGLE_CMS" }, orderBy: { startedAt: "desc" } }).catch(() => null);
  }

  return <AdminShell active="google" title="Google CMS" sessionEmail={session.email}>
    <section className="admin-section admin-panel">
      <p className="admin-label">KONEKSI GOOGLE</p>
      <h2>Sheets + Drive → Bebalek</h2>
      <p className="google-cms-copy">Metadata editorial dibaca dari Google Sheets, asset berasal dari Google Drive, lalu data operasional yang didukung disinkronkan ke PostgreSQL.</p>
      <GoogleSyncPanel sheets={connection.sheets} drive={connection.drive} />
    </section>

    <section className="admin-section admin-panel">
      <p className="admin-label">SYNC TERAKHIR</p>
      <h2>{lastSync ? lastSync.status : "Belum pernah sinkronisasi"}</h2>
      {lastSync ? <div className="last-sync-grid">
        <div><span>Mulai</span><strong>{lastSync.startedAt.toLocaleString("id-ID", { timeZone: "Asia/Makassar" })}</strong></div>
        <div><span>Baru</span><strong>{lastSync.insertedCount}</strong></div>
        <div><span>Update</span><strong>{lastSync.updatedCount}</strong></div>
        <div><span>Gagal</span><strong>{lastSync.failedCount}</strong></div>
      </div> : <p className="google-cms-copy">Klik “Sinkronkan Sekarang” setelah semua koneksi berstatus hijau.</p>}
    </section>

    <section className="admin-section admin-panel">
      <p className="admin-label">CATATAN MVP</p>
      <h2>Yang sudah ditulis ke database</h2>
      <div className="admin-module-grid">
        {["Regions & Areas", "Stay & Rooms", "Amenities", "Destinations", "Ride Routes", "SEO Metadata"].map((item) => <div key={item}>{item}<small>Persisted ke PostgreSQL</small></div>)}
        {["Content", "Trending", "FAQ / Footer", "Languages", "Trip Routes"].map((item) => <div key={item}>{item}<small>Dibaca + divalidasi, model CMS khusus menyusul</small></div>)}
      </div>
    </section>
  </AdminShell>;
}
