"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { Check, ChevronDown, Layers, MessageCircle, Ruler, ShieldCheck, Wrench } from "lucide-react";
import {
  COLOURS, MIN_AREA_SQFT, MOTOR_ADDON, MOUNTS, SIZE, areaSqft, chargeableArea, fromPrice, priceFor, rupee, type ShopProduct,
} from "@/data/shop";
import { BUSINESS } from "@/data/business";
import { useCart } from "@/lib/cart";
import ProductCard from "./ProductCard";
import Gallery from "./Gallery";

type Unit = "cm" | "in";
const toCm = (v: number, u: Unit) => (u === "in" ? v * 2.54 : v);
const fromCm = (v: number, u: Unit) => (u === "in" ? v / 2.54 : v);
const r1 = (n: number) => Math.round(n * 10) / 10;

const label = "mb-3 block text-xs uppercase tracking-[0.2em] text-forest";
const chip = "block cursor-pointer border border-sand px-4 py-2.5 text-sm transition hover:border-forest peer-checked:border-forest peer-checked:bg-forest peer-checked:text-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest";
const field = "w-full border bg-transparent px-4 py-3 text-sm";

const TRUST = [
  { Icon: Ruler, t: "Made to measure" },
  { Icon: Layers, t: "Thoughtful materials" },
  { Icon: ShieldCheck, t: "Quality craftsmanship" },
  { Icon: Wrench, t: "Professional installation" },
];

function Section({ id, title, open, onToggle, children }: {
  id: string; title: string; open: boolean; onToggle: (id: string) => void; children: React.ReactNode;
}) {
  return (
    <div id={id} className="border-b border-char/10">
      <h3>
        <button
          type="button"
          onClick={() => onToggle(id)}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          className="flex w-full items-center justify-between py-5 text-left font-display text-2xl"
        >
          {title}
          <ChevronDown size={20} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </h3>
      <div id={`${id}-panel`} hidden={!open} className="pb-6 text-sm leading-relaxed text-char/80">{children}</div>
    </div>
  );
}

export default function ProductDetail({ product, related }: { product: ShopProduct; related: ShopProduct[] }) {
  const { add } = useCart();
  const [mount, setMount] = useState<string>(MOUNTS[0]);
  const [colour, setColour] = useState<string>(COLOURS[0].name);
  const [operation, setOperation] = useState<string>(product.operations[0]);
  const [unit, setUnit] = useState<Unit>("cm");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [room, setRoom] = useState("");
  const [qty, setQty] = useState(1);
  const [touched, setTouched] = useState({ w: false, h: false });
  const [added, setAdded] = useState(false);
  const [openSec, setOpenSec] = useState("details");
  // exact cm value behind a converted field, so cm → in → order doesn't lose precision
  const exact = useRef<{ w?: { shown: string; cm: number }; h?: { shown: string; cm: number } }>({});

  const min = r1(fromCm(SIZE.min, unit)), max = r1(fromCm(SIZE.max, unit));
  const check = (v: string) => {
    const n = Number(v);
    if (!v.trim()) return "Enter a measurement.";
    if (!Number.isFinite(n) || n <= 0) return "Enter a number.";
    const cm = toCm(n, unit);
    if (cm < SIZE.min - 0.05 || cm > SIZE.max + 0.05) return `Between ${min} and ${max} ${unit}.`;
    return "";
  };
  const wErr = check(width), hErr = check(height);
  const sized = !wErr && !hErr;
  const wCm = exact.current.w?.shown === width ? exact.current.w.cm : r1(toCm(Number(width), unit));
  const hCm = exact.current.h?.shown === height ? exact.current.h.cm : r1(toCm(Number(height), unit));
  const unitPrice = sized ? priceFor(product, wCm, hCm, operation) : 0;
  const rawArea = sized ? areaSqft(wCm, hCm) : 0;
  const total = unitPrice * qty;
  const motor = operation === "Motorised";

  const reset = () => setAdded(false);
  const changeUnit = (u: Unit) => {
    if (u === unit) return;
    const conv = (v: string, k: "w" | "h", cmNow: number) => {
      if (!Number.isFinite(Number(v)) || !v.trim()) return v;
      const shown = String(r1(fromCm(cmNow, u)));
      exact.current[k] = { shown, cm: cmNow };
      return shown;
    };
    const w = conv(width, "w", wCm), h = conv(height, "h", hCm);
    setWidth(w); setHeight(h); setUnit(u); reset();
  };
  const openSection = (id: string) => {
    setOpenSec(id);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };

  function onAdd(e?: React.FormEvent) {
    e?.preventDefault();
    if (!sized) {
      setTouched({ w: true, h: true });
      document.getElementById("size")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    add({
      slug: product.slug, name: product.name, image: product.image, mount, colour, operation,
      label: room.trim() || undefined, width: wCm, height: hCm, unitPrice,
    }, qty);
    setAdded(true);
  }

  const help = `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(`Hi, I need help choosing ${product.name} blinds.`)}`;
  const specs: [string, string][] = [
    ["Material", product.material],
    ["Light control", product.light],
    ["Operation", product.operations.join(" or ")],
    ["Mount", MOUNTS.join(" or ")],
    ["Colours", COLOURS.map((c) => c.name).join(", ")],
    ["Suited to", product.rooms.join(", ")],
    ["Size range", `${SIZE.min}–${SIZE.max} cm (width and height)`],
    ["Made to measure", "Yes, to your window size"],
  ];

  return (
    <div className="bg-ivory px-6 pb-28 pt-32 md:px-12 md:pt-40 lg:pb-24">
      <div className="mx-auto max-w-7xl">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-char/60">
          <Link href="/" className="underline underline-offset-4">Home</Link> <span aria-hidden>/</span>{" "}
          <Link href="/collections" className="underline underline-offset-4">Shop</Link> <span aria-hidden>/</span> {product.name}
        </nav>

        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start"><Gallery images={product.gallery} name={product.name} /></div>

          <form onSubmit={onAdd} noValidate className="space-y-9">
            <div>
              <div className="mb-4 flex flex-wrap gap-2 text-xs">
                <span className="border border-char/20 px-3 py-1">{product.light}</span>
                {product.features.map((f) => <span key={f} className="border border-char/20 px-3 py-1">{f}</span>)}
              </div>
              <h1 className="h2">{product.name} blinds</h1>
              <p className="mt-4 text-char/70">{product.text}</p>
              <p className="mt-5 font-display text-3xl">
                {sized ? rupee(unitPrice) : <>From {rupee(fromPrice(product))}</>}
                <span className="ml-2 font-sans text-sm text-char/60">{sized ? "per blind" : `· ${rupee(product.rate)} / sq ft`}</span>
              </p>
              <ul className="mt-5 space-y-2 text-sm">
                {product.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-forest" />{h}</li>
                ))}
              </ul>
            </div>

            <fieldset>
              <legend className={label}>Mount</legend>
              <div className="flex flex-wrap gap-2">
                {MOUNTS.map((o) => (
                  <label key={o}><input type="radio" name="mount" className="peer sr-only" checked={mount === o} onChange={() => { setMount(o); reset(); }} /><span className={chip}>{o}</span></label>
                ))}
              </div>
              <p className="mt-2 text-xs text-char/60">
                Not sure which to pick? <button type="button" onClick={() => openSection("measure")} className="underline underline-offset-4">See the measuring guide</button>.
              </p>
            </fieldset>

            <fieldset>
              <legend className={label}>Colour — <span className="normal-case tracking-normal text-char">{colour}</span></legend>
              <div className="flex flex-wrap gap-3">
                {COLOURS.map((c) => (
                  <label key={c.name} title={c.name}>
                    <input type="radio" name="colour" className="peer sr-only" checked={colour === c.name} onChange={() => { setColour(c.name); reset(); }} aria-label={c.name} />
                    <span className="block size-11 cursor-pointer rounded-full border border-char/20 ring-offset-2 ring-offset-ivory transition peer-checked:ring-2 peer-checked:ring-forest peer-focus-visible:ring-2 peer-focus-visible:ring-forest" style={{ background: c.hex }} />
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs text-char/60">Screens vary slightly. Ask us for fabric samples on WhatsApp.</p>
            </fieldset>

            <fieldset>
              <legend className={label}>Operation</legend>
              <div className="flex flex-wrap gap-2">
                {product.operations.map((o) => (
                  <label key={o}><input type="radio" name="operation" className="peer sr-only" checked={operation === o} onChange={() => { setOperation(o); reset(); }} /><span className={chip}>{o}{o === "Motorised" && product.operations.length > 1 ? ` (+${rupee(MOTOR_ADDON)})` : ""}</span></label>
                ))}
              </div>
            </fieldset>

            <fieldset id="size" className="scroll-mt-32">
              <div className="mb-3 flex items-center justify-between">
                <legend className="text-xs uppercase tracking-[0.2em] text-forest">Window size</legend>
                <div className="flex border border-char/25 text-xs" role="group" aria-label="Unit">
                  {(["cm", "in"] as Unit[]).map((u) => (
                    <button key={u} type="button" aria-pressed={unit === u} onClick={() => changeUnit(u)} className={`px-3 py-1.5 ${unit === u ? "bg-char text-ivory" : ""}`}>{u}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input
                    className={`${field} ${touched.w && wErr ? "border-[#b3261e]" : "border-char/25"}`}
                    inputMode="decimal" placeholder={`Width (${unit})`} aria-label={`Width in ${unit}`}
                    aria-invalid={touched.w && !!wErr} value={width}
                    onChange={(e) => { setWidth(e.target.value); reset(); }} onBlur={() => setTouched((t) => ({ ...t, w: true }))}
                  />
                  {touched.w && wErr && <p role="alert" className="mt-1 text-xs text-[#b3261e]">{wErr}</p>}
                </div>
                <div>
                  <input
                    className={`${field} ${touched.h && hErr ? "border-[#b3261e]" : "border-char/25"}`}
                    inputMode="decimal" placeholder={`Height (${unit})`} aria-label={`Height in ${unit}`}
                    aria-invalid={touched.h && !!hErr} value={height}
                    onChange={(e) => { setHeight(e.target.value); reset(); }} onBlur={() => setTouched((t) => ({ ...t, h: true }))}
                  />
                  {touched.h && hErr && <p role="alert" className="mt-1 text-xs text-[#b3261e]">{hErr}</p>}
                </div>
              </div>
              <p className="mt-2 text-xs text-char/60">
                {min}–{max} {unit} each. Our team re-confirms your measurements before making the blind.{" "}
                <button type="button" onClick={() => openSection("measure")} className="underline underline-offset-4">How to measure</button>
              </p>
              <input
                className={`${field} mt-4 border-char/25`} maxLength={40} placeholder="Window name, e.g. Master bedroom (optional)"
                aria-label="Window name (optional)" value={room} onChange={(e) => { setRoom(e.target.value); reset(); }}
              />
            </fieldset>

            {/* price breakdown */}
            <div className="border border-char/15 bg-sand/30 p-5 text-sm" aria-live="polite">
              {sized ? (
                <dl className="space-y-2">
                  <div className="flex justify-between gap-4"><dt className="text-char/70">Size</dt><dd>{wCm} × {hCm} cm ({r1(rawArea)} sq ft)</dd></div>
                  {rawArea < MIN_AREA_SQFT && <div className="flex justify-between gap-4"><dt className="text-char/70">Minimum charge</dt><dd>{MIN_AREA_SQFT} sq ft</dd></div>}
                  <div className="flex justify-between gap-4"><dt className="text-char/70">{r1(chargeableArea(wCm, hCm))} sq ft × {rupee(product.rate)}</dt><dd>{rupee(Math.round(chargeableArea(wCm, hCm) * product.rate))}</dd></div>
                  {motor && <div className="flex justify-between gap-4"><dt className="text-char/70">Motor</dt><dd>{rupee(MOTOR_ADDON)}</dd></div>}
                  <div className="flex justify-between gap-4 border-t border-char/15 pt-3"><dt>Per blind</dt><dd>{rupee(unitPrice)}</dd></div>
                </dl>
              ) : (
                <p className="text-char/70">Enter your window size to see the exact price. Pricing is per sq ft{motor ? ", plus the motor" : ""}; windows under {MIN_AREA_SQFT} sq ft are charged at {MIN_AREA_SQFT} sq ft.</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-char/15 pt-6">
              <div className="flex items-center gap-3 text-sm">
                <label htmlFor="qty" className="text-char/70">Qty</label>
                <input id="qty" type="number" min={1} max={99} value={qty}
                  onChange={(e) => { setQty(Math.max(1, Math.min(99, Math.floor(Number(e.target.value)) || 1))); reset(); }}
                  className="w-20 border border-char/25 bg-transparent px-3 py-2" />
              </div>
              <p className="font-display text-4xl">{sized ? rupee(total) : "—"}</p>
            </div>

            <button className="solid w-full py-4 text-sm transition hover:bg-char">Add to cart</button>
            {added && (
              <p role="status" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="flex items-center gap-1.5 text-forest"><Check size={16} /> Added to your cart.</span>
                <Link href="/cart" className="underline underline-offset-4">View cart</Link>
                <Link href="/collections" className="underline underline-offset-4">Keep shopping</Link>
              </p>
            )}

            <a href={help} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 border border-char/25 py-3 text-sm transition hover:bg-char hover:text-ivory">
              <MessageCircle size={16} /> Need help choosing? Chat with us on WhatsApp
            </a>

            <ul className="grid grid-cols-2 gap-4 border-t border-char/10 pt-6 text-sm">
              {TRUST.map(({ Icon, t }) => (
                <li key={t} className="flex items-center gap-3"><Icon size={20} strokeWidth={1.4} className="shrink-0 text-forest" />{t}</li>
              ))}
            </ul>
          </form>
        </div>

        {/* information */}
        <section className="mx-auto mt-20 max-w-3xl border-t border-char/10" aria-label="Product information">
          <Section id="details" title="Description" open={openSec === "details"} onToggle={(id) => setOpenSec(openSec === id ? "" : id)}>
            <p>{product.text} Every {product.name.toLowerCase()} blind is made to the size of your window.</p>
            <ul className="mt-4 list-disc space-y-1 pl-5">{product.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          </Section>
          <Section id="specs" title="Specifications" open={openSec === "specs"} onToggle={(id) => setOpenSec(openSec === id ? "" : id)}>
            <dl className="divide-y divide-char/10">
              {specs.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-2.5"><dt className="text-char/60">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </Section>
          <Section id="measure" title="How to measure" open={openSec === "measure"} onToggle={(id) => setOpenSec(openSec === id ? "" : id)}>
            <p className="font-medium text-char">Inside frame (blind sits within the window recess)</p>
            <ul className="mb-5 mt-2 list-disc space-y-1 pl-5">
              <li>Measure the width at the top, middle and bottom of the recess. Use the narrowest.</li>
              <li>Measure the height on the left, middle and right. Use the longest.</li>
              <li>Check the recess is deep enough for the blind to sit inside.</li>
            </ul>
            <p className="font-medium text-char">Outside frame (blind sits on the wall or frame)</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Measure the area you want to cover, including the window frame.</li>
              <li>Allow some extra on each side (about 5 cm) for better light and privacy cover.</li>
            </ul>
            <p className="mt-5">Use a steel tape, measure to the nearest millimetre, and enter the exact numbers. Our team re-confirms measurements with you before your blind is made.</p>
          </Section>
          <Section id="delivery" title="Delivery & installation" open={openSec === "delivery"} onToggle={(id) => setOpenSec(openSec === id ? "" : id)}>
            <p>Your blind is made to your measurements, so timing depends on your order. After you place your order request, our team confirms measurements, delivery, installation and payment with you on WhatsApp. No payment is taken on the website.</p>
          </Section>
          <Section id="care" title="Care" open={openSec === "care"} onToggle={(id) => setOpenSec(openSec === id ? "" : id)}>
            <p>{product.care}</p>
          </Section>
        </section>

        <section className="mt-24" aria-labelledby="more">
          <h2 id="more" className="h2 mb-10">You may also like</h2>
          <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        </section>
      </div>

      {/* mobile buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-char/15 bg-ivory px-5 py-3 lg:hidden">
        <div>
          <p className="text-xs text-char/60">{sized ? "Total" : "From"}</p>
          <p className="font-display text-2xl leading-none">{sized ? rupee(total) : rupee(fromPrice(product))}</p>
        </div>
        <button type="button" onClick={() => onAdd()} className="solid px-8 py-3 text-sm">{sized ? "Add to cart" : "Enter size"}</button>
      </div>
    </div>
  );
}
