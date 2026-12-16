import Link from "next/link";
import { ArrowUp, ArrowUpRight, MessageCircle } from "lucide-react";
import { BUSINESS } from "@/data/business";
import { products } from "@/lib/products";

const rooms = ["Living spaces", "Bedrooms", "Workspaces", "Hospitality"];
const help = [
  ["Book a consultation", "/book-consultation"],
  ["Contact us", "/contact"],
  ["Your cart", "/cart"],
] as const;

const col = "text-[0.7rem] uppercase tracking-[0.25em] text-sand";
const link =
  "inline-block py-1 text-ivory/75 transition-colors hover:text-ivory";

// cta=false hides the "Not sure what suits your space?" band (e.g. on the consultation page itself)
export default function Footer({ cta = true }: { cta?: boolean }) {
  const wa = `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent("Hi, I'd like some help choosing blinds.")}`;
  return (
    <footer className="text-ivory">
      {cta && (
        <section
          className="wrap bg-forest py-16 md:py-28"
          aria-labelledby="footer-cta"
        >
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 id="footer-cta" className="h2">
                Not sure what suits your space?
              </h2>
              <p className="mt-5 max-w-md text-ivory/75">
                Tell us about your windows and we&rsquo;ll help you choose the
                right style, colour and fit.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row md:shrink-0">
              <Link href="/book-consultation" className="btn text-center">
                Book a consultation
              </Link>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-ivory px-6 py-[0.95rem] text-forest transition-opacity hover:opacity-90"
              >
                <MessageCircle size={18} /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </section>
      )}

      <div className="wrap bg-char pb-8 pt-14 md:pt-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-8">
          <div className="col-span-2 lg:col-span-4">
            <Link href="/" className="font-display text-3xl leading-tight">
              Heritage Window Solutions
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/65">
              Made-to-measure blinds for every window, fitted with care so every
              hour of the day arrives the way you want it.
            </p>
            <Link
              href="/collections"
              className="mt-6 inline-flex items-center gap-1.5 border-b border-ivory/40 pb-1 text-sm transition-colors hover:border-ivory"
            >
              Shop all blinds <ArrowUpRight size={15} />
            </Link>
          </div>

          <nav aria-label="Shop blinds" className="col-span-2 lg:col-span-3">
            <h3 className={col}>Shop blinds</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 text-sm sm:grid-cols-4 lg:grid-cols-1">
              {products.map((p) => (
                <li key={p.slug}>
                  <Link href={`/products/${p.slug}`} className={link}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Shop by room" className="col-span-1 lg:col-span-2">
            <h3 className={col}>By room</h3>
            <ul className="mt-4 text-sm">
              {rooms.map((r) => (
                <li key={r}>
                  <Link
                    href={`/collections?room=${encodeURIComponent(r)}`}
                    className={link}
                  >
                    {r}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Help" className="col-span-1 lg:col-span-3">
            <h3 className={col}>Help</h3>
            <ul className="mt-4 text-sm">
              {help.map(([t, h]) => (
                <li key={h}>
                  <Link href={h} className={link}>
                    {t}
                  </Link>
                </li>
              ))}
              {/* TODO: add your phone, email and address here once you have them */}
              <li>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={link}
                >
                  WhatsApp us
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-ivory/15 pt-6 text-xs text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} Heritage Window Solutions. All
            rights reserved.
          </p>
          <p className="hidden md:block">
            Made to measure &middot; Professional installation
          </p>
        </div>
      </div>
    </footer>
  );
}
