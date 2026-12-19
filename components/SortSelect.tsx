"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  return (
    <select
      aria-label="Rendezés"
      value={value}
      onChange={(e) => {
        const q = new URLSearchParams(sp.toString());
        if (e.target.value) q.set("rendezes", e.target.value);
        else q.delete("rendezes");
        q.delete("oldal");
        router.push(q.toString() ? `${path}?${q}` : path);
      }}
    >
      <option value="">Legújabb elöl</option>
      <option value="ar-nov">Ár szerint növekvő</option>
      <option value="ar-csokk">Ár szerint csökkenő</option>
    </select>
  );
}
