// Egyszerű, jelszavas admin belépés. A süti értéke a jelszóból képzett HMAC,
// így a jelszó megváltoztatásával minden régi belépés érvényét veszti.
export const COOKIE = "coconas_admin";

async function hmac(key: string, msg: string) {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(msg));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function adminPassword() {
  return process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === "production" ? "" : "coconas");
}

export async function sessionToken() {
  const pw = adminPassword();
  if (!pw) return "";
  return hmac(pw + (process.env.SESSION_SECRET || ""), "coconas-admin-v1");
}

export async function isValidToken(t: string | undefined) {
  if (!t) return false;
  const expected = await sessionToken();
  if (!expected || t.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < t.length; i++) diff |= t.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
