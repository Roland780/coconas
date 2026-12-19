import Link from "next/link";
import Logo, { PATTERN } from "@/components/Logo";
import ProductCard from "@/components/ProductCard";
import Rail from "@/components/Rail";
import { IconBox, IconHand, IconShield, IconStore } from "@/components/icons";
import { categoryCounts, categoryCovers, listProducts } from "@/lib/db";
import { CATEGORIES, SITE } from "@/lib/site";

export default async function Home() {
  const [fresh, sale, featured, counts, covers] = await Promise.all([
    listProducts({ limit: 16 }),
    listProducts({ sale: true, limit: 16 }),
    listProducts({ featured: true, limit: 16 }),
    categoryCounts(),
    categoryCovers(),
  ]);
  const heroPicks = (featured.items.length >= 2 ? featured.items : fresh.items).slice(0, 2);
  const cats = CATEGORIES.filter((c) => counts[c.slug]);

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-pattern" style={{ backgroundImage: PATTERN }} />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Coconas Atelier · Budapest</span>
            <h1>
              Eredeti designer darabok, <em>elérhető áron</em>
            </h1>
            <p>
              Válogatott Michael Kors, Karl Lagerfeld és DKNY táskák, cipők, ruhák és kiegészítők. Jelöld meg, ami tetszik, és
              mi visszahívunk – személyes átvétel Budapesten vagy postai küldés.
            </p>
            <div className="hero-actions">
              <Link className="btn gold" href="/kategoria/ujdonsagok">Újdonságok</Link>
              <Link className="btn light" href="/kategoria/akcio">Akciós termékek</Link>
            </div>
            <div className="hero-brands">
              {SITE.brands.map((b) => <span key={b}>{b}</span>)}
            </div>
          </div>
          {heroPicks.length === 2 ? (
            <div className="hero-visual">
              {heroPicks.map((p, i) => (
                <Link key={p.id} href={`/termek/${p.slug}`} aria-label={`${p.brand} ${p.name}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images[0]} alt="" loading={i ? "lazy" : "eager"} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="hero-emblem"><Logo light large as="div" /></div>
          )}
        </div>
      </section>

      {/* BIZALOM */}
      <section className="trust" aria-label="Miért nálunk?">
        <ul className="wrap">
          <li><IconShield /><div><b>Eredeti termékek</b><span>Minden darabot ellenőrzünk</span></div></li>
          <li><IconStore /><div><b>Személyes átvétel</b><span>Budapesten, egyeztetés után</span></div></li>
          <li><IconBox /><div><b>Postai küldés</b><span>Gondos csomagolással</span></div></li>
          <li><IconHand /><div><b>Nincs előre fizetés</b><span>Először beszélünk</span></div></li>
        </ul>
      </section>

      {/* ÚJDONSÁGOK */}
      {fresh.items.length > 0 ? (
        <section className="section">
          <div className="wrap">
            <Rail eyebrow="Most érkezett" title="Újdonságok" href="/kategoria/ujdonsagok">
              {fresh.items.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 2} />)}
            </Rail>
          </div>
        </section>
      ) : (
        <section className="section">
          <div className="wrap empty">
            <h2>Hamarosan érkeznek a termékek</h2>
            <p>Kövesd az oldalt, vagy hívj minket: {SITE.phoneDisplay}</p>
          </div>
        </section>
      )}

      {/* KATEGÓRIÁK */}
      {cats.length > 0 && (
        <section className="section tint">
          <div className="wrap">
            <Rail eyebrow="Böngéssz" title="Kategóriák" href="/kategoria/osszes" linkLabel="Összes termék">
              {cats.map((c) => (
                <Link key={c.slug} href={`/kategoria/${c.slug}`} className="cat-tile">
                  {covers[c.slug] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={covers[c.slug]} alt="" loading="lazy" />
                  ) : (
                    <div className="ph" style={{ backgroundImage: PATTERN, opacity: 0.4 }} />
                  )}
                  <span className="lbl">
                    <b>{c.name}</b>
                    <small>{counts[c.slug]} termék</small>
                  </span>
                </Link>
              ))}
            </Rail>
          </div>
        </section>
      )}

      {/* AKCIÓ */}
      {sale.items.length > 0 && (
        <section className="section">
          <div className="wrap">
            <Rail eyebrow="Kedvezményes árak" title="Akciós termékek" href="/kategoria/akcio">
              {sale.items.map((p) => <ProductCard key={p.id} p={p} />)}
            </Rail>
          </div>
        </section>
      )}

      {/* NÉPSZERŰ */}
      {featured.items.length > 0 && (
        <section className="section tint">
          <div className="wrap">
            <Rail eyebrow="Kedvenceink" title="Népszerű termékek">
              {featured.items.map((p) => <ProductCard key={p.id} p={p} />)}
            </Rail>
          </div>
        </section>
      )}

      {/* MÁRKÁK */}
      <section className="section">
        <div className="wrap">
          <div className="section-head center">
            <span className="eyebrow">Márkáink</span>
            <h2>Akiket szeretünk</h2>
          </div>
          <div className="brands">
            {SITE.brands.map((b) => (
              <Link key={b} href={`/kategoria/osszes?marka=${encodeURIComponent(b)}`}>{b}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOGYAN */}
      <section className="section tint" id="hogyan">
        <div className="wrap">
          <div className="section-head center">
            <span className="eyebrow">Egyszerű és biztonságos</span>
            <h2>Így vásárolhatsz nálunk</h2>
          </div>
          <div className="steps">
            <div className="step">
              <h3>Jelöld meg, ami tetszik</h3>
              <p>Nyomj az „Érdekel” gombra a termékeknél – egyszerre többet is összegyűjthetsz.</p>
            </div>
            <div className="step">
              <h3>Küldd el az érdeklődést</h3>
              <p>Add meg a neved és a telefonszámod. Online fizetés nincs, semmire nem kötelez.</p>
            </div>
            <div className="step">
              <h3>Visszahívunk</h3>
              <p>Egyeztetjük a részleteket: személyes átvétel Budapesten vagy postai küldés, fizetés átvételkor.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SHOWROOM */}
      <section className="showroom">
        <div>
          <span className="eyebrow">Showroom</span>
          <h2>Gyere el, és próbáld fel személyesen</h2>
          <p>Előzetes egyeztetés után szívesen várunk budapesti showroomunkban, ahol minden darabot megnézhetsz és felpróbálhatsz.</p>
          <dl>
            <dt>Cím</dt>
            <dd><a href={SITE.mapsUrl} target="_blank" rel="noopener">{SITE.address}</a></dd>
            <dt>Telefon</dt>
            <dd><a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phoneDisplay}</a></dd>
            <dt>E-mail</dt>
            <dd><a href={`mailto:${SITE.email}`}>{SITE.email}</a></dd>
          </dl>
        </div>
        <div className="pat" style={{ backgroundImage: PATTERN, backgroundSize: "64px 64px" }}>
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "radial-gradient(circle, rgba(13,12,11,.92) 30%, rgba(13,12,11,.55) 100%)" }}>
            <Logo light large as="div" />
          </div>
        </div>
      </section>
    </>
  );
}
