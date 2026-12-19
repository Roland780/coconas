"use client";
import Link from "next/link";
import { Children, useCallback, useEffect, useRef, useState } from "react";
import { IconLeft, IconRight } from "./icons";

export default function Rail({
  title,
  eyebrow,
  href,
  linkLabel = "Összes megtekintése",
  children,
}: {
  title: string;
  eyebrow?: string;
  href?: string;
  linkLabel?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ start: true, end: false, page: 0, pages: 1 });
  const count = Children.count(children);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const pages = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth - 0.05));
    setPos({
      start: el.scrollLeft < 4,
      end: el.scrollLeft > max - 4,
      page: Math.min(pages - 1, Math.round(el.scrollLeft / el.clientWidth)),
      pages,
    });
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update, count]);

  const go = (dir: number) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div>
      <div className="section-head rail-head">
        <div className="t">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2>{title}</h2>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {href && <Link className="link" href={href}>{linkLabel}</Link>}
          {pos.pages > 1 && (
            <div className="rail-arrows">
              <button className="arrow" aria-label="Előző" onClick={() => go(-1)} disabled={pos.start}><IconLeft /></button>
              <button className="arrow" aria-label="Következő" onClick={() => go(1)} disabled={pos.end}><IconRight /></button>
            </div>
          )}
        </div>
      </div>
      <div className="rail" ref={ref}>{children}</div>
      {pos.pages > 1 && (
        <div className="rail-dots" aria-hidden="true">
          {Array.from({ length: Math.min(pos.pages, 12) }, (_, i) => (
            <i key={i} className={i === pos.page ? "on" : ""} />
          ))}
        </div>
      )}
    </div>
  );
}
