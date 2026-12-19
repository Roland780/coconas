"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { IconClose, IconHeart, IconMenu, IconSearch } from "./icons";
import { useInterest } from "./Interest";
import { CATEGORIES, SITE } from "@/lib/site";

export default function Header({ counts }: { counts: Record<string, number> }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const { items, ready } = useInterest();
  const path = usePathname();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOpen(false);
    setSearch(false);
  }, [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  useEffect(() => {
    if (search) input.current?.focus();
  }, [search]);

  const cats = CATEGORIES.filter((c) => counts[c.slug]);
  const shown = cats.length ? cats : CATEGORIES;

  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <span>100% eredeti termékek</span>
          <span>Személyes átvétel Budapesten</span>
          <span>Postai küldés országosan</span>
        </div>
      </div>
      <header className="header">
        <div className="wrap header-row">
          <div className="header-left">
            <button className="icon-btn menu-toggle" aria-label="Menü" onClick={() => setOpen(true)}>
              <IconMenu />
            </button>
            <button className="icon-btn" aria-label="Keresés" aria-expanded={search} onClick={() => setSearch((s) => !s)}>
              <IconSearch />
            </button>
          </div>
          <Link href="/" aria-label="Coconas főoldal">
            <Logo />
          </Link>
          <div className="header-right">
            <Link className="icon-btn" href="/erdeklodes" aria-label={`Érdeklődési lista (${items.length})`}>
              <IconHeart />
              {ready && items.length > 0 && <span className="badge-count">{items.length}</span>}
            </Link>
          </div>
        </div>
        {search && (
          <div className="search-bar">
            <form
              className="wrap"
              onSubmit={(e) => {
                e.preventDefault();
                const q = input.current?.value.trim();
                if (q) router.push(`/kereses?q=${encodeURIComponent(q)}`);
              }}
            >
              <input ref={input} type="search" name="q" placeholder="Mit keresel? Pl. Michael Kors táska" aria-label="Keresés" />
              <button className="btn" type="submit">Keresés</button>
            </form>
          </div>
        )}
        <nav className="nav" aria-label="Kategóriák">
          <ul className="wrap">
            <li><Link href="/kategoria/ujdonsagok" aria-current={path === "/kategoria/ujdonsagok" ? "page" : undefined}>Újdonságok</Link></li>
            {shown.map((c) => (
              <li key={c.slug}>
                <Link href={`/kategoria/${c.slug}`} aria-current={path === `/kategoria/${c.slug}` ? "page" : undefined}>{c.name}</Link>
              </li>
            ))}
            <li><Link className="sale" href="/kategoria/akcio">Akció</Link></li>
          </ul>
        </nav>
      </header>

      {open && (
        <>
          <div className="drawer-bg" onClick={() => setOpen(false)} />
          <aside className="drawer" aria-label="Menü">
            <div className="drawer-head">
              <Logo />
              <button className="icon-btn" aria-label="Bezárás" onClick={() => setOpen(false)}><IconClose /></button>
            </div>
            <nav>
              <Link href="/kategoria/ujdonsagok">Újdonságok</Link>
              {shown.map((c) => (
                <Link key={c.slug} href={`/kategoria/${c.slug}`}>
                  {c.name} {counts[c.slug] ? <small>{counts[c.slug]}</small> : null}
                </Link>
              ))}
              <Link href="/kategoria/akcio" style={{ color: "var(--sale)" }}>Akció</Link>
              <Link href="/kategoria/osszes">Összes termék</Link>
              <Link href="/erdeklodes">Érdeklődési lista {items.length ? <small>{items.length}</small> : null}</Link>
              <Link href="/kapcsolat">Kapcsolat</Link>
            </nav>
            <div className="drawer-foot">
              <a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>☎ {SITE.phoneDisplay}</a>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
