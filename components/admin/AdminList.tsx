"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product, ProductStatus } from "@/lib/types";
import { categoryName, ft } from "@/lib/site";

const LABEL: Record<ProductStatus, string> = { active: "Kint van", sold: "Elkelt", hidden: "Rejtett" };

export default function AdminList({ items }: { items: Product[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function patch(id: string, body: object) {
    setBusy(id);
    const r = await fetch(`/api/admin/products/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusy(null);
    if (!r.ok) alert("Nem sikerült menteni. Próbáld újra.");
    router.refresh();
  }
  async function remove(p: Product) {
    if (!confirm(`Biztosan végleg törlöd?\n\n${p.brand} ${p.name}\n\nA képei is törlődnek, ez nem vonható vissza. (Ha csak elkelt, inkább jelöld „Elkelt”-nek.)`)) return;
    setBusy(p.id);
    const r = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    setBusy(null);
    if (!r.ok) alert("Nem sikerült törölni.");
    router.refresh();
  }

  if (!items.length) {
    return (
      <div className="a-card" style={{ textAlign: "center", justifyItems: "center" }}>
        <p style={{ margin: 0 }}>Nincs találat.</p>
        <Link className="btn" href="/admin/uj">+ Első termék feltöltése</Link>
      </div>
    );
  }

  return (
    <div className="a-list">
      {items.map((p) => (
        <div key={p.id} className="a-row" style={{ opacity: busy === p.id ? 0.5 : 1 }}>
          <Link href={`/admin/szerkeszt/${p.id}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.images[0]} alt="" loading="lazy" />
          </Link>
          <div className="t">
            <b>{p.brand ? `${p.brand} – ` : ""}{p.name}</b>
            <span>
              {categoryName(p.category)} · {p.salePrice ? <><s>{ft(p.price)}</s> {ft(p.salePrice)}</> : ft(p.price)}
              {p.sizes.length ? ` · ${p.sizes.join(", ")}` : ""}
            </span>
            <span>
              <i className={`st ${p.status}`}>{LABEL[p.status]}</i>
              {p.featured && <i className="st feat">Népszerű</i>}
              {p.images.length} kép
            </span>
          </div>
          <div className="a-actions">
            <Link className="a-btn dark" href={`/admin/szerkeszt/${p.id}`}>Szerkesztés</Link>
            {p.status === "active" ? (
              <button className="a-btn" disabled={!!busy} onClick={() => patch(p.id, { status: "sold" })}>Elkelt</button>
            ) : (
              <button className="a-btn" disabled={!!busy} onClick={() => patch(p.id, { status: "active" })}>Visszatesz</button>
            )}
            {p.status !== "hidden" ? (
              <button className="a-btn" disabled={!!busy} onClick={() => patch(p.id, { status: "hidden" })}>Levesz</button>
            ) : (
              <Link className="a-btn" href={`/admin/uj?masol=${p.id}`}>Másolat</Link>
            )}
            <button className="a-btn danger" disabled={!!busy} onClick={() => remove(p)}>Törlés</button>
          </div>
        </div>
      ))}
    </div>
  );
}
