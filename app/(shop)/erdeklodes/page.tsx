import type { Metadata } from "next";
import InquiryClient from "@/components/InquiryClient";

export const metadata: Metadata = { title: "Érdeklődési lista" };

export default function Page() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <span className="eyebrow">Nincs online fizetés</span>
          <h1>Érdeklődési lista</h1>
          <p>Küldd el, ami tetszik – rövidesen visszahívunk.</p>
        </div>
      </section>
      <InquiryClient />
    </>
  );
}
