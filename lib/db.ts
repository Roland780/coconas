import "server-only";
import { neon } from "@neondatabase/serverless";
import { promises as fs } from "fs";
import path from "path";
import type { ListQuery, Product, ProductInput, ProductStatus } from "./types";

// ---------------------------------------------------------------------
// Tárolás: éles környezetben Neon Postgres (DATABASE_URL), helyi
// fejlesztésnél egy .data/products.json fájl.
// ---------------------------------------------------------------------

// A Vercel–Neon összekötés előtagot tehet a változó elé (pl. STORAGE_DATABASE_URL),
// ezért bármelyik *DATABASE_URL / *POSTGRES_URL nevű változót elfogadjuk.
function findDbUrl() {
  const env = process.env;
  if (env.DATABASE_URL) return env.DATABASE_URL;
  if (env.POSTGRES_URL) return env.POSTGRES_URL;
  const key = Object.keys(env).find((k) => /(^|_)DATABASE_URL$/.test(k)) || Object.keys(env).find((k) => /(^|_)POSTGRES_URL$/.test(k));
  return key ? env[key] || "" : "";
}
const DB_URL = findDbUrl();
const useSql = !!DB_URL;

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

function newId() {
  return Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 7);
}

function effPrice(p: Product) {
  return p.salePrice && p.salePrice < p.price ? p.salePrice : p.price;
}

// ============================ SQL ====================================

let sqlClient: ReturnType<typeof neon> | null = null;
let ready: Promise<void> | null = null;

function sql() {
  // tesztekhez beinjektálható kliens
  const injected = (globalThis as { __coconasSql?: ReturnType<typeof neon> }).__coconasSql;
  if (injected) return injected;
  if (!sqlClient) sqlClient = neon(DB_URL);
  return sqlClient;
}

async function ensureTable() {
  if (!ready) {
    ready = (async () => {
      await sql().query(`CREATE TABLE IF NOT EXISTS products (
        id text PRIMARY KEY,
        slug text UNIQUE NOT NULL,
        name text NOT NULL,
        brand text NOT NULL DEFAULT '',
        category text NOT NULL DEFAULT '',
        price integer NOT NULL DEFAULT 0,
        sale_price integer,
        images jsonb NOT NULL DEFAULT '[]',
        sizes jsonb NOT NULL DEFAULT '[]',
        color text NOT NULL DEFAULT '',
        condition text NOT NULL DEFAULT '',
        description text NOT NULL DEFAULT '',
        specs jsonb NOT NULL DEFAULT '[]',
        status text NOT NULL DEFAULT 'active',
        featured boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )`);
      await sql().query(`CREATE INDEX IF NOT EXISTS products_cat_idx ON products (category, status, created_at DESC)`);
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToProduct(r: any): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    brand: r.brand,
    category: r.category,
    price: Number(r.price),
    salePrice: r.sale_price == null ? null : Number(r.sale_price),
    images: r.images ?? [],
    sizes: r.sizes ?? [],
    color: r.color,
    condition: r.condition,
    description: r.description,
    specs: r.specs ?? [],
    status: r.status,
    featured: r.featured,
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

async function sqlList(q: ListQuery): Promise<{ items: Product[]; total: number }> {
  await ensureTable();
  const where: string[] = [];
  const params: unknown[] = [];
  const p = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };
  if (q.status) where.push(`status = ${p(q.status)}`);
  else if (!q.admin) where.push(q.includeSold ? `status <> 'hidden'` : `status = 'active'`);
  if (q.category) where.push(`category = ${p(q.category)}`);
  if (q.brand) where.push(`brand = ${p(q.brand)}`);
  if (q.sale) where.push(`sale_price IS NOT NULL AND sale_price < price`);
  if (q.featured) where.push(`featured = true`);
  if (q.excludeId) where.push(`id <> ${p(q.excludeId)}`);
  if (q.q) {
    const t = `%${q.q.toLowerCase()}%`;
    const ph = p(t);
    where.push(`(lower(name) LIKE ${ph} OR lower(brand) LIKE ${ph} OR lower(description) LIKE ${ph} OR lower(color) LIKE ${ph})`);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const eff = `COALESCE(LEAST(sale_price, price), price)`;
  const soldLast = q.includeSold ? `(status = 'sold') ASC, ` : "";
  const order =
    q.sort === "price-asc"
      ? `${soldLast}${eff} ASC`
      : q.sort === "price-desc"
        ? `${soldLast}${eff} DESC`
        : `${soldLast}created_at DESC`;
  const limit = Math.min(q.limit ?? 48, 500);
  const offset = q.offset ?? 0;
  const rows = await sql().query(
    `SELECT *, count(*) OVER() AS total FROM products ${w} ORDER BY ${order} LIMIT ${limit} OFFSET ${offset}`,
    params,
  );
  const arr = rows as unknown as Record<string, unknown>[];
  return { items: arr.map(rowToProduct), total: arr.length ? Number(arr[0].total) : 0 };
}

// ============================ JSON fájl ==============================

const FILE = path.join(process.cwd(), ".data", "products.json");

async function readAll(): Promise<Product[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return [];
  }
}
async function writeAll(list: Product[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(list, null, 1));
}

function fileFilter(all: Product[], q: ListQuery) {
  let l = all.filter((x) => {
    if (q.status) {
      if (x.status !== q.status) return false;
    } else if (!q.admin) {
      if (q.includeSold ? x.status === "hidden" : x.status !== "active") return false;
    }
    if (q.category && x.category !== q.category) return false;
    if (q.brand && x.brand !== q.brand) return false;
    if (q.sale && !(x.salePrice && x.salePrice < x.price)) return false;
    if (q.featured && !x.featured) return false;
    if (q.excludeId && x.id === q.excludeId) return false;
    if (q.q) {
      const t = q.q.toLowerCase();
      if (![x.name, x.brand, x.description, x.color].some((s) => s.toLowerCase().includes(t))) return false;
    }
    return true;
  });
  const soldKey = (x: Product) => (q.includeSold && x.status === "sold" ? 1 : 0);
  l = l.sort((a, b) => {
    const s = soldKey(a) - soldKey(b);
    if (s) return s;
    if (q.sort === "price-asc") return effPrice(a) - effPrice(b);
    if (q.sort === "price-desc") return effPrice(b) - effPrice(a);
    return b.createdAt.localeCompare(a.createdAt);
  });
  const offset = q.offset ?? 0;
  return { items: l.slice(offset, offset + (q.limit ?? 48)), total: l.length };
}

// ============================ Közös API ==============================

export async function listProducts(q: ListQuery = {}) {
  if (useSql) return sqlList(q);
  return fileFilter(await readAll(), q);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (useSql) {
    await ensureTable();
    const r = (await sql().query(`SELECT * FROM products WHERE slug = $1`, [slug])) as unknown[];
    return r.length ? rowToProduct(r[0]) : null;
  }
  return (await readAll()).find((p) => p.slug === slug) ?? null;
}

export async function getProductById(id: string): Promise<Product | null> {
  if (useSql) {
    await ensureTable();
    const r = (await sql().query(`SELECT * FROM products WHERE id = $1`, [id])) as unknown[];
    return r.length ? rowToProduct(r[0]) : null;
  }
  return (await readAll()).find((p) => p.id === id) ?? null;
}

export async function categoryCounts(): Promise<Record<string, number>> {
  if (useSql) {
    await ensureTable();
    const r = (await sql().query(
      `SELECT category, count(*)::int AS n FROM products WHERE status = 'active' GROUP BY category`,
    )) as { category: string; n: number }[];
    return Object.fromEntries(r.map((x) => [x.category, x.n]));
  }
  const out: Record<string, number> = {};
  for (const p of await readAll()) if (p.status === "active") out[p.category] = (out[p.category] ?? 0) + 1;
  return out;
}

export async function categoryCovers(): Promise<Record<string, string>> {
  // kategóriánként a legfrissebb aktív termék első képe
  if (useSql) {
    await ensureTable();
    const r = (await sql().query(
      `SELECT DISTINCT ON (category) category, images->>0 AS img FROM products
       WHERE status = 'active' AND jsonb_array_length(images) > 0
       ORDER BY category, created_at DESC`,
    )) as { category: string; img: string }[];
    return Object.fromEntries(r.map((x) => [x.category, x.img]));
  }
  const out: Record<string, string> = {};
  const all = (await readAll()).filter((p) => p.status === "active" && p.images.length);
  all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  for (const p of all) if (!out[p.category]) out[p.category] = p.images[0];
  return out;
}

export async function brandsInCategory(category?: string): Promise<string[]> {
  if (useSql) {
    await ensureTable();
    const r = (await sql().query(
      `SELECT DISTINCT brand FROM products WHERE status <> 'hidden' AND brand <> '' ${category ? "AND category = $1" : ""} ORDER BY brand`,
      category ? [category] : [],
    )) as { brand: string }[];
    return r.map((x) => x.brand);
  }
  const set = new Set(
    (await readAll()).filter((p) => p.status !== "hidden" && p.brand && (!category || p.category === category)).map((p) => p.brand),
  );
  return [...set].sort();
}

export async function allBrands(): Promise<string[]> {
  return brandsInCategory();
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const id = newId();
  const now = new Date().toISOString();
  const slug = `${slugify(`${input.brand} ${input.name}`) || "termek"}-${id.slice(-4)}`;
  const p: Product = { ...input, id, slug, createdAt: now, updatedAt: now };
  if (useSql) {
    await ensureTable();
    await sql().query(
      `INSERT INTO products (id, slug, name, brand, category, price, sale_price, images, sizes, color, condition, description, specs, status, featured, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$16)`,
      [
        p.id, p.slug, p.name, p.brand, p.category, p.price, p.salePrice,
        JSON.stringify(p.images), JSON.stringify(p.sizes), p.color, p.condition, p.description,
        JSON.stringify(p.specs), p.status, p.featured, now,
      ],
    );
    return p;
  }
  const all = await readAll();
  all.push(p);
  await writeAll(all);
  return p;
}

export async function updateProduct(id: string, input: Partial<ProductInput>): Promise<Product | null> {
  const cur = await getProductById(id);
  if (!cur) return null;
  const p: Product = { ...cur, ...input, updatedAt: new Date().toISOString() };
  if (useSql) {
    await sql().query(
      `UPDATE products SET name=$2, brand=$3, category=$4, price=$5, sale_price=$6, images=$7, sizes=$8, color=$9,
       condition=$10, description=$11, specs=$12, status=$13, featured=$14, updated_at=now() WHERE id=$1`,
      [
        id, p.name, p.brand, p.category, p.price, p.salePrice, JSON.stringify(p.images), JSON.stringify(p.sizes),
        p.color, p.condition, p.description, JSON.stringify(p.specs), p.status, p.featured,
      ],
    );
    return p;
  }
  const all = await readAll();
  const i = all.findIndex((x) => x.id === id);
  all[i] = p;
  await writeAll(all);
  return p;
}

export async function setStatus(id: string, status: ProductStatus) {
  return updateProduct(id, { status });
}

export async function deleteProduct(id: string): Promise<Product | null> {
  const cur = await getProductById(id);
  if (!cur) return null;
  if (useSql) {
    await sql().query(`DELETE FROM products WHERE id = $1`, [id]);
  } else {
    await writeAll((await readAll()).filter((x) => x.id !== id));
  }
  return cur;
}

export async function adminStats() {
  const [a, s, h] = await Promise.all([
    listProducts({ status: "active", limit: 1 }),
    listProducts({ status: "sold", limit: 1 }),
    listProducts({ status: "hidden", limit: 1 }),
  ]);
  return { active: a.total, sold: s.total, hidden: h.total };
}

export const storageMode = useSql ? "postgres" : "file";
