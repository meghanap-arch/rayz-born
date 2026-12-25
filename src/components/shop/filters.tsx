"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

type Values = { q: string; category: string; sale: string; stock: string; min: string; max: string; sort: string };
const ranges: [string, string, string][] = [["Under ₹500", "", "499"], ["₹500 to ₹999", "500", "999"], ["₹1,000 to ₹1,999", "1000", "1999"], ["₹2,000 and above", "2000", ""]];

/** A strip of filter buttons above the products. `children` is the sort menu. Categories are in the side menu. */
export function Filters({ values: saved, children }: { values: Values; children?: React.ReactNode }) {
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
  const chip = (on: boolean) => `flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[0.95rem] font-semibold has-focus-visible:outline-3 has-focus-visible:outline-ink ${on ? "border-ink bg-tape" : "border-line bg-white hover:border-ink"}`;
  return (
    <div className="mb-5 rounded-2xl border border-line bg-white p-3">
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <button type="button" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)} className="btn btn-line"><SlidersHorizontal size={18} /> {open ? "Hide filters" : "Filters"}</button>
      </div>
      <div id="filters" className={`${open ? "max-lg:mt-4" : "max-lg:hidden"} flex flex-wrap items-center gap-2`}>
        <fieldset className="contents">
          <legend className="sr-only">Price</legend>
          {ranges.map(([label, lo, hi]) => {
            const on = values.min === lo && values.max === hi;
            return <label key={label} className={chip(on)}><input type="radio" name="range" className="sr-only" checked={on} onChange={() => go({ min: lo, max: hi })} /> {label}</label>;
          })}
        </fieldset>
        <label className={chip(!!values.sale)}><input type="checkbox" checked={!!values.sale} onChange={(e) => go({ sale: e.target.checked ? "1" : "" })} /> On sale</label>
        <label className={chip(!!values.stock)}><input type="checkbox" checked={!!values.stock} onChange={(e) => go({ stock: e.target.checked ? "1" : "" })} /> In stock</label>
        <form key={`${saved.min}-${saved.max}`} className="flex items-center gap-2" onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const clean = (k: string) => String(fd.get(k) ?? "").replace(/\D/g, "").slice(0, 7);
          go({ min: clean("min"), max: clean("max") });
        }}>
          <input name="min" aria-label="Lowest price in rupees" placeholder="₹ from" className="input !w-24" inputMode="numeric" maxLength={7} defaultValue={saved.min} />
          <input name="max" aria-label="Highest price in rupees" placeholder="₹ to" className="input !w-24" inputMode="numeric" maxLength={7} defaultValue={saved.max} />
          <button className="btn btn-main px-4">Go</button>
        </form>
      </div>
      <div className="mt-3 border-t border-line pt-3">{children}</div>
    </div>
  );
}
