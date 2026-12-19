import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Listing from "@/components/Listing";
import { brandsInCategory, listProducts } from "@/lib/db";
import { CATEGORIES } from "@/lib/site";

const PER = 24;
const SPECIAL: Record<string, { title: string; text: string }> = {
  osszes: { title: "Összes termék", text: "Teljes kínálatunk egy helyen" },
  ujdonsagok: { title: "Újdonságok", text: "A legfrissebben érkezett darabok" },
  akcio: { title: "Akció", text: "Eredeti termékek kedvezményes áron" },
};

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

function info(slug: string) {
  if (SPECIAL[slug]) return SPECIAL[slug];
  const c = CATEGORIES.find((x) => x.slug === slug);
  return c ? { title: c.name, text: "Eredeti márkás termékek" } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i = info((await params).slug);
  return { title: i?.title ?? "Kategória" };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const i = info(slug);
  if (!i) notFound();
  const page = Math.max(1, Number(sp.oldal) || 1);
  const sort = sp.rendezes === "ar-nov" ? "price-asc" : sp.rendezes === "ar-csokk" ? "price-desc" : "new";
  const cat = SPECIAL[slug] ? undefined : slug;
  const [{ items, total }, brands] = await Promise.all([
    listProducts({
      category: cat,
      sale: slug === "akcio",
      brand: sp.marka || undefined,
      includeSold: slug !== "akcio" && slug !== "ujdonsagok",
      sort,
      limit: slug === "ujdonsagok" ? 48 : PER,
      offset: slug === "ujdonsagok" ? 0 : (page - 1) * PER,
    }),
    brandsInCategory(cat),
  ]);

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Morzsamenü">
            <Link href="/">Főoldal</Link><span>/</span>{i.title}
          </nav>
          <h1>{i.title}</h1>
          <p>{i.text} · {slug === "ujdonsagok" ? items.length : total} termék</p>
        </div>
      </section>
      <Listing
        basePath={`/kategoria/${slug}`}
        items={items}
        total={slug === "ujdonsagok" ? items.length : total}
        page={page}
        perPage={slug === "ujdonsagok" ? 48 : PER}
        brands={brands}
        brand={sp.marka}
        sort={sp.rendezes}
      />
    </>
  );
}
