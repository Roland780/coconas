import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SITE } from "@/lib/site";

const tel = SITE.phone.replace(/\s/g, "");
const TODO = ({ children }: { children: React.ReactNode }) => <p className="todo">{children}</p>;

const PAGES: Record<string, { title: string; body: React.ReactNode }> = {
  kapcsolat: {
    title: "Kapcsolat",
    body: (
      <>
        <p>Kérdésed van egy termékkel kapcsolatban, vagy szeretnél személyesen felpróbálni valamit? Keress minket bizalommal!</p>
        <h2>Elérhetőségek</h2>
        <p>
          Telefon: <a href={`tel:${tel}`}><u>{SITE.phoneDisplay}</u></a><br />
          E-mail: <a href={`mailto:${SITE.email}`}><u>{SITE.email}</u></a><br />
          Showroom: <a href={SITE.mapsUrl} target="_blank" rel="noopener"><u>{SITE.address}</u></a> (előzetes egyeztetéssel)
        </p>
        <h2>Érdeklődés termékre</h2>
        <p>A legegyszerűbb, ha a termékeknél az „Érdekel” gombbal összegyűjtöd, ami tetszik, majd az <Link href="/erdeklodes"><u>érdeklődési listán</u></Link> elküldöd – visszahívunk.</p>
      </>
    ),
  },
  vasarlas: {
    title: "Hogyan vásárolj?",
    body: (
      <>
        <h2>1. Válogass</h2>
        <p>Böngéssz a kategóriák között, és a termékeknél nyomj az „Érdekel” gombra (vagy a kártyán a szív ikonra). Ha a terméknek több mérete van, előbb válaszd ki a méretet.</p>
        <h2>2. Küldd el az érdeklődést</h2>
        <p>Az <Link href="/erdeklodes"><u>érdeklődési listán</u></Link> add meg a neved, telefonszámod, és hogy személyesen vagy postán kérnéd. Az elküldés nem jár fizetési kötelezettséggel.</p>
        <h2>3. Visszahívunk</h2>
        <p>Rövidesen felvesszük veled a kapcsolatot, és egyeztetjük a részleteket.</p>
        <h2>Átvétel és fizetés</h2>
        <p><b>Személyes átvétel:</b> {SITE.address}, előre egyeztetett időpontban. A termékeket fel is próbálhatod. Fizetés átvételkor.</p>
        <p><b>Postai küldés:</b> az aktuális szállítási díjat és a fizetés módját telefonon egyeztetjük.</p>
        <h2>Eredetiség</h2>
        <p>Kizárólag eredeti márkás termékeket árulunk, minden darabot személyesen ellenőrzünk.</p>
      </>
    ),
  },
  aszf: {
    title: "Általános Szerződési Feltételek",
    body: (
      <>
        <TODO>Ezt a szöveget az üzemeltető adataival és a tényleges feltételekkel ki kell egészíteni (cégnév/vállalkozó neve, adószám, elállási jog részletei). Javasolt jogászi vagy könyvelői átnézés.</TODO>
        <h2>1. Az üzemeltető</h2>
        <p>Név: [üzemeltető neve]<br />Székhely: [cím]<br />Adószám: [adószám]<br />Telefon: {SITE.phoneDisplay} · E-mail: {SITE.email}</p>
        <h2>2. A weboldal működése</h2>
        <p>A weboldalon nincs online vásárlás és fizetés. Az „Érdeklődés elküldése” nem minősül megrendelésnek; a szerződés a telefonos vagy e-mailes egyeztetés után, a termék átvételével jön létre.</p>
        <h2>3. Árak</h2>
        <p>Az árak forintban értendők. Az esetleges postaköltséget egyeztetéskor közöljük.</p>
        <h2>4. Elállás, csere</h2>
        <p>[Az elállási jog és a csere feltételei – kitöltendő.]</p>
      </>
    ),
  },
  adatkezeles: {
    title: "Adatkezelési tájékoztató",
    body: (
      <>
        <TODO>Ezt a tájékoztatót az adatkezelő pontos adataival ki kell egészíteni. Javasolt szakember általi átnézés.</TODO>
        <h2>Adatkezelő</h2>
        <p>[Adatkezelő neve, címe] · {SITE.email} · {SITE.phoneDisplay}</p>
        <h2>Milyen adatokat kezelünk?</h2>
        <p>Az érdeklődési űrlapon megadott nevet, telefonszámot, e-mail címet, szállítási címet és üzenetet, kizárólag az érdeklődés megválaszolása és a vásárlás lebonyolítása céljából.</p>
        <h2>Jogalap és időtartam</h2>
        <p>Az adatkezelés jogalapja az érintett hozzájárulása, illetve a szerződés előkészítése. Az adatokat az ügyintézés lezárását követően [időtartam] után töröljük.</p>
        <h2>Adatfeldolgozók</h2>
        <p>Az űrlap e-mailes továbbítását a FormSubmit (formsubmit.co) szolgáltatás végzi. A weboldal tárhelye: Vercel Inc.</p>
        <h2>Sütik</h2>
        <p>Az oldal nem használ követő vagy hirdetési sütiket. Az érdeklődési listát a böngésződ helyi tárolójában (localStorage) őrizzük, ez nem kerül továbbításra.</p>
        <h2>Jogaid</h2>
        <p>Kérheted adataid megismerését, helyesbítését, törlését a fenti elérhetőségeken. Panasszal a NAIH-hoz (naih.hu) fordulhatsz.</p>
      </>
    ),
  },
  impresszum: {
    title: "Impresszum",
    body: (
      <>
        <TODO>Kitöltendő az üzemeltető adataival.</TODO>
        <p>Üzemeltető: [név]<br />Cím: [cím]<br />Adószám: [adószám]<br />E-mail: {SITE.email}<br />Telefon: {SITE.phoneDisplay}</p>
        <p>Tárhelyszolgáltató: Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA – vercel.com</p>
      </>
    ),
  },
};

type Props = { params: Promise<{ info: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: PAGES[(await params).info]?.title ?? "Oldal" };
}

export default async function InfoPage({ params }: Props) {
  const pg = PAGES[(await params).info];
  if (!pg) notFound();
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <nav className="crumbs"><Link href="/">Főoldal</Link><span>/</span>{pg.title}</nav>
          <h1>{pg.title}</h1>
        </div>
      </section>
      <div className="wrap"><div className="prose">{pg.body}</div></div>
    </>
  );
}
