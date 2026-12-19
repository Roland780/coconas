import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, isValidToken } from "./lib/auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/belepes" || pathname === "/api/admin/login") return NextResponse.next();
  const ok = await isValidToken(req.cookies.get(COOKIE)?.value);
  if (ok) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Nincs bejelentkezve" }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/admin/belepes";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
