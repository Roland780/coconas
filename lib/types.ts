export type ProductStatus = "active" | "sold" | "hidden";

export type Spec = { k: string; v: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string; // CATEGORIES slug
  price: number; // Ft
  salePrice: number | null; // akciós ár, ha van
  images: string[]; // első = borítókép
  sizes: string[];
  color: string;
  condition: string;
  description: string;
  specs: Spec[];
  status: ProductStatus;
  featured: boolean; // "Népszerű termékek" közé
  createdAt: string;
  updatedAt: string;
};

export type ProductInput = Omit<Product, "id" | "slug" | "createdAt" | "updatedAt">;

export type ListQuery = {
  category?: string;
  sale?: boolean;
  featured?: boolean;
  q?: string;
  brand?: string;
  includeSold?: boolean; // nyilvános listában az elfogyottak a végén
  admin?: boolean; // minden státusz
  status?: ProductStatus;
  sort?: "new" | "price-asc" | "price-desc";
  limit?: number;
  offset?: number;
  excludeId?: string;
};
