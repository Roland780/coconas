import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";
import { allBrands, getProductById } from "@/lib/db";

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function NewProduct({ searchParams }: Props) {
  const sp = await searchParams;
  const [brands, copy] = await Promise.all([allBrands(), sp.masol ? getProductById(sp.masol) : null]);
  return (
    <div className="a-wrap" style={{ paddingBottom: 0 }}>
      <div className="a-head">
        <h1>{copy ? "Új termék (másolat)" : "Új termék"}</h1>
        <Link className="a-btn" href="/admin">← Vissza a listához</Link>
      </div>
      {copy && <p className="note ok" style={{ marginTop: 0 }}>Az adatok átmásolva innen: „{copy.name}”. Tölts fel új képeket, és írd át, ami eltér.</p>}
      <ProductForm brands={brands} copyFrom={copy ?? undefined} />
    </div>
  );
}
