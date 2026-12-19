"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useInterest } from "./Interest";
import { IconHeart, IconPhone } from "./icons";
import { SITE, ft } from "@/lib/site";

type Props = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  salePrice: number | null;
  image: string;
  sizes: string[];
  sold: boolean;
};

export default function PdpActions(p: Props) {
  const { has, add, items } = useInterest();
  const [size, setSize] = useState<string | undefined>(p.sizes.length === 1 ? p.sizes[0] : undefined);
  const [warn, setWarn] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const main = useRef<HTMLDivElement>(null);
  const inList = has(p.id);
  const cur = items.find((x) => x.id === p.id);
  const price = p.salePrice ?? p.price;

  useEffect(() => {
    const el = main.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const doAdd = () => {
    if (p.sizes.length > 1 && !size) {
      setWarn(true);
      main.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    add({ id: p.id, slug: p.slug, name: p.name, brand: p.brand, price, image: p.image, size });
  };

  if (p.sold) {
    return (
      <div className="note err">Ez a termék már elkelt. Hasonlót keresel? Hívj minket: <a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phoneDisplay}</a></div>
    );
  }

  return (
    <>
      {p.sizes.length > 0 && (
        <div style={{ display: "grid", gap: 10 }}>
          <span className="eyebrow" style={{ color: "var(--ink-2)" }}>
            Méret{p.sizes.length > 1 ? " – válassz" : ""}
          </span>
          <div className="sizes" role="group" aria-label="Méret">
            {p.sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                onClick={() => {
                  setSize(s);
                  setWarn(false);
                }}
              >
                {s}
              </button>
            ))}
          </div>
          {warn && <span className="size-hint">Kérlek, válassz méretet.</span>}
        </div>
      )}
      <div ref={main} className="cta-row">
        {inList && cur?.size === size ? (
          <Link className="btn gold" href="/erdeklodes">Listán · Küldés →</Link>
        ) : (
          <button className="btn" type="button" onClick={doAdd}>
            <IconHeart width={18} height={18} stroke="currentColor" fill="none" strokeWidth={1.5} /> Érdekel
          </button>
        )}
        <a className="btn ghost" href={`tel:${SITE.phone.replace(/\s/g, "")}`} aria-label="Hívás">
          <IconPhone width={18} height={18} stroke="currentColor" fill="none" strokeWidth={1.5} />
        </a>
      </div>
      <div className={`sticky-cta${showBar ? " show" : ""}`} aria-hidden={!showBar}>
        <div className="price">
          <span className={p.salePrice ? "now sale" : "now"}>{ft(price)}</span>
          {p.salePrice && <s>{ft(p.price)}</s>}
        </div>
        {inList ? (
          <Link className="btn gold" href="/erdeklodes" tabIndex={showBar ? 0 : -1}>Lista</Link>
        ) : (
          <button className="btn" type="button" onClick={doAdd} tabIndex={showBar ? 0 : -1}>Érdekel</button>
        )}
      </div>
    </>
  );
}
