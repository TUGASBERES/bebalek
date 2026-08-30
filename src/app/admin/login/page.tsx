import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export default async function AdminLoginPage(){
  if (await getAdminSession()) redirect("/admin/dashboard");
  return <main className="admin-login-page"><section className="admin-login-card">
    <Image src="/logo-bebalek.png" alt="Bebalek" width={1448} height={1086} className="admin-logo" priority />
    <p className="admin-kicker">Bebalek Admin Center</p><h1>Kelola perjalanan dari satu tempat.</h1>
    <p className="admin-login-copy">Masuk untuk verifikasi reservasi, mengelola Stay dan destinasi, serta memantau sinkronisasi Google.</p>
    <AdminLoginForm />
    <Link className="admin-back" href="/id">← Kembali ke Bebalek</Link>
  </section></main>;
}
