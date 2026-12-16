"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  FEATURES,
  LIGHTS,
  OPERATIONS,
  PRICE_BANDS,
  ROOMS,
  fromPrice,
  shopProducts,
  type ShopProduct,
} from "@/data/shop";
import ProductCard from "./ProductCard";
import FilterPanel, { type FilterGroup } from "./FilterPanel";

type GroupId = "light" | "room" | "feature" | "op" | "price";
type Filters = Record<GroupId, string[]>;
const GROUP_IDS: GroupId[] = ["light", "room", "feature", "op", "price"];

const SORTS = {
  featured: "Featured",
  low: "Price: low to high",
  high: "Price: high to low",
  name: "Name: A–Z",
} as const;
type Sort = keyof typeof SORTS;

const TITLES: Record<GroupId, string> = {
  light: "Light control",
  room: "Room",
  feature: "Features",
  op: "Operation",
  price: "Starting price",
};
const OPTIONS: Record<GroupId, { value: string; label: string }[]> = {
  light: LIGHTS.map((v) => ({ value: v, label: v })),
  room: ROOMS.map((v) => ({ value: v, label: v })),
  feature: FEATURES.map((v) => ({ value: v, label: v })),
  op: OPERATIONS.map((v) => ({
    value: v,
    label: v === "Manual" ? "Manual" : "Motorised",
  })),
  price: PRICE_BANDS.map((b) => ({ value: b.id, label: b.label })),
};

function groupMatch(p: ShopProduct, g: GroupId, vals: string[]) {
  if (!vals.length) return true;
  switch (g) {
    case "light":
      return vals.includes(p.light);
    case "room":
      return p.rooms.some((r) => vals.includes(r));
    case "feature":
      return p.features.some((f) => vals.includes(f));
    case "op":
      return p.operations.some((o) => vals.includes(o));
    case "price": {
      const x = fromPrice(p);
      return vals.some((id) => {
        const b = PRICE_BANDS.find((b) => b.id === id);
        return !!b && x >= b.min && x < b.max;
      });
    }
  }
}
const textMatch = (p: ShopProduct, q: string) => {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return [p.name, p.text, p.light, p.material, ...p.rooms, ...p.features]
    .join(" ")
    .toLowerCase()
    .includes(s);
};
const matches = (p: ShopProduct, f: Filters, q: string) =>
  GROUP_IDS.every((g) => groupMatch(p, g, f[g])) && textMatch(p, q);

export default function CollectionsClient() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  // filters live in the URL, so results can be shared, bookmarked and survive Back/Forward
  const filters: Filters = useMemo(() => {
    const read = (k: string) => (sp.get(k) ?? "").split(",").filter(Boolean);
    return {
      light: read("light"),
      room: read("room"),
      feature: read("feature"),
      op: read("op"),
      price: read("price"),
    };
  }, [sp]);
  const sortParam = sp.get("sort") as Sort | null;
  const sort: Sort = sortParam && sortParam in SORTS ? sortParam : "featured";

  const push = useCallback(
    (next: Record<string, string>) => {
      // read the live URL (not a render-time snapshot) so delayed updates never restore old filters
      const params = new URLSearchParams(window.location.search);
      for (const [k, v] of Object.entries(next))
        v ? params.set(k, v) : params.delete(k);
      const s = params.toString();
      router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
    },
    [router, pathname],
  );

  // search box: instant filtering, URL updated after a short pause
  const urlQ = sp.get("q") ?? "";
  const [q, setQ] = useState(urlQ);
  useEffect(() => {
    if (q.trim() === urlQ) return;
    const t = setTimeout(() => {
      const live = new URLSearchParams(window.location.search).get("q") ?? "";
      if (live !== q.trim()) push({ q: q.trim() });
    }, 300);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    if (!drawer) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    addEventListener("keydown", key);
    document.documentElement.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
    };
  }, [drawer]);

  const toggle = (g: string, value: string) => {
    const cur = filters[g as GroupId];
    const next = cur.includes(value)
      ? cur.filter((v) => v !== value)
      : [...cur, value];
    push({ [g]: next.join(",") });
  };
  const clearAll = () => {
    setQ("");
    push({ light: "", room: "", feature: "", op: "", price: "", q: "" });
  };

  const results = useMemo(() => {
    const list = shopProducts.filter((p) => matches(p, filters, q));
    if (sort === "low") list.sort((a, b) => fromPrice(a) - fromPrice(b));
    else if (sort === "high") list.sort((a, b) => fromPrice(b) - fromPrice(a));
    else if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [filters, q, sort]);

  // each option's count = results you would get by ticking it (other filters kept)
  const groups: FilterGroup[] = GROUP_IDS.map((g) => ({
    id: g,
    title: TITLES[g],
    selected: filters[g],
    options: OPTIONS[g].map((o) => ({
      ...o,
      count: shopProducts.filter((p) =>
        matches(p, { ...filters, [g]: [o.value] }, q),
      ).length,
    })),
  }));

  const chips = GROUP_IDS.flatMap((g) =>
    filters[g].map((v) => ({
      g,
      v,
      label: OPTIONS[g].find((o) => o.value === v)?.label ?? v,
    })),
  );
  const activeCount = chips.length + (q.trim() ? 1 : 0);

  return (
    <div className="bg-ivory px-6 pb-24 pt-36 md:px-12 md:pt-44">
      <div className="mx-auto max-w-7xl">
        <h1 className="h2">Shop blinds</h1>
        <p className="mt-4 max-w-md">
          Choose a style, pick your colour and size, and order online.
        </p>

        {/* toolbar */}
        <div className="mt-10 flex flex-wrap items-center gap-3 border-y border-char/10 py-4">
          <label className="relative min-w-0 flex-1 basis-56">
            <span className="sr-only">Search blinds</span>
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-char/50"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search blinds"
              className="w-full border border-char/25 bg-transparent py-2.5 pl-9 pr-3 text-sm"
            />
          </label>
          <button
            onClick={() => setDrawer(true)}
            className="flex items-center gap-2 border border-char/25 px-4 py-2.5 text-sm lg:hidden"
          >
            <SlidersHorizontal size={16} /> Filters
            {activeCount > 0 && ` (${activeCount})`}
          </button>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-char/60 max-sm:sr-only">Sort by</span>
            <select
              value={sort}
              onChange={(e) =>
                push({
                  sort: e.target.value === "featured" ? "" : e.target.value,
                })
              }
              className="border border-char/25 bg-transparent px-3 py-2.5"
            >
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* active filters */}
        {activeCount > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {q.trim() && (
              <button
                onClick={() => {
                  setQ("");
                  push({ q: "" });
                }}
                className="flex items-center gap-1.5 border border-char/25 px-3 py-1 text-xs hover:bg-char hover:text-ivory"
              >
                “{q.trim()}” <X size={12} />
              </button>
            )}
            {chips.map((c) => (
              <button
                key={c.g + c.v}
                onClick={() => toggle(c.g, c.v)}
                className="flex items-center gap-1.5 border border-char/25 px-3 py-1 text-xs hover:bg-char hover:text-ivory"
                aria-label={`Remove filter ${c.label}`}
              >
                {c.label} <X size={12} />
              </button>
            ))}
            <button
              onClick={clearAll}
              className="px-2 text-xs underline underline-offset-4"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="mt-8 grid gap-12 lg:grid-cols-[15rem_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 max-h-[calc(100svh-8rem)] overflow-y-auto pr-2">
              <FilterPanel groups={groups} onToggle={toggle} />
            </div>
          </aside>

          <section aria-label="Products">
            <p
              className="mb-6 text-sm text-char/70"
              role="status"
              aria-live="polite"
            >
              {results.length} {results.length === 1 ? "style" : "styles"}
            </p>
            {results.length === 0 ? (
              <div className="flex flex-col items-center gap-4 border border-char/10 py-20 text-center">
                <p className="font-display text-3xl">
                  No blinds match your filters
                </p>
                <p className="max-w-sm text-sm text-char/70">
                  Try removing a filter or searching for something else.
                </p>
                <button onClick={clearAll} className="solid px-8 py-3 text-sm">
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid gap-x-5 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((p) => (
                  <ProductCard key={p.slug} p={p} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* mobile filter drawer */}
      {drawer && (
        <div
          className="fixed inset-0 z-[60] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
        >
          <button
            className="absolute inset-0 bg-char/50"
            onClick={() => setDrawer(false)}
            aria-label="Close filters"
          />
          <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-ivory">
            <div className="flex items-center justify-between border-b border-char/10 px-6 py-5">
              <p className="font-display text-2xl">Filters</p>
              <button
                onClick={() => setDrawer(false)}
                aria-label="Close filters"
                className="p-1"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6">
              <FilterPanel groups={groups} onToggle={toggle} />
            </div>
            <div className="flex gap-3 border-t border-char/10 p-5">
              <button
                onClick={clearAll}
                className="border border-char/25 px-5 py-3 text-sm"
              >
                Clear
              </button>
              <button
                onClick={() => setDrawer(false)}
                className="solid flex-1 py-3 text-sm"
              >
                Show {results.length}{" "}
                {results.length === 1 ? "style" : "styles"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
