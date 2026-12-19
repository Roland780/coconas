import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { InterestProvider } from "@/components/Interest";
import { categoryCounts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const counts = await categoryCounts().catch(() => ({}));
  return (
    <InterestProvider>
      <Header counts={counts} />
      <main>{children}</main>
      <Footer />
    </InterestProvider>
  );
}
