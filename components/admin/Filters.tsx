"use client";
import { CATEGORIES } from "@/lib/site";

export default function Filters({ q, kat, allapot }: { q?: string; kat?: string; allapot?: string }) {
  return (
    <form className="a-filters" action="/admin">
      {allapot && <input type="hidden" name="allapot" value={allapot} />}
      <input type="search" name="q" defaultValue={q} placeholder="Keresés név, márka szerint…" />
      <select name="kat" defaultValue={kat ?? ""} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        <option value="">Minden kategória</option>
        {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </select>
      <button className="sr" type="submit">Szűrés</button>
    </form>
  );
}
