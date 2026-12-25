"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Bag } from "@/config/three-d";
import { BagPhoto } from "./bag-photo";
import { Hook } from "./hook";

export type Hung = { key: string; title: string; text: string; button: string; link: string; bag: Bag };

/** The opening rail. Slide it along: the bags swing, and the words follow the bag in the middle. */
export function RailHero({ items, start }: { items: Hung[]; start: number }) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(start);
  const pull = useRef<{ x: number; left: number; far: number } | null>(null);

  const go = useCallback((i: number, smooth = true) => {
    const el = track.current, li = el?.children[i] as HTMLElement | undefined;
    if (el && li) el.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - el.clientWidth / 2, behavior: smooth ? "smooth" : "instant" });
  }, []);

  useEffect(() => {
    const el = track.current!;
    go(start, false);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = el.scrollLeft, angle = 0, speed = 0, frame = 0;
    // a simple pendulum, pushed by how fast the rail moves
    const swing = () => {
      const push = el.scrollLeft - last;
      last = el.scrollLeft;
      speed += -angle * 0.035 - speed * 0.055 + push * 0.028;
      angle = Math.max(-16, Math.min(16, angle + speed));
      const calm = Math.abs(angle) < 0.04 && Math.abs(speed) < 0.02 && !push;
      el.style.setProperty("--swing", calm ? "0deg" : `${angle.toFixed(2)}deg`);
      frame = calm ? 0 : requestAnimationFrame(swing);
    };
    const onScroll = () => {
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, near = Infinity;
      [...el.children].forEach((c, i) => { const li = c as HTMLElement, d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - mid); if (d < near) { near = d; best = i; } });
      setAt(best);
      if (!still) frame ||= requestAnimationFrame(swing);
    };
    const onSize = () => go(start, false);
    el.addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onSize);
    if (!still) { speed = 1.1; frame = requestAnimationFrame(swing); } // a small swing on arrival
    return () => { cancelAnimationFrame(frame); el.removeEventListener("scroll", onScroll); removeEventListener("resize", onSize); };
  }, [go, start]);

  const now = items[at] ?? items[0];
  if (!now) return null;
  const arrow = "flex size-12 items-center justify-center border border-ink bg-white hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-30";
  return (
    <section aria-roledescription="carousel" aria-label="Featured bags" className="wall relative overflow-hidden">
      <div className="rail" />
      <ul
        ref={track}
        className="swipe cursor-grab items-start px-[calc(50vw-8.5rem)] sm:px-[calc(50vw-9.5rem)] select-none active:cursor-grabbing"
        onPointerDown={(e) => { if (e.pointerType === "mouse" && !e.button) pull.current = { x: e.clientX, left: e.currentTarget.scrollLeft, far: 0 }; }}
        onPointerMove={(e) => {
          const p = pull.current;
          if (!p) return;
          p.far = Math.max(p.far, Math.abs(e.clientX - p.x));
          if (p.far > 5) { e.currentTarget.style.scrollSnapType = "none"; if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId); }
          e.currentTarget.scrollLeft = p.left - (e.clientX - p.x);
        }}
        onPointerUp={(e) => { if (!pull.current) return; const moved = pull.current.far > 5; pull.current = null; if (moved) { e.currentTarget.style.scrollSnapType = ""; go(at); } }}
        onPointerCancel={(e) => { pull.current = null; e.currentTarget.style.scrollSnapType = ""; }}
        onDragStart={(e) => e.preventDefault()}
      >
        {items.map((x, i) => (
          <li key={x.key} aria-hidden={i !== at} className="w-[17rem] shrink-0 snap-center sm:w-[19rem]" onClick={() => i !== at && go(i)}>
            <div className="relative h-[clamp(16rem,42svh,22rem)] lg:h-[clamp(13rem,calc(100svh-20.5rem),30rem)] origin-top" style={{ transform: "rotate(var(--swing, 0deg))" }}>
              <Hook />
              <BagPhoto bag={x.bag} eager={Math.abs(i - start) < 3} sharp move="sway" range={0.45} zoom={1.2} className="pointer-events-none absolute inset-x-0 top-[7%] h-[92%]" photoClass="p-[4%]" />
            </div>
          </li>
        ))}
      </ul>
      <div className="wrap relative flex flex-col items-center pt-4 pb-10 text-center lg:min-h-[13.5rem] lg:pt-2 lg:pb-7">
        <div key={now.key} aria-live="polite" className="said flex flex-col items-center">
          <h1 className="display on-panel text-[2.6rem] leading-none sm:text-6xl lg:text-[clamp(3rem,min(6vw,10svh),5.6rem)]">{now.title}</h1>
          <p className="on-panel mt-2 max-w-xl text-lg">{now.text}</p>
          <Link href={now.link} className="btn btn-main mt-4 px-8">{now.button}</Link>
        </div>
        <div className="mt-6 flex items-center gap-2 lg:absolute lg:right-10 lg:bottom-8 lg:mt-0">
          <button type="button" aria-label="Previous bag" disabled={at === 0} onClick={() => go(at - 1)} className={arrow}><ArrowLeft size={20} /></button>
          <button type="button" aria-label="Next bag" disabled={at === items.length - 1} onClick={() => go(at + 1)} className={arrow}><ArrowRight size={20} /></button>
        </div>
        <p className="on-panel text-sm max-lg:hidden lg:absolute lg:bottom-9 lg:left-10">Slide the rail to see more</p>
      </div>
    </section>
  );
}
