import { NextResponse } from "next/server";
import { COOKIE, adminPassword, sessionToken } from "@/lib/auth";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({ password: "" }));
  const pw = adminPassword();
  if (!pw) return NextResponse.json({ error: "Az ADMIN_PASSWORD nincs beállítva a Vercelen." }, { status: 500 });
  if (typeof password !== "string" || password !== pw) {
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json({ error: "Hibás jelszó." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
  return res;
}
