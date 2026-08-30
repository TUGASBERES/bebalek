import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";

export const dynamic = "force-dynamic";
export default async function AdminDashboard(){
  const session = await getAdminSession(); if(!session) redirect("/admin/login");
  const googleDrive = Boolean(process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID);
  const googleSheet = Boolean(process.env.GOOGLE_MASTER_SHEET_ID);
  return <main className="admin-shell">
    <aside className="admin-sidebar">
      <Image src="/logo-bebalek.png" alt="Bebalek" width={1448} height={1086} className="admin-sidebar-logo" />
      <strong>ADMIN CENTER</strong>
      <nav><a href="#overview">Dashboard</a><a href="#operations">Operasional</a><a href="#content">Konten</a><Link href="/admin/google">Google CMS</Link></nav>
      <div className="admin-sidebar-bottom"><Link href="/id">Buka Website ↗</Link><AdminLogoutButton/></div>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar"><div className="admin-topbar-title"><AdminMobileNav/><div><p>BEBALEK ADMIN</p><h1>Dashboard</h1></div></div><div className="admin-user">{session.email}</div></header>
      <section id="overview" className="admin-section"><div className="admin-section-head"><div><p>Hari ini</p><h2>Yang perlu diperhatikan.</h2></div><span>Data transaksi akan tampil setelah database aktif.</span></div>
        <div className="admin-stat-grid">{[["—","Perlu Verifikasi"],["—","Menunggu Pembayaran"],["—","Check-in Hari Ini"],["—","Booking Aktif"]].map(([v,l])=><div className="admin-stat" key={l}><strong>{v}</strong><span>{l}</span></div>)}</div>
      </section>
      <section id="operations" className="admin-section admin-panel"><p className="admin-label">OPERASIONAL</p><h2>Booking workflow</h2><div className="admin-flow"><span>Permintaan Reservasi</span><b>→</b><span>Verifikasi Kamar</span><b>→</b><span>Pembayaran</span><b>→</b><span>Confirmed</span></div></section>
      <section id="content" className="admin-section admin-panel"><p className="admin-label">KONTEN</p><h2>Master data Bebalek</h2><div className="admin-module-grid">{["Regions & Areas","Stay & Rooms","Destinations","Trips & Ride","SEO Metadata","Footer & FAQ"].map(x=><div key={x}>{x}<small>Google Sheets → PostgreSQL</small></div>)}</div></section>
      <section id="google" className="admin-section admin-panel"><p className="admin-label">GOOGLE CMS</p><h2>Status integrasi</h2><div className="integration-grid"><div><span className={googleSheet?"status-dot active":"status-dot"}/><strong>Google Sheets</strong><small>{googleSheet?"Master Sheet ID terpasang":"Belum dikonfigurasi"}</small></div><div><span className={googleDrive?"status-dot active":"status-dot"}/><strong>Google Drive</strong><small>{googleDrive?"Root Folder ID terpasang":"Belum dikonfigurasi"}</small></div></div><div style={{marginTop:16}}><Link className="admin-inline-link" href="/admin/google">Buka Google CMS →</Link></div></section>
    </div>
  </main>;
}
