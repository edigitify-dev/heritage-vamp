"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

export default function Gallery({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const n = images.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);
  const alt = (k: number) =>
    k === 0 ? `${name} blinds` : `${name} blinds, room view ${k}`;

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    addEventListener("keydown", key);
    document.documentElement.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <button
        onClick={() => setOpen(true)}
        aria-label="Enlarge image"
        className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden"
      >
        <div
          role="img"
          aria-label={alt(i)}
          className="photo zoom h-full"
          style={{ backgroundImage: `url(/images/${images[i]}.webp)` }}
        />
        <span className="absolute bottom-3 right-3 grid size-10 place-items-center bg-ivory/90">
          <ZoomIn size={18} />
        </span>
      </button>
      {n > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3">
          {images.map((img, k) => (
            <li key={img}>
              <button
                onClick={() => setI(k)}
                aria-label={`Show image ${k + 1}`}
                aria-current={k === i}
                className={`block aspect-square w-full overflow-hidden border-2 transition ${k === i ? "border-forest" : "border-transparent opacity-70 hover:opacity-100"}`}
              >
                <div
                  className="photo h-full"
                  style={{ backgroundImage: `url(/images/${img}.webp)` }}
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-char/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${name} images`}
        >
          <button
            className="absolute inset-0"
            onClick={() => setOpen(false)}
            aria-label="Close"
          />
          <div
            role="img"
            aria-label={alt(i)}
            className="relative h-full max-h-[88svh] w-full max-w-4xl bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: `url(/images/${images[i]}.webp)` }}
          />
          <button
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute right-4 top-4 grid size-11 place-items-center bg-ivory"
          >
            <X size={20} />
          </button>
          {n > 1 && (
            <>
              <button
                onClick={() => go(-1)}
                aria-label="Previous image"
                className="absolute left-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center bg-ivory"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={() => go(1)}
                aria-label="Next image"
                className="absolute right-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center bg-ivory"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
