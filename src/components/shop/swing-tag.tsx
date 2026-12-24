import { inr } from "@/lib/format";

/** The price, on a tag hanging from the top of the panel */
export function SwingTag({ price, mrp, discount }: { price: number; mrp: number; discount: number }) {
  return (
    <div className="swing pointer-events-none absolute top-0 left-3 z-10 md:left-5">
      <span aria-hidden className="mx-auto block h-4 w-0.5 bg-ink md:h-6" />
      <span className="swing-card block bg-ink px-2.5 pt-5 pb-2 text-center text-white md:px-3.5 md:pb-3">
        <span className="display block text-xl leading-none md:text-2xl">{inr(price)}</span>
        {mrp > price && <span className="mt-1 block text-xs text-white/85"><span className="sr-only">Was </span><s>{inr(mrp)}</s><span className="block font-bold text-aqua">{discount}% off</span></span>}
      </span>
    </div>
  );
}
