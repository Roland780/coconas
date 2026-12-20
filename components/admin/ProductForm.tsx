"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CATEGORIES, CONDITIONS, SITE } from "@/lib/site";
import type { Product, ProductStatus, Spec } from "@/lib/types";
import { IconUpload } from "../icons";

const SIZE_SETS: { label: string; sizes: string[] }[] = [
  { label: "Ruha", sizes: ["XXS", "XS", "S", "M", "L", "XL", "XXL"] },
  { label: "Cipő", sizes: ["35", "36", "37", "38", "39", "40", "41", "42"] },
  { label: "US", sizes: ["5M", "6M", "7M", "8M", "9M", "10M"] },
];
const SPEC_HINTS = ["Anyag", "Méret (cm)", "Cikkszám", "Tartozék", "Szíj"];
const MAX_IMG = 8;

type Img = { key: string; url?: string; preview?: string; error?: string };

// Vízjel szövege – ha a domain változik, elég itt átírni.
const WATERMARK = "COCONAS.HU";

// Kép betöltése: előbb createImageBitmap (a kép EXIF-forgatását is figyelembe veszi),
// ha az nem megy (pl. iPhone HEIC Safariban), akkor <img> elemmel.
async function decode(file: File): Promise<{ src: CanvasImageSource; w: number; h: number }> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { src: bmp, w: bmp.width, h: bmp.height };
  } catch {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      URL.revokeObjectURL(url);
      throw new Error("Ezt a képformátumot a böngésző nem tudja megnyitni (pl. HEIC). Mentsd JPG-ként.");
    }
    return { src: img, w: img.naturalWidth, h: img.naturalHeight };
  }
}

// Átlós, ismétlődő, áttetsző vízjel a kép teljes felületén.
function drawWatermark(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const size = Math.max(18, Math.round(Math.min(w, h) * 0.05));
  ctx.save();
  ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, "Times New Roman", serif`;
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${Math.round(size * 0.25)}px`;
  } catch {}
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const tw = ctx.measureText(WATERMARK).width + size * 2.2;
  const th = size * 4.2;
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-Math.PI / 6);
  const diag = Math.hypot(w, h);
  ctx.lineWidth = Math.max(1, size / 22);
  ctx.strokeStyle = "rgba(0,0,0,0.10)";
  ctx.fillStyle = "rgba(255,255,255,0.32)";
  let row = 0;
  for (let y = -diag / 2; y < diag / 2 + th; y += th, row++) {
    const off = row % 2 ? tw / 2 : 0;
    for (let x = -diag / 2 - tw; x < diag / 2 + tw; x += tw) {
      ctx.strokeText(WATERMARK, x + off, y);
      ctx.fillText(WATERMARK, x + off, y);
    }
  }
  ctx.restore();
}

// Kép kicsinyítése (max. 1600 px, JPEG) és vízjelezése feltöltés előtt.
async function shrink(file: File, watermark: boolean): Promise<Blob> {
  const { src, w: ow, h: oh } = await decode(file);
  const max = 1600;
  const r = Math.min(1, max / Math.max(ow, oh));
  const w = Math.round(ow * r);
  const h = Math.round(oh * r);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0, w, h);
  if (watermark) {
    try {
      await document.fonts?.load(`600 40px "Cormorant Garamond"`);
    } catch {}
    drawWatermark(ctx, w, h);
  }
  return await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("A kép feldolgozása nem sikerült."))), "image/jpeg", 0.86));
}

export default function ProductForm({ product, brands, copyFrom }: { product?: Product; brands: string[]; copyFrom?: Product }) {
  const router = useRouter();
  const base = product ?? copyFrom;
  const [images, setImages] = useState<Img[]>(() => (product?.images ?? []).map((u) => ({ key: u, url: u })));
  const [name, setName] = useState(product?.name ?? copyFrom?.name ?? "");
  const [brand, setBrand] = useState(base?.brand ?? "Michael Kors");
  const [category, setCategory] = useState(base?.category ?? "");
  const [price, setPrice] = useState(base ? String(base.price) : "");
  const [salePrice, setSalePrice] = useState(base?.salePrice ? String(base.salePrice) : "");
  const [sizes, setSizes] = useState<string[]>(base?.sizes ?? []);
  const [customSize, setCustomSize] = useState("");
  const [color, setColor] = useState(product?.color ?? "");
  const [condition, setCondition] = useState(base?.condition ?? CONDITIONS[0]);
  const [description, setDescription] = useState(base?.description ?? "");
  const [specs, setSpecs] = useState<Spec[]>(base?.specs ?? []);
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [status, setStatus] = useState<ProductStatus>(product?.status ?? "active");
  const [err, setErr] = useState("");
  const [savedCount, setSavedCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [over, setOver] = useState(false);
  const [watermark, setWatermark] = useState(true);
  const fileInput = useRef<HTMLInputElement>(null);

  const uploading = images.some((i) => !i.url && !i.error);

  async function addFiles(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    const room = MAX_IMG - images.filter((i) => !i.error).length;
    if (list.length > room) setErr(`Legfeljebb ${MAX_IMG} kép tölthető fel termékenként.`);
    const take = list.slice(0, Math.max(0, room));
    const fresh: (Img & { file: File })[] = take.map((file) => ({
      key: Math.random().toString(36).slice(2),
      preview: URL.createObjectURL(file),
      file,
    }));
    setImages((l) => [...l.filter((i) => !i.error), ...fresh.map(({ file: _f, ...rest }) => rest)]);
    // 3 párhuzamos feltöltés
    let n = 0;
    const worker = async () => {
      while (n < fresh.length) {
        const it = fresh[n++];
        try {
          const blob = await shrink(it.file, watermark);
          const fd = new FormData();
          fd.append("file", new File([blob], "kep.jpg", { type: blob.type || "image/jpeg" }));
          const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(j.error || "Feltöltési hiba");
          setImages((l) => l.map((x) => (x.key === it.key ? { ...x, url: j.url } : x)));
        } catch (e) {
          setImages((l) => l.map((x) => (x.key === it.key ? { ...x, error: (e as Error).message } : x)));
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  }

  const move = (i: number, d: number) =>
    setImages((l) => {
      const a = [...l];
      const j = i + d;
      if (j < 0 || j >= a.length) return a;
      [a[i], a[j]] = [a[j], a[i]];
      return a;
    });

  const toggleSize = (s: string) => setSizes((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s]));

  async function save(next: "list" | "new") {
    setErr("");
    if (uploading) return setErr("Várd meg, amíg minden kép feltöltődik.");
    const urls = images.filter((i) => i.url).map((i) => i.url!);
    const body = {
      name, brand, category,
      price: price.replace(/\D/g, ""),
      salePrice: salePrice.replace(/\D/g, "") || null,
      images: urls, sizes, color, condition, description,
      specs: specs.filter((s) => s.k.trim() && s.v.trim()),
      featured, status,
    };
    setSaving(true);
    const r = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
      method: product ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    setSaving(false);
    if (!r.ok) {
      setErr(j.error || "Mentés sikertelen.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (next === "new") {
      // Gyors feltöltés: márka, kategória, állapot marad – a többi ürül.
      setImages([]); setName(""); setPrice(""); setSalePrice(""); setSizes([]); setColor(""); setDescription(""); setSpecs([]); setFeatured(false);
      setErr("");
      setSavedCount((n) => n + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      router.refresh();
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="a-form">
      {err && <div className="note err" role="alert">{err}</div>}
      {savedCount > 0 && !err && (
        <div className="note ok" role="status">✓ Mentve! ({savedCount} termék ebben a körben) – jöhet a következő. A márka, kategória és állapot megmaradt.</div>
      )}

      <section className="a-card">
        <h2>1. Képek <span style={{ color: "var(--muted)", letterSpacing: 0, textTransform: "none", fontWeight: 400 }}>– az első a borítókép, legfeljebb {MAX_IMG}</span></h2>
        <div
          className={`drop${over ? " over" : ""}`}
          onClick={() => fileInput.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(e.dataTransfer.files); }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") fileInput.current?.click(); }}
        >
          <IconUpload />
          <b>Képek kiválasztása</b>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>Telefonon a galériából, gépen ide is húzhatod őket. Egyszerre többet is kijelölhetsz.</span>
          <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
        </div>
        <label className="toggle" style={{ padding: "10px 12px" }}>
          <input type="checkbox" checked={watermark} onChange={(e) => setWatermark(e.target.checked)} />
          Vízjel az új képekre ({WATERMARK})
        </label>
        {images.length > 0 && (
          <div className="imgs">
            {images.map((im, i) => (
              <div key={im.key} className={`it${!im.url && !im.error ? " loading" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {(im.url || im.preview) && <img src={im.url || im.preview} alt="" style={{ opacity: im.url ? 1 : 0.4 }} />}
                {!im.url && !im.error && <span style={{ position: "absolute" }}>Feltöltés…</span>}
                {im.error && <span style={{ position: "absolute", inset: 0, padding: 8, fontSize: 11, color: "var(--sale)", background: "rgba(255,255,255,.9)" }}>{im.error}</span>}
                {i === 0 && im.url && <span className="cover">Borító</span>}
                <div className="ctl">
                  <button type="button" aria-label="Előrébb" disabled={i === 0} onClick={() => move(i, -1)}>‹</button>
                  <button type="button" aria-label="Kép törlése" onClick={() => setImages((l) => l.filter((x) => x.key !== im.key))}>✕</button>
                  <button type="button" aria-label="Hátrébb" disabled={i === images.length - 1} onClick={() => move(i, 1)}>›</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="a-card">
        <h2>2. Alapadatok</h2>
        <label className="field"><span>Termék neve *</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Pl. Jet Set crossbody táska, barna monogramos" />
        </label>
        <div className="a-grid2">
          <label className="field"><span>Márka</span>
            <input value={brand} onChange={(e) => setBrand(e.target.value)} list="brandlist" />
            <datalist id="brandlist">{[...new Set([...SITE.brands, ...brands])].map((b) => <option key={b} value={b} />)}</datalist>
          </label>
          <label className="field"><span>Kategória *</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Válassz…</option>
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
        </div>
        <div className="a-grid2">
          <label className="field"><span>Ár (Ft) *</span>
            <input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="45000" />
          </label>
          <label className="field"><span>Akciós ár (Ft)</span>
            <input inputMode="numeric" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} placeholder="ha nincs akció, hagyd üresen" />
          </label>
        </div>
        <div className="a-grid2">
          <label className="field"><span>Szín</span>
            <input value={color} onChange={(e) => setColor(e.target.value)} placeholder="Pl. Barna / arany" />
          </label>
          <label className="field"><span>Állapot</span>
            <select value={condition} onChange={(e) => setCondition(e.target.value)}>
              {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className="a-card">
        <h2>3. Méretek <span style={{ color: "var(--muted)", letterSpacing: 0, textTransform: "none", fontWeight: 400 }}>– koppints a meglévőkre; táskánál hagyd üresen</span></h2>
        {SIZE_SETS.map((set) => (
          <div key={set.label} style={{ display: "grid", gap: 6 }}>
            <small style={{ color: "var(--muted)" }}>{set.label}</small>
            <div className="size-pick">
              {set.sizes.map((s) => (
                <button key={s} type="button" aria-pressed={sizes.includes(s)} onClick={() => toggleSize(s)}>{s}</button>
              ))}
            </div>
          </div>
        ))}
        <div style={{ display: "flex", gap: 6 }}>
          <input value={customSize} onChange={(e) => setCustomSize(e.target.value)} placeholder="Egyéb méret, pl. 38,5 vagy Egy méret" onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); if (customSize.trim()) { toggleSize(customSize.trim()); setCustomSize(""); } }
          }} />
          <button type="button" className="a-btn" onClick={() => { if (customSize.trim()) { toggleSize(customSize.trim()); setCustomSize(""); } }}>Hozzáad</button>
        </div>
        {sizes.length > 0 && <small>Kiválasztva: <b>{sizes.join(", ")}</b></small>}
      </section>

      <section className="a-card">
        <h2>4. Leírás és részletek</h2>
        <label className="field"><span>Leírás</span>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Pár mondat a termékről: anyag, fazon, mire jó…" />
        </label>
        <div style={{ display: "grid", gap: 8 }}>
          <small style={{ color: "var(--muted)" }}>Részletek táblázat (nem kötelező)</small>
          {specs.map((s, i) => (
            <div className="spec-row" key={i}>
              <input value={s.k} placeholder="Pl. Anyag" onChange={(e) => setSpecs((l) => l.map((x, j) => (j === i ? { ...x, k: e.target.value } : x)))} />
              <input value={s.v} placeholder="Pl. Bőr" onChange={(e) => setSpecs((l) => l.map((x, j) => (j === i ? { ...x, v: e.target.value } : x)))} />
              <button type="button" className="a-btn" aria-label="Sor törlése" onClick={() => setSpecs((l) => l.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <div className="size-pick">
            {SPEC_HINTS.map((h) => <button key={h} type="button" onClick={() => setSpecs((l) => [...l, { k: h, v: "" }])}>+ {h}</button>)}
            <button type="button" onClick={() => setSpecs((l) => [...l, { k: "", v: "" }])}>+ Egyéb</button>
          </div>
        </div>
      </section>

      <section className="a-card">
        <h2>5. Megjelenés</h2>
        <label className="toggle"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> Kiemelés a főoldalon („Népszerű termékek”)</label>
        <label className="field"><span>Állapot az oldalon</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as ProductStatus)}>
            <option value="active">Kint van – látható és elérhető</option>
            <option value="sold">Elkelt – látható „Elkelt” jelöléssel</option>
            <option value="hidden">Rejtett – nem látszik az oldalon</option>
          </select>
        </label>
      </section>

      <div className="a-save">
        <Link className="a-btn" href="/admin">Mégse</Link>
        {!product && <button type="button" className="a-btn" disabled={saving || uploading} onClick={() => save("new")}>Mentés és újat</button>}
        <button type="button" className="btn" style={{ minHeight: 42 }} disabled={saving || uploading} onClick={() => save("list")}>
          {saving ? "Mentés…" : uploading ? "Képek feltöltése…" : "Mentés"}
        </button>
      </div>
    </div>
  );
}
