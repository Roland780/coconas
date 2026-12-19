import "server-only";
import { cookies } from "next/headers";
import { COOKIE, isValidToken } from "./auth";
import { CATEGORIES } from "./site";
import type { ProductInput, ProductStatus } from "./types";

export async function isAdmin() {
  return isValidToken((await cookies()).get(COOKIE)?.value);
}

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const int = (v: unknown) => {
  const n = Math.round(Number(String(v ?? "").replace(/[^\d]/g, "")));
  return Number.isFinite(n) ? n : 0;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function cleanInput(b: any): { data?: ProductInput; error?: string } {
  const name = str(b?.name, 160);
  if (!name) return { error: "Add meg a termék nevét." };
  const category = str(b?.category, 40);
  if (!CATEGORIES.some((c) => c.slug === category)) return { error: "Válassz kategóriát." };
  const price = int(b?.price);
  if (!price) return { error: "Add meg az árat." };
  const sale = b?.salePrice === null || b?.salePrice === "" || b?.salePrice === undefined ? null : int(b.salePrice);
  const images = Array.isArray(b?.images) ? b.images.filter((x: unknown) => typeof x === "string" && x).slice(0, 8) : [];
  if (!images.length) return { error: "Tölts fel legalább egy képet." };
  const status: ProductStatus = ["active", "sold", "hidden"].includes(b?.status) ? b.status : "active";
  return {
    data: {
      name,
      brand: str(b?.brand, 80),
      category,
      price,
      salePrice: sale && sale < price ? sale : null,
      images,
      sizes: Array.isArray(b?.sizes) ? b.sizes.map((s: unknown) => str(s, 30)).filter(Boolean).slice(0, 30) : [],
      color: str(b?.color, 80),
      condition: str(b?.condition, 60),
      description: str(b?.description, 4000),
      specs: Array.isArray(b?.specs)
        ? b.specs
            .map((s: { k?: unknown; v?: unknown }) => ({ k: str(s?.k, 60), v: str(s?.v, 300) }))
            .filter((s: { k: string; v: string }) => s.k && s.v)
            .slice(0, 20)
        : [],
      status,
      featured: !!b?.featured,
    },
  };
}
