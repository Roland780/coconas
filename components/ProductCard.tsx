import Link from "next/link";
import type { Product } from "@/lib/types";
import { ft } from "@/lib/site";
import QuickAdd from "./QuickAdd";

export function isNew(p: Product) {
  return Date.now() - new Date(p.createdAt).getTime() < 1000 * 60 * 60 * 24 * 10;
}
export function onSale(p: Product) {
  return !!p.salePrice && p.salePrice < p.price;
}
export function pct(p: Product) {
  return p.salePrice ? Math.round((1 - p.salePrice / p.price) * 100) : 0;
}

export function Price({ p }: { p: Product }) {
  return onSale(p) ? (
    <div className="price">
      <span className="now sale">{ft(p.salePrice!)}</span>
      <s>{ft(p.price)}</s>
    </div>
  ) : (
    <div className="price"><span className="now">{ft(p.price)}</span></div>
  );
}

export default function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const sold = p.status === "sold";
  return (
    <article className="card">
      <div className="card-media">
        <Link href={`/termek/${p.slug}`} className="media-link" aria-label={`${p.brand} ${p.name}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.images[0]} alt={`${p.brand} ${p.name}`} loading={priority ? "eager" : "lazy"} />
          {p.images[1] && !sold && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="alt" src={p.images[1]} alt="" loading="lazy" />
          )}
        </Link>
        <div className="tags">
          {onSale(p) && !sold && <span className="tag sale">-{pct(p)}%</span>}
          {isNew(p) && !sold && <span className="tag new">Új</span>}
        </div>
        {sold && <div className="sold-veil"><span>Elkelt</span></div>}
        {!sold && (
          <QuickAdd item={{ id: p.id, slug: p.slug, name: p.name, brand: p.brand, price: p.salePrice ?? p.price, image: p.images[0] }} />
        )}
      </div>
      <Link href={`/termek/${p.slug}`} className="card-body">
        <span className="card-brand">{p.brand || "\u00a0"}</span>
        <h3 className="card-name">{p.name}</h3>
        <Price p={p} />
      </Link>
    </article>
  );
}
