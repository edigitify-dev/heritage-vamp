import Link from "next/link";
import { COLOURS, fromPrice, productHref, rupee, type ShopProduct } from "@/data/shop";

export default function ProductCard({ p }: { p: ShopProduct }) {
  const motorOnly = p.operations.length === 1 && p.operations[0] === "Motorised";
  return (
    <Link
      href={productHref(p.slug)}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <div className="photo zoom h-full" style={{ backgroundImage: `url(/images/${p.image}.webp)` }} />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="bg-ivory/95 px-2.5 py-1 text-[0.7rem] tracking-wide text-char">{p.light}</span>
          {motorOnly && <span className="bg-forest px-2.5 py-1 text-[0.7rem] tracking-wide text-ivory">Motorised</span>}
        </div>
        <span className="absolute inset-x-0 bottom-0 translate-y-full bg-char/90 py-3 text-center text-sm text-ivory transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0 max-md:hidden">
          Choose size &amp; colour
        </span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <h2 className="font-display text-3xl leading-tight">{p.name}</h2>
        <div className="mt-2 flex shrink-0 gap-1" aria-hidden>
          {COLOURS.map((c) => <span key={c.name} className="size-3 rounded-full border border-char/20" style={{ background: c.hex }} />)}
        </div>
      </div>
      <p className="mt-1 text-sm text-char/70">{p.text}</p>
      <p className="mt-3 text-sm">
        <span className="font-medium">From {rupee(fromPrice(p))}</span>
        <span className="text-char/55"> · {rupee(p.rate)} / sq ft</span>
      </p>
    </Link>
  );
}
