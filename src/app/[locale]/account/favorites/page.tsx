import { AccountNav } from "@/components/account/AccountNav";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/prisma";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const user = await requireCurrentUser(locale, `/${locale}/account/favorites`);
  const favorites = await prisma.favorite.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  return <div className="container account-page">
    <div className="account-heading"><p className="eyebrow">Akun</p><h1>Favorit</h1><p>Tempat dan pilihan yang Anda simpan untuk perjalanan berikutnya.</p></div>
    <AccountNav locale={locale} />
    {favorites.length === 0 ? <section className="account-panel empty-state"><h2>Belum ada favorit.</h2><p>Saat fitur simpan digunakan, pilihan Anda akan muncul di sini.</p></section> :
      <section className="account-list">{favorites.map((favorite) => <article className="account-list-card" key={favorite.id}>
        <div><small>{favorite.entityType}</small><h2>{favorite.entityId}</h2><p>Disimpan {favorite.createdAt.toISOString().slice(0,10)}</p></div>
      </article>)}</section>}
  </div>;
}
