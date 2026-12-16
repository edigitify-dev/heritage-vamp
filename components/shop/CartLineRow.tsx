"use client";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { productHref, rupee } from "@/data/shop";
import { useCart, type CartLine } from "@/lib/cart";

export const lineSummary = (l: CartLine) =>
  `${l.label ? `${l.label} · ` : ""}${l.mount} · ${l.colour} · ${l.operation} · ${l.width} × ${l.height} cm`;

export default function CartLineRow({ l }: { l: CartLine }) {
  const { setQty, remove } = useCart();
  const btn =
    "grid size-8 place-items-center border border-char/25 transition hover:bg-char hover:text-ivory disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-char";
  return (
    <li className="flex gap-4 py-6 sm:gap-6">
      <Link href={productHref(l.slug)} className="shrink-0">
        <div
          className="photo size-24 sm:size-32"
          style={{ backgroundImage: `url(/images/${l.image}.webp)` }}
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={productHref(l.slug)}
              className="font-display text-2xl leading-tight hover:underline"
            >
              {l.name}
            </Link>
            <p className="mt-1 text-xs text-char/60">{lineSummary(l)}</p>
            <p className="mt-1 text-xs text-char/60">
              {rupee(l.unitPrice)} each
            </p>
          </div>
          <button
            onClick={() => remove(l.id)}
            aria-label={`Remove ${l.name}`}
            className="p-1 text-char/50 transition hover:text-char"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className={btn}
              onClick={() => setQty(l.id, l.qty - 1)}
              disabled={l.qty <= 1}
              aria-label="Decrease quantity"
            >
              <Minus size={14} />
            </button>
            <span
              className="w-6 text-center text-sm tabular-nums"
              aria-live="polite"
            >
              {l.qty}
            </span>
            <button
              className={btn}
              onClick={() => setQty(l.id, l.qty + 1)}
              disabled={l.qty >= 99}
              aria-label="Increase quantity"
            >
              <Plus size={14} />
            </button>
          </div>
          <p className="font-display text-2xl">{rupee(l.unitPrice * l.qty)}</p>
        </div>
      </div>
    </li>
  );
}
