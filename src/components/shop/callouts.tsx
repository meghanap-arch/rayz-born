/** Labels around a bag with lines pointing to it. On phones they become a row of labels below. `foot` keeps them clear of anything under the bag. */
export function Callouts({ specs, children, className = "", foot = "bottom-4" }: { specs: [string, string][]; children: React.ReactNode; className?: string; foot?: string }) {
  const show = specs.slice(0, 6);
  const sides = [show.filter((_, i) => i % 2 === 0), show.filter((_, i) => i % 2 === 1)];
  const label = ([k, v]: [string, string]) => (
    <span className="block rounded-xl bg-white px-3 py-2 leading-tight shadow-[2px_3px_0_rgb(42_49_66/0.18)]">{k && <span className="block text-xs text-soft">{k}</span>}<span className="block text-[0.95rem] font-bold">{v}</span></span>
  );
  return (
    <div className={`relative flex min-w-0 flex-col ${className}`}>
      <div className="relative min-h-0 min-w-0 flex-1">{children}</div>
      {/* each line stops 5.5rem from the middle, which is on the bag */}
      {sides.map((side, s) => (
        <ul key={s} aria-hidden className={`pointer-events-none absolute top-4 ${foot} z-10 hidden w-[calc(50%-5.5rem)] flex-col justify-around xl:flex ${s ? "right-0" : "left-0"}`}>
          {side.map((x, i) => (
            <li key={x.join()} className={`said flex items-center ${s ? "flex-row-reverse" : ""}`} style={{ animationDelay: `${(i * 2 + s) * 70}ms`, animationFillMode: "backwards" }}>
              <span className="w-[7.5rem] shrink-0">{label(x)}</span>
              <span className="relative h-0.5 flex-1 bg-ink"><span className={`absolute -top-[5px] size-3 rounded-full border-2 border-ink bg-tape ${s ? "left-0" : "right-0"}`} /></span>
            </li>
          ))}
        </ul>
      ))}
      <ul className="swipe mt-2 gap-2 pb-2 xl:sr-only">{show.map((x) => <li key={x.join()} className="shrink-0">{label(x)}</li>)}</ul>
    </div>
  );
}
