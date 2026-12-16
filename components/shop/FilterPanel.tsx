"use client";
import { ChevronDown } from "lucide-react";

export type FilterOption = { value: string; label: string; count: number };
export type FilterGroup = {
  id: string;
  title: string;
  options: FilterOption[];
  selected: string[];
};

export default function FilterPanel({
  groups,
  onToggle,
}: {
  groups: FilterGroup[];
  onToggle: (group: string, value: string) => void;
}) {
  return (
    <div className="divide-y divide-char/10 border-y border-char/10">
      {groups.map((g) => (
        <details key={g.id} open className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between text-xs uppercase tracking-[0.2em] text-forest [&::-webkit-details-marker]:hidden">
            {g.title}
            {g.selected.length > 0 && (
              <span className="ml-2 mr-auto rounded-full bg-forest px-1.5 text-[0.65rem] leading-4 text-ivory">
                {g.selected.length}
              </span>
            )}
            <ChevronDown
              size={16}
              className="transition-transform group-open:rotate-180"
            />
          </summary>
          <ul className="mt-4 space-y-1">
            {g.options.map((o) => {
              const checked = g.selected.includes(o.value);
              const disabled = o.count === 0 && !checked;
              return (
                <li key={o.value}>
                  <label
                    className={`flex items-center gap-3 py-1.5 text-sm ${disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => onToggle(g.id, o.value)}
                      className="size-4 accent-forest"
                    />
                    <span className="flex-1">{o.label}</span>
                    <span className="text-xs tabular-nums text-char/50">
                      {o.count}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
}
