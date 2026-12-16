"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

export type CartLine = {
  id: string;
  slug: string;
  name: string;
  image: string;
  mount: string;
  colour: string;
  operation: string;
  label?: string; // e.g. "Master bedroom"
  width: number;
  height: number;
  unitPrice: number;
  qty: number;
};

const KEY = "hws-cart-v1";
const EMPTY: CartLine[] = [];
let cache: CartLine[] = EMPTY;
let raw: string | null = null;
const listeners = new Set<() => void>();

function read(): CartLine[] {
  let s: string | null = null;
  try { s = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  if (s === raw) return cache;
  raw = s;
  try {
    const v = s ? JSON.parse(s) : [];
    cache = Array.isArray(v) ? v : EMPTY;
  } catch { cache = EMPTY; }
  return cache;
}

function write(lines: CartLine[]) {
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ }
  raw = null; // force re-read so every hook sees the same fresh array
  read();
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cb(); } };
  window.addEventListener("storage", onStorage); // other tabs
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

export function useCart() {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const add = useCallback((line: Omit<CartLine, "id" | "qty">, qty = 1) => {
    const id = [line.slug, line.mount, line.colour, line.operation, `${line.width}x${line.height}`, line.label ?? ""].join("|");
    const cur = read();
    const hit = cur.find((l) => l.id === id);
    write(hit ? cur.map((l) => (l.id === id ? { ...l, qty: Math.min(l.qty + qty, 99) } : l)) : [...cur, { ...line, id, qty }]);
  }, []);
  const setQty = useCallback((id: string, qty: number) => {
    write(read().map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(99, qty)) } : l)));
  }, []);
  const remove = useCallback((id: string) => write(read().filter((l) => l.id !== id)), []);
  const clear = useCallback(() => write([]), []);

  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  return { lines, subtotal, count, hydrated, add, setQty, remove, clear };
}
