import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import LogoutButton from "@/components/admin/LogoutButton";
import { isAdmin } from "@/lib/guard";

export const metadata: Metadata = { title: "Kezelőfelület", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ok = await isAdmin();
  if (!ok) return <>{children}</>;
  return (
    <div className="admin">
      <div className="admin-top">
        <div className="wrap">
          <Link href="/admin" aria-label="Termékek"><Logo light /></Link>
          <nav>
            <Link href="/admin">Termékek</Link>
            <Link href="/" target="_blank">Weboldal</Link>
            <LogoutButton />
          </nav>
        </div>
      </div>
      {children}
    </div>
  );
}
