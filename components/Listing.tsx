import Link from "next/link";
import ProductCard from "./ProductCard";
import SortSelect from "./SortSelect";
import type { Product } from "@/lib/types";

export default function Listing({
  basePath,
  items,
  total,
  page,
  perPage,
  brands,
  brand,
  sort,
  extra = {},
}: {
  basePath: string;
  items: Product[];
  total: number;
  page: number;
  perPage: number;
  brands: string[];
  brand?: string;
  sort?: string;
  extra?: Record<string, string>;
}) {
  const url = (o: Record<string, string | number | undefined>) => {
    const q = new URLSearchParams();
    const all = { ...extra, marka: brand, rendezes: sort, ...o };
    for (const [k, v] of Object.entries(all)) if (v !== undefined && v !== "" && !(k === "oldal" && String(v) === "1")) q.set(k, String(v));
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const pages = Math.ceil(total / perPage);

  return (
    <div className="wrap">
      <div className="toolbar">
        <div className="chips" role="list">
          {brands.length > 1 && (
            <>
              <Link role="listitem" className="chip" aria-current={!brand ? "true" : undefined} href={url({ marka: undefined, oldal: 1 })}>Minden márka</Link>
              {brands.map((b) => (
                <Link role="listitem" key={b} className="chip" aria-current={brand === b ? "true" : undefined} href={url({ marka: b, oldal: 1 })}>{b}</Link>
              ))}
            </>
          )}
        </div>
        <SortSelect value={sort ?? ""} />
      </div>
      {items.length ? (
        <div className="grid">
          {items.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}
        </div>
      ) : (
        <div className="empty">
          <h2>Jelenleg nincs itt termék</h2>
          <p>Nézz vissza hamarosan – naponta érkeznek új darabok.</p>
          <Link className="btn ghost" href="/kategoria/ujdonsagok">Újdonságok</Link>
        </div>
      )}
      {pages > 1 && (
        <nav className="pager" aria-label="Oldalak">
          {page > 1 && <Link href={url({ oldal: page - 1 })} aria-label="Előző oldal">‹</Link>}
          {Array.from({ length: pages }, (_, i) => i + 1)
            .filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)
            .map((n, i, arr) => (
              <span key={n} style={{ display: "contents" }}>
                {i > 0 && n - arr[i - 1] > 1 && <span style={{ border: 0 }}>…</span>}
                {n === page ? <span className="on">{n}</span> : <Link href={url({ oldal: n })}>{n}</Link>}
              </span>
            ))}
          {page < pages && <Link href={url({ oldal: page + 1 })} aria-label="Következő oldal">›</Link>}
        </nav>
      )}
      <div style={{ height: 64 }} />
    </div>
  );
}
