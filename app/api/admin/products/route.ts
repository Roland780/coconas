import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cleanInput, isAdmin } from "@/lib/guard";
import { createProduct } from "@/lib/db";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Nincs bejelentkezve" }, { status: 401 });
  const { data, error } = cleanInput(await req.json().catch(() => null));
  if (!data) return NextResponse.json({ error }, { status: 400 });
  const p = await createProduct(data);
  revalidatePath("/", "layout");
  return NextResponse.json({ product: p });
}
