import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cleanInput, isAdmin } from "@/lib/guard";
import { deleteProduct, getProductById, updateProduct } from "@/lib/db";
import { deleteImages } from "@/lib/images";

type Ctx = { params: Promise<{ id: string }> };
const unauth = () => NextResponse.json({ error: "Nincs bejelentkezve" }, { status: 401 });

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauth();
  const { id } = await params;
  const cur = await getProductById(id);
  if (!cur) return NextResponse.json({ error: "Nincs ilyen termék" }, { status: 404 });
  const { data, error } = cleanInput(await req.json().catch(() => null));
  if (!data) return NextResponse.json({ error }, { status: 400 });
  const p = await updateProduct(id, data);
  const removed = cur.images.filter((u) => !data.images.includes(u));
  await deleteImages(removed);
  revalidatePath("/", "layout");
  return NextResponse.json({ product: p });
}

// Gyors módosítás a listából: státusz, kiemelés
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauth();
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = {};
  if (["active", "sold", "hidden"].includes(b?.status)) patch.status = b.status;
  if (typeof b?.featured === "boolean") patch.featured = b.featured;
  const p = await updateProduct(id, patch);
  if (!p) return NextResponse.json({ error: "Nincs ilyen termék" }, { status: 404 });
  revalidatePath("/", "layout");
  return NextResponse.json({ product: p });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauth();
  const { id } = await params;
  const p = await deleteProduct(id);
  if (!p) return NextResponse.json({ error: "Nincs ilyen termék" }, { status: 404 });
  await deleteImages(p.images);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
