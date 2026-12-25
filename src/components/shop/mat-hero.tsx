"use client";

import Link from "next/link";
import { useState } from "react";
import type { Bag } from "@/config/three-d";
import { BagPhoto } from "./bag-photo";
import { Callouts } from "./callouts";

export type Slide = { id: number; title: string; subtitle: string; buttonText: string; link: string; bag: Bag; specs: [string, string][] };

/** The opening mat: one bag laid out with its details labelled. The buttons swap the bag. */
export function MatHero({ slides }: { slides: Slide[] }) {
  const [at, setAt] = useState(0);
  const s = slides[at];
  if (!s) return null;
  return (
    <section aria-label="Featured bags" className="mat relative overflow-hidden">
      <div aria-hidden className="tape h-7" />
      <div className="relative grid px-4 pb-6 sm:px-6 lg:h-[clamp(27rem,calc(100svh-1.75rem),44rem)] lg:grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-10 lg:pb-0">
        <div className="z-10 flex flex-col justify-end max-lg:order-2 lg:pb-9">
          <div key={s.id} aria-live="polite" className="said">
            <h1 className="display text-[3.6rem] leading-[0.88] sm:text-8xl lg:text-[clamp(4rem,min(7.4vw,17svh),8rem)]">{s.title}</h1>
            <p className="mt-4 max-w-sm text-lg font-medium">{s.subtitle}</p>
            {s.buttonText && <Link href={s.link} className="btn btn-main mt-5 px-7 text-lg">{s.buttonText}</Link>}
          </div>
          {slides.length > 1 && (
            <div role="group" aria-label="Choose a bag" className="mt-6 flex gap-3">
              {slides.map((x, i) => (
                <button key={x.id} type="button" aria-label={`Show: ${x.title}`} aria-pressed={i === at} onClick={() => setAt(i)} className={`size-16 rounded-2xl border-[3px] bg-white p-1 lg:size-[4.5rem] ${i === at ? "border-ink" : "border-white hover:border-tape"}`}><img src={x.bag.src} alt="" className="size-full object-contain" /></button>
              ))}
            </div>
          )}
        </div>
        <Callouts key={s.id} specs={s.specs} className="max-lg:pt-4 lg:h-full lg:min-h-0 lg:py-4">
          <BagPhoto bag={s.bag} eager sharp touch move="sway" range={0.5} zoom={1.18} className="h-[20rem] w-full sm:h-[26rem] lg:absolute lg:inset-0 lg:h-full" photoClass="p-[4%]" />
        </Callouts>
      </div>
    </section>
  );
}
