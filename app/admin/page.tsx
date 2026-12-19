import Link from "next/link";
import AdminList from "@/components/admin/AdminList";
import Filters from "@/components/admin/Filters";
import { adminStats, listProducts, storageMode } from "@/lib/db";
import type { ProductStatus } from "@/lib/types";

type Props = { searchParams: Promise<Record<string, string | undefined>> };
const PER = 60;

export default async function AdminHome({ searchParams }: Props) {
  const sp = await searchParams;
  const status = (["active", "sold", "hidden"] as const).includes(sp.allapot as ProductStatus) ? (sp.allapot as ProductStatus) : undefined;
  const page = Math.max(1, Number(sp.oldal) || 1);
  const [stats, list] = await Promise.all([
    adminStats(),
    listProducts({ admin: true, status, category: sp.kat || undefined, q: sp.q || undefined, limit: PER, offset: (page - 1) * PER }),
  ]);
  const qs = (o: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: sp.q, kat: sp.kat, allapot: sp.allapot, ...o })) if (v) q.set(k, v);
    return `/admin${q.size ? `?${q}` : ""}`;
  };
  const pages = Math.ceil(list.total / PER);

  return (
    <div className="a-wrap">
      {storageMode === "file" && process.env.NODE_ENV === "production" && (
        <div className="note err" style={{ marginBottom: 16 }}>Nincs adatbázis csatlakoztatva (DATABASE_URL). A változások nem maradnak meg!</div>
      )}
      <div className="a-head">
        <h1>Termékek</h1>
        <Link className="btn" href="/admin/uj">+ Új termék</Link>
      </div>
      <div className="a-stats">
        <Link href={qs({ allapot: undefined, oldal: undefined })} aria-current={!status ? "true" : undefined}><b>{stats.active + stats.sold + stats.hidden}</b>összes</Link>
        <Link href={qs({ allapot: "active", oldal: undefined })} aria-current={status === "active" ? "true" : undefined}><b>{stats.active}</b>kint van</Link>
        <Link href={qs({ allapot: "sold", oldal: undefined })} aria-current={status === "sold" ? "true" : undefined}><b>{stats.sold}</b>elkelt</Link>
        <Link href={qs({ allapot: "hidden", oldal: undefined })} aria-current={status === "hidden" ? "true" : undefined}><b>{stats.hidden}</b>rejtett</Link>
      </div>
      <Filters q={sp.q} kat={sp.kat} allapot={status} />
      <AdminList items={list.items} />
      {pages > 1 && (
        <nav className="pager">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
            n === page ? <span key={n} className="on">{n}</span> : <Link key={n} href={qs({ oldal: String(n) })}>{n}</Link>,
          )}
        </nav>
      )}
      <Link className="btn gold fab" href="/admin/uj">+ Új termék</Link>
    </div>
  );
}
