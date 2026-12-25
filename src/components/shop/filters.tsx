"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

type Values = { q: string; category: string; sale: string; stock: string; min: string; max: string; sort: string };
const ranges: [string, string, string][] = [["Under ₹500", "", "499"], ["₹500 to ₹999", "500", "999"], ["₹1,000 to ₹1,999", "1000", "1999"], ["₹2,000 and above", "2000", ""]];

/** Categories as a line of links, with the other filters in a panel that opens below. `children` is the sort menu. */
export function Filters({ values: saved, categories, children }: { values: Values; categories: { name: string; href: string; on: boolean; n?: number }[]; children?: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useOptimistic(saved); // ticks show at once, before the page answers
  const go = (change: Partial<Values>) => {
    const next = { ...values, ...change };
    const p = new URLSearchParams(Object.entries(next).filter(([, v]) => v));
    startTransition(() => {
      setValues(next);
      router.push("/shop" + (p.size ? `?${p}` : ""), { scroll: false });
    });
  };
  return (
    <div className="mb-8">
      <nav aria-label="Filter by category" className="border-b border-line">
        <ul className="swipe -mx-4 gap-7 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:justify-center lg:px-0">
          {categories.map((c) => (
            <li key={c.name} className="shrink-0"><Link href={c.href} aria-current={c.on ? "true" : undefined} className={`flex min-h-12 items-center border-b-[3px] whitespace-nowrap ${c.on ? "border-ink font-semibold" : "border-transparent text-soft hover:text-ink"}`}>{c.name}</Link></li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center justify-between gap-3 py-4">
        <button type="button" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)} className="btn btn-line"><SlidersHorizontal size={18} /> {open ? "Hide filters" : "Filters"}</button>
        {children}
      </div>
      <div id="filters" className={`${open ? "grid" : "hidden"} gap-8 border-y border-line py-6 md:grid-cols-[2fr_1.4fr_1fr] md:gap-12`}>
        <fieldset>
          <legend className="mb-2 font-semibold">Price</legend>
          <div className="grid sm:grid-cols-2">
            {ranges.map(([label, lo, hi]) => (
              <label key={label} className="flex min-h-10 items-center gap-3">
                <input type="radio" name="range" checked={values.min === lo && values.max === hi} onChange={() => go({ min: lo, max: hi })} /> {label}
              </label>
            ))}
          </div>
        </fieldset>
        <form key={`${saved.min}-${saved.max}`} className="flex items-end gap-2 self-start" onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const clean = (k: string) => String(fd.get(k) ?? "").replace(/\D/g, "").slice(0, 7);
          go({ min: clean("min"), max: clean("max") });
        }}>
          <label className="min-w-0 flex-1 text-sm">From ₹<input name="min" className="input mt-1" inputMode="numeric" maxLength={7} defaultValue={saved.min} /></label>
          <label className="min-w-0 flex-1 text-sm">To ₹<input name="max" className="input mt-1" inputMode="numeric" maxLength={7} defaultValue={saved.max} /></label>
          <button className="btn btn-main px-4">Go</button>
        </form>
        <fieldset>
          <legend className="mb-2 font-semibold">Show only</legend>
          <label className="flex min-h-10 items-center gap-3"><input type="checkbox" checked={!!values.sale} onChange={(e) => go({ sale: e.target.checked ? "1" : "" })} /> On sale</label>
          <label className="flex min-h-10 items-center gap-3"><input type="checkbox" checked={!!values.stock} onChange={(e) => go({ stock: e.target.checked ? "1" : "" })} /> In stock</label>
        </fieldset>
      </div>
    </div>
  );
}
