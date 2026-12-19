// =====================================================================
//  COCONAS – ALAPBEÁLLÍTÁSOK
//  Itt írható át a cégnév, elérhetőség, e-mail és a kategóriák listája.
// =====================================================================

export const SITE = {
  name: "Coconas",
  tagline: "Eredeti márkás termékek",
  description:
    "Coconas Atelier – eredeti Michael Kors, Karl Lagerfeld és DKNY termékek modern, elegáns nőknek. Személyes átvétel Budapesten vagy postai küldés.",
  url: "https://coconas.hu",
  // Ide érkeznek az érdeklődések (az első beküldéskor a FormSubmit egy
  // megerősítő e-mailt küld erre a címre – azt egyszer jóvá kell hagyni).
  inquiryEmail: "coconasatelier@gmail.com",
  email: "coconasatelier@gmail.com",
  phone: "+36 70 607 9222",
  phoneDisplay: "(70) 607 9222",
  address: "1043 Budapest, Csányi László utca 34.",
  mapsUrl: "https://maps.google.com/?q=Budapest+Cs%C3%A1nyi+L%C3%A1szl%C3%B3+utca+34",
  // Ide a Facebook oldal teljes címe, pl. "https://www.facebook.com/coconas" – üresen nem jelenik meg.
  facebook: "",
  instagram: "",
  tiktok: "",
  brands: ["Michael Kors", "Karl Lagerfeld", "DKNY", "Coconas"],
};

export type Category = { slug: string; name: string };

// A sorrend itt határozza meg a menü sorrendjét.
export const CATEGORIES: Category[] = [
  { slug: "ruha", name: "Ruha" },
  { slug: "felso", name: "Felső" },
  { slug: "kabat", name: "Kabát" },
  { slug: "cipo", name: "Cipő" },
  { slug: "taska", name: "Táska" },
  { slug: "penztarca", name: "Pénztárca" },
  { slug: "ov", name: "Öv" },
  { slug: "kiegeszito", name: "Kiegészítő" },
  { slug: "ora-ekszer", name: "Óra / Ékszer" },
  { slug: "ferfi", name: "Férfi" },
];

export const CONDITIONS = ["Új, címkés", "Új, címke nélkül", "Újszerű", "Hibátlan, használt"];

export function categoryName(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
}

export function ft(n: number) {
  return n.toLocaleString("hu-HU").replace(/\s/g, "\u00a0") + "\u00a0Ft";
}
