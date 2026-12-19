import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap empty" style={{ padding: "100px 20px" }}>
      <h2>Ez az oldal nem található</h2>
      <p>Lehet, hogy a termék már elkelt vagy lekerült az oldalról.</p>
      <Link className="btn" href="/">Vissza a főoldalra</Link>
    </div>
  );
}
