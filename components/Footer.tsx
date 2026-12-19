import Link from "next/link";
import Logo from "./Logo";
import { IconFacebook, IconInstagram, IconTiktok } from "./icons";
import { CATEGORIES, SITE } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="about">
          <Logo light />
          <p>Eredeti Michael Kors, Karl Lagerfeld és DKNY darabok modern, elegáns nőknek. Minden terméket személyesen ellenőrzünk.</p>
          <div className="socials">
            {SITE.facebook && <a href={SITE.facebook} aria-label="Facebook" target="_blank" rel="noopener"><IconFacebook /></a>}
            {SITE.instagram && <a href={SITE.instagram} aria-label="Instagram" target="_blank" rel="noopener"><IconInstagram /></a>}
            {SITE.tiktok && <a href={SITE.tiktok} aria-label="TikTok" target="_blank" rel="noopener"><IconTiktok /></a>}
          </div>
        </div>
        <div>
          <h4>Kategóriák</h4>
          <ul>
            {CATEGORIES.slice(0, 7).map((c) => (
              <li key={c.slug}><Link href={`/kategoria/${c.slug}`}>{c.name}</Link></li>
            ))}
            <li><Link href="/kategoria/akcio">Akció</Link></li>
          </ul>
        </div>
        <div>
          <h4>Információ</h4>
          <ul>
            <li><Link href="/vasarlas">Hogyan vásárolj?</Link></li>
            <li><Link href="/kapcsolat">Kapcsolat</Link></li>
            <li><Link href="/aszf">ÁSZF</Link></li>
            <li><Link href="/adatkezeles">Adatkezelési tájékoztató</Link></li>
            <li><Link href="/impresszum">Impresszum</Link></li>
          </ul>
        </div>
        <div>
          <h4>Elérhetőség</h4>
          <ul>
            <li><a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phoneDisplay}</a></li>
            <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><a href={SITE.mapsUrl} target="_blank" rel="noopener">{SITE.address}</a></li>
            <li>Átvétel előzetes egyeztetéssel</li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {year} Coconas Atelier · Minden jog fenntartva.</span>
        <span>A feltüntetett márkanevek jogtulajdonosaik védjegyei.</span>
      </div>
    </footer>
  );
}
