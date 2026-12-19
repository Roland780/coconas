import "server-only";
import { put, del } from "@vercel/blob";
import { promises as fs } from "fs";
import path from "path";

// Vercel Blob: régi (token) vagy új (OIDC + BLOB_STORE_ID) azonosítással
const useBlob = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export async function saveImage(file: File): Promise<string> {
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const name = `termekek/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  if (useBlob) {
    const r = await put(name, file, { access: "public", contentType: file.type || "image/jpeg" });
    return r.url;
  }
  const dir = path.join(process.cwd(), "public", "uploads", "termekek");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(process.cwd(), "public", "uploads", name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

export async function deleteImages(urls: string[]) {
  const list = urls.filter(Boolean);
  if (!list.length) return;
  try {
    if (useBlob) {
      const blobs = list.filter((u) => u.includes(".blob.vercel-storage.com"));
      if (blobs.length) await del(blobs);
    } else {
      for (const u of list) {
        if (u.startsWith("/uploads/")) await fs.unlink(path.join(process.cwd(), "public", u)).catch(() => {});
      }
    }
  } catch (e) {
    console.error("Kép törlése sikertelen", e);
  }
}
