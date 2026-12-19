"use client";
import Link from "next/link";
import { useState } from "react";
import { useInterest } from "./Interest";
import { SITE, ft } from "@/lib/site";

export default function InquiryClient() {
  const { items, remove, clear, ready } = useInterest();
  const [mode, setMode] = useState<"szemelyes" | "posta">("szemelyes");
  const [state, setState] = useState<{ kind: "" | "ok" | "err"; msg: string }>({ kind: "", msg: "" });
  const [busy, setBusy] = useState(false);
  const total = items.reduce((s, x) => s + x.price, 0);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("nev") || "").trim();
    const phone = String(f.get("telefon") || "").trim();
    const email = String(f.get("email") || "").trim();
    const address = String(f.get("cim") || "").trim();
    if (f.get("_honey")) return;
    if (!name) return setState({ kind: "err", msg: "Kérlek, add meg a neved." });
    if (phone.replace(/\D/g, "").length < 8) return setState({ kind: "err", msg: "Kérlek, adj meg egy telefonszámot, amin visszahívhatunk." });
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return setState({ kind: "err", msg: "Az e-mail cím formátuma nem megfelelő." });
    if (mode === "posta" && !address) return setState({ kind: "err", msg: "Postai küldéshez add meg a szállítási címet." });
    if (!f.get("gdpr")) return setState({ kind: "err", msg: "Kérlek, fogadd el az adatkezelési tájékoztatót." });
    if (!items.length) return setState({ kind: "err", msg: "A listád üres – előbb jelölj meg legalább egy terméket." });

    const lines = items.map((x, i) => `${i + 1}. ${x.brand} ${x.name}${x.size ? ` (méret: ${x.size})` : ""} – ${ft(x.price)}\n   ${location.origin}/termek/${x.slug}`);
    const data: Record<string, string> = {
      _subject: `Új érdeklődés: ${name} – ${items.length} termék (${ft(total)})`,
      _template: "box",
      _captcha: "false",
      "Név": name,
      "Telefon": phone,
      "E-mail": email || "-",
      "Átvétel": mode === "posta" ? "Postai küldés" : "Személyes átvétel",
      "Szállítási cím": mode === "posta" ? address : "-",
      "Termékek": lines.join("\n"),
      "Összesen": ft(total),
      "Üzenet": String(f.get("uzenet") || "").trim() || "-",
    };
    if (email) data._replyto = email;
    setBusy(true);
    setState({ kind: "", msg: "" });
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(SITE.inquiryEmail)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === "false" || j.success === false) throw new Error(j.message || "hiba");
      clear();
      setState({ kind: "ok", msg: "Köszönjük! Megkaptuk az érdeklődésed, hamarosan visszahívunk." });
      (e.target as HTMLFormElement).reset();
    } catch {
      setState({ kind: "err", msg: `Nem sikerült elküldeni. Próbáld újra pár perc múlva, vagy hívj minket: ${SITE.phoneDisplay}` });
    } finally {
      setBusy(false);
    }
  }

  if (state.kind === "ok") {
    return (
      <div className="wrap empty">
        <h2>Köszönjük!</h2>
        <p>{state.msg}</p>
        <Link className="btn" href="/">Vissza a főoldalra</Link>
      </div>
    );
  }

  return (
    <div className="wrap inq">
      <div>
        <h2 className="h-serif" style={{ fontSize: 28, margin: "0 0 16px" }}>Kiválasztott termékek</h2>
        {!ready ? null : items.length === 0 ? (
          <div className="empty" style={{ padding: "40px 0" }}>
            <p>Még nem jelöltél meg terméket. Nyomj az „Érdekel” gombra vagy a szív ikonra a termékeknél.</p>
            <Link className="btn ghost" href="/kategoria/ujdonsagok">Újdonságok böngészése</Link>
          </div>
        ) : (
          <>
            <div className="inq-list">
              {items.map((x) => (
                <div className="inq-item" key={x.id}>
                  <Link href={`/termek/${x.slug}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={x.image} alt="" />
                  </Link>
                  <div>
                    <span className="card-brand">{x.brand}</span>
                    <p className="nm"><Link href={`/termek/${x.slug}`}>{x.name}</Link>{x.size ? ` · ${x.size}` : ""}</p>
                    <div className="price"><span>{ft(x.price)}</span></div>
                  </div>
                  <button className="rm" onClick={() => remove(x.id)}>Törlés</button>
                </div>
              ))}
            </div>
            <div className="inq-total"><span>Összesen ({items.length} db)</span><span>{ft(total)}</span></div>
          </>
        )}
      </div>

      <form className="inq-form" onSubmit={submit} onChange={() => state.kind === "err" && setState({ kind: "", msg: "" })} noValidate>
        <h2>Érdeklődés küldése</h2>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
          Az elküldés nem jár fizetési kötelezettséggel. Visszahívunk, és egyeztetjük a részleteket.
        </p>
        <label className="field"><span>Név *</span><input name="nev" autoComplete="name" required /></label>
        <div className="two">
          <label className="field"><span>Telefonszám *</span><input name="telefon" type="tel" autoComplete="tel" placeholder="+36 30 123 4567" required /></label>
          <label className="field"><span>E-mail</span><input name="email" type="email" autoComplete="email" /></label>
        </div>
        <div className="field">
          <span>Átvétel módja</span>
          <div className="seg">
            <label><input type="radio" name="atvetel" checked={mode === "szemelyes"} onChange={() => setMode("szemelyes")} /> Személyesen (Budapest)</label>
            <label><input type="radio" name="atvetel" checked={mode === "posta"} onChange={() => setMode("posta")} /> Postai küldés</label>
          </div>
        </div>
        {mode === "posta" && (
          <label className="field"><span>Szállítási cím *</span><input name="cim" autoComplete="street-address" placeholder="Irányítószám, település, utca, házszám" /></label>
        )}
        <label className="field"><span>Üzenet</span><textarea name="uzenet" placeholder="Kérdés a termékről, mikor érhetünk el…" /></label>
        <input type="text" name="_honey" tabIndex={-1} autoComplete="off" style={{ position: "absolute", left: -9999 }} aria-hidden="true" />
        <label className="check">
          <input type="checkbox" name="gdpr" />
          <span>Elolvastam és elfogadom az <Link href="/adatkezeles" target="_blank">adatkezelési tájékoztatót</Link>.</span>
        </label>
        {state.kind === "err" && <div className="note err" role="alert">{state.msg}</div>}
        <button className="btn block" disabled={busy || !items.length} type="submit">{busy ? "Küldés…" : "Érdeklődés elküldése"}</button>
      </form>
    </div>
  );
}
