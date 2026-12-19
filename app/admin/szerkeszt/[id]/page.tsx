import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { allBrands, getProductById } from "@/lib/db";

type Props = { params: Promise<{ id: string }> };

export default async function EditProduct({ params }: Props) {
  const { id } = await params;
  const [p, brands] = await Promise.all([getProductById(id), allBrands()]);
  if (!p) notFound();
  return (
    <div className="a-wrap" style={{ paddingBottom: 0 }}>
      <div className="a-head">
        <h1>Szerkesztés</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="a-btn" href={`/termek/${p.slug}`} target="_blank">Megnézem ↗</Link>
          <Link className="a-btn" href={`/admin/uj?masol=${p.id}`}>Másolat</Link>
          <Link className="a-btn" href="/admin">← Lista</Link>
        </div>
      </div>
      <ProductForm product={p} brands={brands} />
    </div>
  );
}
