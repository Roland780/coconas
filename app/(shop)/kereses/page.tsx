import type { Metadata } from "next";
import Listing from "@/components/Listing";
import { listProducts } from "@/lib/db";

export const metadata: Metadata = { title: "Keresés" };
type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function Search({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, Number(sp.oldal) || 1);
  const sort = sp.rendezes === "ar-nov" ? "price-asc" : sp.rendezes === "ar-csokk" ? "price-desc" : "new";
  const { items, total } = q ? await listProducts({ q, includeSold: true, sort, limit: 24, offset: (page - 1) * 24 }) : { items: [], total: 0 };
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <span className="eyebrow">Keresés</span>
          <h1>{q ? `„${q}”` : "Mit keresel?"}</h1>
          <p>{q ? `${total} találat` : "Használd a fejlécben a nagyító ikont."}</p>
        </div>
      </section>
      <Listing basePath="/kereses" items={items} total={total} page={page} perPage={24} brands={[]} sort={sp.rendezes} extra={{ q }} />
    </>
  );
}
