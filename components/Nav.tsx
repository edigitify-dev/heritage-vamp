"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";

const links = [
  ["Home", "/"],
  ["Shop", "/collections"],
  ["Cart", "/cart"],
  ["Book a consultation", "/book-consultation"],
  ["Contact", "/contact"],
] as const;

// desktop centre links
const centerLinks = [
  ["Home", "/"],
  ["Shop", "/collections"],
  ["Book a consultation", "/book-consultation"],
] as const;

const collections = ["Zebra", "Roller", "Wooden", "Roman"];
const ease = "cubic-bezier(.76,0,.24,1)";
const pop = "cubic-bezier(.2,.7,.2,1)";

export default function Nav() {
  const pathname = usePathname();
  const { count, hydrated } = useCart();
  const badge = hydrated && count > 0 ? count : 0;
  const home = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // the hero stays pinned for half a screen; the bar changes once it is left
    const f = () => setScrolled(window.scrollY > innerHeight * 0.55);
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);

  // close after navigating
  useEffect(() => setOpen(false), [pathname]);

  // close on Escape and when the screen grows to desktop size
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 768px)");
    const grow = () => mq.matches && setOpen(false);
    addEventListener("keydown", key);
    mq.addEventListener("change", grow);
    return () => {
      removeEventListener("keydown", key);
      mq.removeEventListener("change", grow);
    };
  }, []);

  // lock page scroll behind the open menu
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // hero state: dark glass bar on desktop, see-through on mobile
  const hero = home && !scrolled && !open;
  const delay = (ms: number) => ({ transitionDelay: open ? `${ms}ms` : "0ms" });

  return (
    <>
      <header
        className={`wrap fixed inset-x-0 top-0 z-50 flex h-[4.5rem] items-center justify-between transition-[background-color,color,box-shadow] duration-500 md:h-[clamp(4.5rem,10svh,7.5rem)] ${
          open
            ? "text-ivory"
            : hero
              ? "text-char md:bg-[linear-gradient(180deg,#3b2d20f2,#4b3b2bcc)] md:text-[#f4e9d6] md:shadow-[0_1px_0_#ffffff14] md:backdrop-blur-md"
              : "bg-forest text-ivory shadow-[0_1px_0_#ffffff14]"
        }`}
      >
        <Link href="/" aria-label="Heritage Window Solutions, home">
          <img
            src="/images/logo.webp"
            alt="Heritage Window Solutions"
            width={300}
            height={67}
            className="h-9 w-auto"
          />
        </Link>

        <nav
          aria-label="Main"
          className="absolute left-1/2 hidden -translate-x-1/2 gap-10 text-[0.95rem] xl:flex"
        >
          {centerLinks.map(([t, h]) => (
            <Link
              key={t}
              href={h}
              className="transition-opacity hover:opacity-70"
            >
              {t}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-7 text-[0.95rem] md:flex">
          <Link href="/contact" className="transition-opacity hover:opacity-70">
            Contact
          </Link>
          <Link
            href="/cart"
            aria-label={badge ? `Cart, ${badge} items` : "Cart"}
            className="flex items-center gap-2 rounded-full border border-current/50 px-6 py-2.5 transition-colors hover:bg-current/10"
          >
            Cart
            {badge > 0 && (
              <span className="grid min-w-5 place-items-center rounded-full bg-ivory px-1.5 text-[0.7rem] leading-5 text-forest">
                {badge}
              </span>
            )}
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="relative grid size-11 place-items-center rounded-2xl border border-current/30 md:hidden"
        >
          {[0, 1].map((i) => (
            <span
              key={i}
              className="absolute h-px w-5 bg-current transition-transform duration-500"
              style={{
                transitionTimingFunction: ease,
                transform: open
                  ? `rotate(${i ? -45 : 45}deg)`
                  : `translateY(${i ? 3.5 : -3.5}px)`,
              }}
            />
          ))}
        </button>
      </header>

      {/* full-screen menu: grows out of the menu button */}
      <div
        id="mobile-menu"
        data-lenis-prevent
        inert={!open}
        aria-hidden={!open}
        className={`fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-[radial-gradient(120%_70%_at_85%_0%,#6e5236,#2a1f10_55%,#1d150a)] text-ivory transition-[clip-path] duration-[850ms] md:hidden ${
          open ? "" : "pointer-events-none"
        }`}
        style={{
          transitionTimingFunction: ease,
          clipPath: `circle(${open ? "150%" : "0%"} at calc(100% - 2.6rem) 2.25rem)`,
        }}
      >
        {/* soft arch echoing the hero */}
        <div className="pointer-events-none absolute -bottom-20 -right-24 h-[62svh] w-[78vw] rounded-t-full border border-[#ffe2b4]/15 shadow-[inset_0_0_60px_#ffd59a14]" />
        <div className="pointer-events-none absolute -bottom-20 -right-24 h-[62svh] w-[78vw] scale-[.82] rounded-t-full border border-[#ffe2b4]/10" />

        <div className="wrap relative flex min-h-full flex-col pb-8 pt-28">
          <p
            className="text-[0.65rem] tracking-[.3em] text-[#f1bd78] transition-opacity duration-700"
            style={{ opacity: open ? 1 : 0, ...delay(250) }}
          >
            MENU
          </p>

          <ul className="mt-4">
            {links.map(([t, h], i) => {
              const active = pathname === h;
              return (
                <li key={h} className="relative overflow-hidden">
                  <Link
                    href={h}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 py-[1.1rem]"
                  >
                    <span
                      className="block w-6 text-xs tabular-nums text-[#f1bd78]/80 transition-transform duration-700"
                      style={{
                        transitionTimingFunction: pop,
                        transform: open ? "none" : "translateY(120%)",
                        ...delay(320 + i * 70),
                      }}
                    >
                      0{i + 1}
                    </span>
                    <span
                      className={`block font-display text-[clamp(1.8rem,8.4vw,2.5rem)] leading-[1.05] transition-transform duration-700 ${
                        active ? "italic text-[#f1bd78]" : ""
                      }`}
                      style={{
                        transitionTimingFunction: pop,
                        transform: open ? "none" : "translateY(120%)",
                        ...delay(320 + i * 70),
                      }}
                    >
                      {t}
                      {h === "/cart" && badge > 0 ? ` (${badge})` : ""}
                    </span>
                  </Link>
                  <span
                    className="absolute inset-x-0 bottom-0 h-px origin-left bg-ivory/20 transition-transform duration-700"
                    style={{
                      transitionTimingFunction: pop,
                      transform: open ? "scaleX(1)" : "scaleX(0)",
                      ...delay(380 + i * 70),
                    }}
                  />
                </li>
              );
            })}
          </ul>

          <div
            className="mt-auto pt-10 transition-all duration-700"
            style={{
              transitionTimingFunction: pop,
              opacity: open ? 1 : 0,
              transform: open ? "none" : "translateY(16px)",
              ...delay(750),
            }}
          >
            <p className="text-[0.65rem] tracking-[.3em] text-[#f1bd78]">
              COLLECTIONS
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-display text-xl text-ivory/75">
              {collections.map((n) => (
                <Link
                  key={n}
                  href={`/products/${n.toLowerCase()}-blinds`}
                  onClick={() => setOpen(false)}
                  className="transition-colors hover:text-ivory"
                >
                  {n}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
