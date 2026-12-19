"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

export type InterestItem = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  size?: string;
};

type Ctx = {
  items: InterestItem[];
  ready: boolean;
  has: (id: string) => boolean;
  add: (it: InterestItem) => void;
  remove: (id: string) => void;
  toggle: (it: InterestItem) => void;
  clear: () => void;
};

const C = createContext<Ctx | null>(null);
const KEY = "coconas_erdekel_v1";

export function InterestProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<InterestItem[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items, ready]);

  const flash = useCallback((m: string) => {
    setToast(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      items,
      ready,
      has: (id) => items.some((x) => x.id === id),
      add: (it) => {
        setItems((l) => [...l.filter((x) => x.id !== it.id), it]);
        flash("Hozzáadva az érdeklődési listához");
      },
      remove: (id) => setItems((l) => l.filter((x) => x.id !== id)),
      toggle: (it) => {
        if (items.some((x) => x.id === it.id)) {
          setItems((l) => l.filter((x) => x.id !== it.id));
          flash("Eltávolítva a listából");
        } else {
          setItems((l) => [...l, it]);
          flash("Hozzáadva az érdeklődési listához");
        }
      },
      clear: () => setItems([]),
    }),
    [items, ready, flash],
  );

  return (
    <C.Provider value={value}>
      {children}
      {toast && (
        <div className="toast" role="status">
          <span>{toast}</span>
          <Link href="/erdeklodes" onClick={() => setToast(null)}>Lista ({items.length})</Link>
        </div>
      )}
    </C.Provider>
  );
}

export function useInterest() {
  const c = useContext(C);
  if (!c) throw new Error("InterestProvider hiányzik");
  return c;
}
