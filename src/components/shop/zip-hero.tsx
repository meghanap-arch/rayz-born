"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Bag } from "@/config/three-d";
import { BagPhoto } from "./bag-photo";

export type Slide = { id: number; title: string; subtitle: string; buttonText: string; link: string; image: string; theme: string; bag: Bag | null };

const CX = 300, H = 640, N = 36;
const themePanel: Record<string, number> = { aqua: 0, light: 1, navy: 3 };

/** Points down one side of the open zip. t is 0 (shut) to 1 (open). */
function edge(t: number) {
  const py = 34 + t * 505;
  const w = 268 * Math.min(1, t * 1.25);
  return { py, pts: Array.from({ length: N + 1 }, (_, i) => { const k = i / N; return [w * Math.sqrt(1 - k ** 3.2), py * k] as const; }) };
}

/** Home page banner: a big zip that opens to show the bag. Drag it shut to see the next one. */
export function ZipHero({ slides, tints }: { slides: Slide[]; tints: string[] }) {
  const [at, setAt] = useState(0);
  const [t, setT] = useState(0.06);
  const [playing, setPlaying] = useState(true);
  const [used, setUsed] = useState(false);
  const now = useRef(0.06);
  const frame = useRef(0);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ y: number; t: number } | null>(null);
  const busy = useRef(false);
  const still = useRef(false); // visitor prefers no motion

  const put = (v: number) => { now.current = Math.min(1, Math.max(0, v)); setT(now.current); };
  const glide = useCallback((to: number, ms: number, then?: () => void) => {
    cancelAnimationFrame(frame.current);
    if (still.current) { put(to); then?.(); return; }
    const from = now.current, start = performance.now();
    const tick = (n: number) => {
      const k = Math.min(1, (n - start) / ms);
      put(from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2));
      if (k < 1) frame.current = requestAnimationFrame(tick);
      else then?.();
    };
    frame.current = requestAnimationFrame(tick);
  }, []);
  const go = useCallback((i: number) => {
    busy.current = true;
    glide(0.03, 420 * now.current + 60, () => { setAt((i + slides.length) % slides.length); glide(1, 950, () => { busy.current = false; }); });
  }, [glide, slides.length]);

  useEffect(() => {
    still.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still.current) setPlaying(false);
    glide(1, 1300);
    return () => cancelAnimationFrame(frame.current);
  }, [glide]);
  useEffect(() => {
    if (!playing || slides.length < 2) return;
    const id = setInterval(() => { if (!document.hidden && !drag.current && !busy.current) go(at + 1); }, 7000);
    return () => clearInterval(id);
  }, [playing, at, go, slides.length]);

  const s = slides[at];
  if (!s) return null;
  const { py, pts } = edge(t);
  const side = (d: 1 | -1) => pts.map(([w, y], i) => `${i ? "L" : "M"}${(CX + d * w).toFixed(1)} ${y.toFixed(1)}`).join("");
  const left = side(-1), right = side(1);
  const pc = (x: number, y: number) => `${(x / 6).toFixed(2)}% ${((y / H) * 100).toFixed(2)}%`;
  const hole = `polygon(${[...pts.map(([w, y]) => pc(CX - w, y)), ...[...pts].reverse().map(([w, y]) => pc(CX + w, y))].join(",")})`; // the same opening, for the 3D bag
  const tint = tints[themePanel[s.theme] ?? 0];
  const inside = left + [...pts].reverse().map(([w, y]) => `L${(CX + w).toFixed(1)} ${y.toFixed(1)}`).join("") + "Z";
  const unit = () => H / (svg.current?.getBoundingClientRect().height || H);
  const ctl = "flex size-11 items-center justify-center rounded-full text-white hover:bg-white/15";

  return (
    <section aria-roledescription="carousel" aria-label="Featured" className="fabric on-ink relative overflow-hidden text-white">
      <div className="wrap grid lg:h-[clamp(25rem,calc(100svh-10rem),41rem)] lg:grid-cols-[1.08fr_1fr] lg:gap-6">
        <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${at + 1} of ${slides.length}`} className="hero-text self-center pt-2 pb-24 max-lg:order-2 lg:pt-4 lg:pb-20">
          <h1 className="display text-[3.4rem] leading-[0.92] sm:text-7xl lg:text-[clamp(4rem,min(8.4vw,15svh),8.4rem)] lg:leading-[0.88]">{s.title}</h1>
          {s.subtitle && <p className="mt-5 max-w-md text-lg text-white/90 lg:mt-5 lg:text-xl">{s.subtitle}</p>}
          <Link href={s.link} className="btn btn-aqua mt-6 px-8 text-lg">{s.buttonText}</Link>
        </div>
        <div className="relative max-lg:-mx-4 max-lg:h-[23rem] sm:max-lg:h-[30rem] lg:h-full">
          <div className="absolute inset-0 [container-type:size]"><div className="relative mx-auto aspect-[600/640] w-[min(100cqw,93.75cqh)]">
          {s.bag && (
            <div className="absolute inset-0" style={{ clipPath: hole }}>
              <span className="absolute inset-0" style={{ background: `#${tint} url("/tint/${tint}")` }} />
              <BagPhoto key={s.id} bag={s.bag} eager sharp touch move="sway" range={0.6} zoom={1.16} className="absolute top-[4%] left-[13%] h-[70%] w-[74%]" photoClass="p-[3%]" />
            </div>
          )}
          <svg ref={svg} viewBox={`0 0 600 ${H}`} preserveAspectRatio="xMidYMin meet" aria-hidden className="pointer-events-none absolute inset-0 block size-full lg:overflow-visible">
            <defs><clipPath id="zip-inside"><path d={inside} /></clipPath></defs>
            <g clipPath="url(#zip-inside)">
              {!s.bag && <image href={`/tint/${tint}`} width="600" height={H} preserveAspectRatio="none" />}
              {[left, right].map((d, i) => <path key={i} d={d} fill="none" stroke="#10141f" strokeOpacity=".2" strokeWidth="56" />)}
            </g>
            {/* tape, then teeth */}
            {[left, right].map((d, i) => <g key={i} fill="none"><path d={d} stroke="#1b2130" strokeWidth="30" /><path d={d} stroke="#c8d1de" strokeWidth="15" strokeDasharray="6 6.5" /></g>)}
            <path d={`M${CX} ${py}V1600`} stroke="#1b2130" strokeWidth="34" />
            <path d={`M${CX} ${py}V1600`} stroke="#c8d1de" strokeWidth="20" strokeDasharray="6 6.5" />
            <g
              transform={`translate(${CX} ${py.toFixed(1)})`}
              className="pointer-events-auto cursor-grab touch-none active:cursor-grabbing"
              onPointerDown={(e) => { cancelAnimationFrame(frame.current); busy.current = false; setUsed(true); drag.current = { y: e.clientY, t: now.current }; e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerMove={(e) => { if (drag.current) put(drag.current.t + ((e.clientY - drag.current.y) * unit()) / 505); }}
              onPointerUp={() => { if (!drag.current) return; drag.current = null; if (now.current < 0.3 && slides.length > 1) go(at + 1); else glide(1, 500); }}
              onPointerCancel={() => { drag.current = null; glide(1, 400); }}
            >
              <rect x="-60" y="-50" width="120" height="150" fill="transparent" />
              <path d="M-25 -26C-25 -36 -16 -40 0 -40S25 -36 25 -26L19 22C18 30 12 32 0 32S-18 30 -19 22Z" fill="var(--color-thread)" />
              <path d="M-9 -22H9V2H-9Z" fill="#1b2130" opacity=".35" />
              <path d="M-15 -4H15L19 62C19 74 11 80 0 80S-19 74 -19 62Z" fill="none" stroke="var(--color-thread)" strokeWidth="9" strokeLinejoin="round" />
              <path d="M-15 -4H15" stroke="#fff" strokeOpacity=".5" strokeWidth="4" />
            </g>
          </svg>
          </div></div>
          {!used && slides.length > 1 && t > 0.98 && <p className="absolute right-4 bottom-3 max-w-32 text-right text-sm leading-tight text-white/85 lg:right-auto lg:bottom-8 lg:left-0 lg:text-left">Pull the zip up to see the next bag</p>}
        </div>
      </div>
      {slides.length > 1 && (
        <div className="absolute bottom-5 left-1 flex items-center sm:left-3 lg:bottom-8 lg:left-7">
          <button type="button" className={ctl} aria-label="Previous slide" onClick={() => go(at - 1)}><ChevronLeft size={22} /></button>
          {slides.map((x, i) => (
            <button key={x.id} type="button" aria-label={`Slide ${i + 1}`} aria-current={i === at} onClick={() => i !== at && go(i)} className="flex h-11 w-7 items-center justify-center">
              <span className={`h-2 rounded-full bg-white transition-all ${i === at ? "w-6" : "w-2 opacity-45"}`} />
            </button>
          ))}
          <button type="button" className={ctl} aria-label="Next slide" onClick={() => go(at + 1)}><ChevronRight size={22} /></button>
          <button type="button" className={ctl} aria-label={playing ? "Pause slides" : "Play slides"} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
        </div>
      )}
    </section>
  );
}
