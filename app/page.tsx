"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Nav from "../components/Nav";
import Hero from "../components/Hero";
import Zebra from "../components/Zebra";
import Footer from "../components/Footer";
import { products } from "../lib/products";

// Photo on top, painted light underneath so it still looks finished without images
const art = (n: string, a = "#e9c999", b = "#4b5a4c") => ({
  backgroundImage: `url(/images/${n}.webp), linear-gradient(160deg,${a},${b})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
});
const story =
  "A room is never just one colour. It changes with every hour, and the right blind lets you decide how.";

export default function Home() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        wide: "(min-width: 768px)",
      },
      (ctx) => {
        const { motion, wide } = ctx.conditions!;
        if (!motion) return;
        const lenis = new Lenis();
        const tick = (t: number) => lenis.raf(t * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);

        gsap.fromTo(
          ".word",
          { opacity: 0.12 },
          {
            opacity: 1,
            stagger: 0.1,
            scrollTrigger: {
              trigger: ".story",
              start: "top 75%",
              end: "bottom 55%",
              scrub: true,
            },
          },
        );

        if (wide) {
          const track = root.current!.querySelector<HTMLElement>(".track")!;
          const dist = () => track.scrollWidth - innerWidth;
          gsap.to(track, {
            x: () => -dist(),
            ease: "none",
            scrollTrigger: {
              trigger: ".rail",
              start: "top top",
              end: () => `+=${dist()}`,
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });
        }

        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".day",
              start: "top top",
              end: "+=200%",
              pin: true,
              scrub: true,
            },
          })
          .fromTo(
            ".sun",
            { left: "5%", top: "60%" },
            { left: "45%", top: "8%", ease: "none" },
          )
          .to(".tint", { backgroundColor: "#b8642a66" })
          .to(".sun", { left: "85%", top: "65%", ease: "none" }, "<")
          .to(".tint", { backgroundColor: "#101c30cc" });

        if (wide)
          gsap.utils.toArray<HTMLElement>(".col").forEach((c, i) =>
            gsap.fromTo(
              c,
              { y: i === 1 ? -80 : 80 },
              {
                y: i === 1 ? 80 : -80,
                ease: "none",
                scrollTrigger: { trigger: ".gallery", scrub: true },
              },
            ),
          );

        return () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      },
    );
    return () => mm.revert();
  }, []);

  return (
    <main ref={root} className="overflow-x-clip">
      <Nav />
      <Hero />

      <section className="story wrap py-20 md:py-40">
        <p className="h2 max-w-5xl">
          {story.split(" ").map((w, i) => (
            <span key={i} className="word">
              {w}{" "}
            </span>
          ))}
        </p>
      </section>

      <section
        className="rail bg-forest text-ivory max-md:snap-x max-md:snap-mandatory max-md:scroll-px-5 max-md:overflow-x-auto max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden md:overflow-hidden"
        id="shades"
        aria-label="Blind styles"
      >
        {/* phone: heading sits above the swipeable row */}
        <div className="wrap pt-16 md:hidden">
          <h2 className="h2">Find your kind of shade.</h2>
          <p className="mt-3 text-sm text-ivory/60">Swipe to explore &rarr;</p>
        </div>
        <div className="track wrap flex w-max items-center gap-4 pb-16 pt-8 md:h-svh md:gap-10 md:py-0">
          <h2 className="h2 hidden md:block md:w-[30vw]">Find your kind of shade.</h2>
          {products.map((p, i) => (
            <Link
              key={p.slug}
              href={`/products/${p.slug}`}
              className={`group w-[76vw] max-w-[22rem] shrink-0 snap-start md:w-[28vw] md:max-w-none ${i % 2 ? "md:mt-24" : "md:mb-24"}`}
            >
              <div className="h-[48svh] max-h-[27rem] overflow-hidden rounded-t-full md:h-[55svh] md:max-h-none">
                <div className="zoom h-full" style={art(p.image)} />
              </div>
              <h3 className="mt-5 font-display text-3xl md:text-4xl">{p.name}</h3>
              <p className="mt-1 text-sm leading-relaxed opacity-80">{p.text}</p>
              <span className="mt-3 inline-block border-b border-ivory/40 pb-0.5 text-sm md:hidden">Explore &rarr;</span>
            </Link>
          ))}
          <span aria-hidden className="w-1 shrink-0 md:hidden" />
        </div>
      </section>

      <div className="wrap pb-8 pt-16 md:hidden">
        <h2 className="h2">Shop by room.</h2>
      </div>
      <section className="flex flex-col gap-3 px-5 pb-16 md:h-[80svh] md:flex-row md:gap-1 md:p-0">
        {["Living spaces", "Bedrooms", "Workspaces", "Hospitality"].map(
          (n, i) => (
            <Link
              key={n}
              href={`/collections?room=${encodeURIComponent(n)}`}
              className="panel group relative min-w-0 overflow-hidden text-ivory max-md:rounded-2xl"
              style={art(`room-${i + 1}`)}
              aria-label={`Shop blinds for ${n.toLowerCase()}`}
            >
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-char/80 via-char/15 to-transparent" />
              <span className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3">
                <span className="font-display text-[2rem] leading-none md:text-4xl">{n}</span>
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full border border-ivory/60 transition group-hover:bg-ivory group-hover:text-char">&rarr;</span>
              </span>
            </Link>
          ),
        )}
      </section>

      <section className="gallery wrap overflow-hidden py-16 md:py-32">
        <h2 className="h2 mb-10 md:mb-24">Spaces that speak softly.</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-8">
          {[0, 1, 2].map((c) => (
            <div
              key={c}
              className={`col space-y-3 md:space-y-8 ${c === 2 ? "max-md:col-span-2 max-md:grid max-md:grid-cols-2 max-md:gap-3 max-md:space-y-0" : ""}`}
            >
              {[1, 2].map((r) => (
                <div
                  key={r}
                  className={(c + r) % 2 ? "aspect-[3/4]" : "aspect-square"}
                  style={art(`project-${c * 2 + r}`)}
                />
              ))}
            </div>
          ))}
        </div>
      </section>

      <ul className="wrap grid grid-cols-2 gap-6 border-y border-sand py-10 font-display text-2xl md:grid-cols-4">
        {[
          "Made to measure",
          "Thoughtful materials",
          "Quality craftsmanship",
          "Professional installation",
        ].map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>

      <Footer />
    </main>
  );
}
