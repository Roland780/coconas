"use client";
import { useState } from "react";
import Logo from "@/components/Logo";

export default function Login() {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="login">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          const password = new FormData(e.currentTarget).get("password");
          const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
          if (r.ok) location.href = "/admin";
          else {
            setErr((await r.json().catch(() => ({}))).error || "Hiba történt.");
            setBusy(false);
          }
        }}
      >
        <div style={{ display: "grid", placeItems: "center" }}><Logo /></div>
        <p style={{ textAlign: "center", margin: 0, color: "var(--muted)", fontSize: 14 }}>Termékkezelő felület</p>
        <label className="field"><span>Jelszó</span><input name="password" type="password" autoComplete="current-password" autoFocus required /></label>
        {err && <div className="note err">{err}</div>}
        <button className="btn block" disabled={busy}>{busy ? "Belépés…" : "Belépés"}</button>
      </form>
    </div>
  );
}
