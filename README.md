# Coconas Atelier – weboldal

Next.js 15 alapú webshop-jellegű oldal online fizetés nélkül. A vevők „Érdekel” listát gyűjtenek, és érdeklődést küldenek e-mailben. A termékeket egy jelszóval védett kezelőfelületen (`/admin`) lehet feltölteni, telefonról is.

## Mi kell hozzá a Vercelen? (egyszeri beállítás, kb. 15 perc)

1. **A projekt feltöltése.** Két lehetőség van:
   - **GitHubon át (ajánlott):** töltsd fel a mappát egy új GitHub repóba, majd a Vercelen: *Add New → Project → Import*.
   - **Parancssorból:** a mappában `npm i -g vercel`, majd `vercel` és `vercel --prod`.
   Az „Other/static” mód itt nem működik, mert ez Next.js projekt. A Vercel magától felismeri.

2. **Képtároló (Vercel Blob):** a projektben *Storage → Create → Blob*. Hozzáférésnek a **Public** beállítást válaszd, majd kösd a projekthez (*Connect*). Ez automatikusan beállítja a `BLOB_STORE_ID` (vagy régebben a `BLOB_READ_WRITE_TOKEN`) változót.

3. **Adatbázis (Neon Postgres, ingyenes csomag):** *Storage → Create → Neon (Postgres)*, majd *Connect* a projekthez. Ez beállítja a `DATABASE_URL` változót. A táblát az oldal az első indításkor magától létrehozza.

4. **Környezeti változók:** *Settings → Environment Variables*
   - `ADMIN_PASSWORD`: az ügyfél belépési jelszava a kezelőfelülethez. Legyen erős, legalább 12 karakter.
   - `SESSION_SECRET`: opcionális, bármilyen hosszú véletlen szöveg. Ha megváltoztatod, mindenki kilép.

5. **Újratelepítés:** *Deployments → … → Redeploy*. Ez azért kell, hogy az új változók érvénybe lépjenek.

6. **Domain:** *Settings → Domains* → `coconas.hu`. A domainregisztrátornál a Vercel által megadott DNS-rekordokat kell beállítani.

7. **Érdeklődési e-mail aktiválása:** az oldalon küldj egy próba-érdeklődést. A FormSubmit ekkor egy megerősítő levelet küld a `coconasatelier@gmail.com` címre, abban egyszer az *Activate* gombra kell kattintani. Ezután minden érdeklődés megérkezik. Az első levelek a Promóciók vagy a Spam mappába is kerülhetnek.

## Ahol a beállítások vannak

`lib/site.ts`:
- cégnév, telefonszám, e-mail, cím, Facebook/Instagram/TikTok link (ami üres, az nem jelenik meg)
- `inquiryEmail`: ide érkeznek az érdeklődések
- `CATEGORIES`: a kategóriák listája és sorrendje
- `CONDITIONS`: az állapotok listája

Az ÁSZF, az adatkezelési tájékoztató és az impresszum szövegei az `app/(shop)/[info]/page.tsx` fájlban vannak. A sárgán kiemelt **[kitöltendő]** részeket ki kell tölteni az üzemeltető adataival.

## Helyi futtatás

```bash
npm install
npm run dev        # http://localhost:3000 – admin jelszó helyben: coconas
```

Helyben adatbázis nélkül is működik: a termékek a `.data/products.json` fájlba, a képek a `public/uploads` mappába kerülnek.

## Felépítés

- `app/(shop)` – nyilvános oldalak: főoldal, kategória, termék, érdeklődés, keresés, információs oldalak
- `app/admin` – kezelőfelület: belépés, terméklista, új termék, szerkesztés
- `app/api/admin` – feltöltés és mentés, csak belépve érhető el
- `lib/db.ts` – adattárolás: Postgres, vagy helyben JSON-fájl
- `lib/images.ts` – képtárolás: Vercel Blob, vagy helyben fájl
- `middleware.ts` – az `/admin` védelme
