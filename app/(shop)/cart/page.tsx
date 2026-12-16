"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { rupee } from "@/data/shop";
import { useCart } from "@/lib/cart";
import CartLineRow from "@/components/shop/CartLineRow";

export default function CartPage() {
  const { lines, subtotal, count, hydrated } = useCart();
  return (
    <div className="bg-ivory px-6 pb-24 pt-36 md:px-12 md:pt-44">
      <div className="mx-auto max-w-6xl">
        <h1 className="font-display text-5xl md:text-7xl">Your cart</h1>
        {!hydrated ? null : lines.length === 0 ? (
          <div className="mt-16 flex flex-col items-center gap-5 border border-char/10 py-24 text-center">
            <ShoppingBag size={44} strokeWidth={1.2} className="text-forest" />
            <p className="font-display text-3xl">Your cart is empty</p>
            <Link href="/collections" className="bg-char px-8 py-3 text-sm text-ivory">Shop the collection</Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_22rem]">
            <ul className="divide-y divide-char/10 border-y border-char/10">
              {lines.map((l) => <CartLineRow key={l.id} l={l} />)}
            </ul>
            <aside className="h-fit border border-char/15 bg-sand/30 p-6 lg:sticky lg:top-28">
              <h2 className="font-display text-2xl">Order summary</h2>
              <dl className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-char/70">Items ({count})</dt><dd>{rupee(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-char/70">Delivery &amp; installation</dt><dd className="text-char/60">Confirmed at checkout</dd></div>
                <div className="flex items-baseline justify-between border-t border-char/15 pt-4"><dt>Subtotal</dt><dd className="font-display text-3xl">{rupee(subtotal)}</dd></div>
              </dl>
              <Link href="/checkout" className="mt-6 block bg-char py-4 text-center text-sm text-ivory transition hover:bg-forest">Proceed to checkout</Link>
              <Link href="/collections" className="mt-3 block text-center text-sm underline underline-offset-4">Continue shopping</Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
