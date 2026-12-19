import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/guard";
import { saveImage } from "@/lib/images";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Nincs bejelentkezve" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Nincs fájl" }, { status: 400 });
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return NextResponse.json({ error: "Csak JPG, PNG vagy WEBP kép tölthető fel." }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "A kép túl nagy (max. 4 MB)." }, { status: 400 });
  try {
    return NextResponse.json({ url: await saveImage(file) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "A kép mentése nem sikerült." }, { status: 500 });
  }
}
