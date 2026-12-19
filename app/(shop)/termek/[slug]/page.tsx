import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Gallery from "@/components/Gallery";
import PdpActions from "@/components/PdpActions";
import ProductCard, { onSale, pct } from "@/components/ProductCard";
import Rail from "@/components/Rail";
import { IconBox, IconShield, IconStore } from "@/components/icons";
import { getProductBySlug, listProducts } from "@/lib/db";
import { SITE, categoryName, ft } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return { title: "Termék" };
  return {
    title: `${p.brand} ${p.name}`.trim(),
    description: p.description.slice(0, 160) || `${p.brand} ${p.name} – ${ft(p.salePrice ?? p.price)}`,
    openGraph: { images: p.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProductBySlug((await params).slug);
  if (!p || p.status === "hidden") notFound();
  const related = await listProducts({ category: p.category, excludeId: p.id, limit: 12 });
  const sold = p.status === "sold";
  const alt = `${p.brand} ${p.name}`.trim();

  return (
    <>
      <div className="wrap pdp-crumbs">
        <nav className="crumbs" aria-label="Morzsamenü">
          <Link href="/">Főoldal</Link><span>/</span>
          <Link href={`/kategoria/${p.category}`}>{categoryName(p.category)}</Link><span>/</span>
          {p.name}
        </nav>
      </div>
      <div className="wrap pdp-wrap">
        <div className="pdp">
          <Gallery images={p.images} alt={alt} />
          <div className="pdp-info">
            <div style={{ display: "grid", gap: 10 }}>
              {p.brand && <span className="eyebrow">{p.brand}</span>}
              <h1>{p.name}</h1>
            </div>
            {onSale(p) ? (
              <div className="price">
                <span className="now sale">{ft(p.salePrice!)}</span>
                <s>{ft(p.price)}</s>
                <span className="pct">-{pct(p)}%</span>
              </div>
            ) : (
              <div className="price"><span className="now">{ft(p.price)}</span></div>
            )}
            {(p.condition || p.color) && (
              <div className="meta-line">
                {p.condition && <span>Állapot: <b>{p.condition}</b></span>}
                {p.color && <span>Szín: <b>{p.color}</b></span>}
              </div>
            )}
            <PdpActions
              id={p.id}
              slug={p.slug}
              name={p.name}
              brand={p.brand}
              price={p.price}
              salePrice={onSale(p) ? p.salePrice : null}
              image={p.images[0]}
              sizes={p.sizes}
              sold={sold}
            />
            <div className="reassure">
              <div><IconShield /> 100% eredeti termék, személyesen ellenőrizve</div>
              <div><IconStore /> Személyes átvétel Budapesten, felpróbálással</div>
              <div><IconBox /> Postai küldés – fizetés egyeztetés szerint</div>
            </div>
            <div className="acc">
              {p.description && (
                <details open>
                  <summary>Leírás</summary>
                  <div className="inner">{p.description}</div>
                </details>
              )}
              {p.specs.length > 0 && (
                <details open={!p.description}>
                  <summary>Részletek</summary>
                  <div className="inner" style={{ whiteSpace: "normal" }}>
                    <dl className="specs">
                      {p.specs.map((s, i) => (
                        <div key={i} style={{ display: "contents" }}>
                          <dt>{s.k}</dt>
                          <dd>{s.v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </details>
              )}
              <details>
                <summary>Átvétel és fizetés</summary>
                <div className="inner">
                  Nincs online fizetés. Az „Érdekel” gombbal jelezd, mi tetszik, majd küldd el az érdeklődést – rövidesen visszahívunk.{"\n\n"}
                  Személyes átvétel: {SITE.address}, előzetes egyeztetéssel.{"\n"}
                  Postai küldés: az aktuális postaköltséget egyeztetéskor megadjuk.
                </div>
              </details>
              <details>
                <summary>Kérdésed van?</summary>
                <div className="inner">
                  Hívj minket: <a href={`tel:${SITE.phone.replace(/\s/g, "")}`}><u>{SITE.phoneDisplay}</u></a>{"\n"}
                  E-mail: <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("Kérdés: " + alt)}`}><u>{SITE.email}</u></a>
                </div>
              </details>
            </div>
          </div>
        </div>
      </div>
      {related.items.length > 0 && (
        <section className="section tint">
          <div className="wrap">
            <Rail eyebrow="Ez is tetszhet" title="Hasonló termékek" href={`/kategoria/${p.category}`}>
              {related.items.map((r) => <ProductCard key={r.id} p={r} />)}
            </Rail>
          </div>
        </section>
      )}
    </>
  );
}
