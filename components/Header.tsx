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
  const drawerRef = useRef<HTMLElement>(null);
  const [drag, setDrag] = useState<number | null>(null); // húzás közbeni eltolás px-ben
  const openRef = useRef(open);
  openRef.current = open;

  // Elhúzás: a képernyő bal széléről jobbra húzva kinyílik, a menüt balra húzva bezárul.
  useEffect(() => {
    let st: { x: number; y: number; mode: "open" | "close"; on: boolean } | null = null;
    const width = () => drawerRef.current?.offsetWidth || Math.min(window.innerWidth * 0.86, 360);
    const down = (e: TouchEvent) => {
      if (window.innerWidth >= 960 || e.touches.length !== 1) return;
      const t = e.touches[0];
      if (!openRef.current && t.clientX <= 30) st = { x: t.clientX, y: t.clientY, mode: "open", on: false };
      else if (openRef.current) st = { x: t.clientX, y: t.clientY, mode: "close", on: false };
    };
    const move = (e: TouchEvent) => {
      if (!st) return;
      const t = e.touches[0];
      const dx = t.clientX - st.x;
      const dy = t.clientY - st.y;
      if (!st.on) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
          st = null;
          return;
        }
        if (Math.abs(dx) < 8) return;
        st.on = true;
      }
      const w = width();
      setDrag(st.mode === "open" ? Math.min(0, Math.max(-w, dx - w)) : Math.min(0, Math.max(-w, dx)));
    };
    const up = (e: TouchEvent) => {
      if (!st) return;
      const was = st;
      st = null;
      if (!was.on) return;
      const dx = (e.changedTouches[0]?.clientX ?? was.x) - was.x;
      const w = width();
      setDrag(null);
      if (was.mode === "open") setOpen(dx > w * 0.3);
      else setOpen(!(dx < -w * 0.25));
    };
    document.addEventListener("touchstart", down, { passive: true });
    document.addEventListener("touchmove", move, { passive: true });
    document.addEventListener("touchend", up);
    document.addEventListener("touchcancel", up);
    return () => {
      document.removeEventListener("touchstart", down);
      document.removeEventListener("touchmove", move);
      document.removeEventListener("touchend", up);
      document.removeEventListener("touchcancel", up);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
    setSearch(false);
  }, [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const el = drawerRef.current;
    if (el) {
      if (open) el.removeAttribute("inert");
      else el.setAttribute("inert", "");
    }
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

      <button
        type="button"
        className="cat-tab"
        aria-label="Kategóriák megnyitása"
        onClick={() => setOpen(true)}
        style={{ opacity: open || drag !== null ? 0 : 1 }}
      >
        <span>Kategóriák</span>
      </button>

      <div
        className={`drawer-bg${open || drag !== null ? " show" : ""}`}
        onClick={() => setOpen(false)}
        style={drag !== null ? { transition: "none", opacity: 1 + drag / (drawerRef.current?.offsetWidth || 320) } : undefined}
      />
      <aside
        ref={drawerRef}
        className={`drawer${open ? " open" : ""}`}
        aria-label="Kategóriák és menü"
        aria-hidden={!open}
        style={drag !== null ? { transform: `translateX(${drag}px)`, transition: "none" } : undefined}
      >
        <div className="drawer-head">
          <Logo />
          <button className="icon-btn" aria-label="Bezárás" onClick={() => setOpen(false)}><IconClose /></button>
        </div>
        <nav>
          <span className="drawer-title">Kategóriák</span>
          <Link href="/kategoria/ujdonsagok">Újdonságok</Link>
          {shown.map((c) => (
            <Link key={c.slug} href={`/kategoria/${c.slug}`}>
              {c.name} {counts[c.slug] ? <small>{counts[c.slug]}</small> : null}
            </Link>
          ))}
          <Link href="/kategoria/akcio" style={{ color: "var(--sale)" }}>Akció</Link>
          <Link href="/kategoria/osszes">Összes termék</Link>
          <span className="drawer-title">Információ</span>
          <Link href="/erdeklodes">Érdeklődési lista {items.length ? <small>{items.length}</small> : null}</Link>
          <Link href="/vasarlas">Hogyan vásárolj?</Link>
          <Link href="/kapcsolat">Kapcsolat</Link>
        </nav>
        <div className="drawer-foot">
          <a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>☎ {SITE.phoneDisplay}</a>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </div>
      </aside>
    </>
  );
}
