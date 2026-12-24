"use client";

import { useEffect, useRef, useState } from "react";
import type { Bag } from "@/config/three-d";
import type { Bag3D } from "@/lib/bag3d";

// One clock for every bag on the page
const moving = new Set<(t: number) => void>();
let clock = 0, last = 0, slow = 0;
const beat = (t: number) => {
  clock = moving.size ? requestAnimationFrame(beat) : 0;
  if (document.hidden || t - last < 30) return; // about 30 pictures a second is plenty
  last = t;
  const start = performance.now();
  moving.forEach((f) => f(t));
  slow = performance.now() - start > 24 ? slow + 1 : Math.max(0, slow - 1);
};
const join = (f: (t: number) => void) => { moving.add(f); clock ||= requestAnimationFrame(beat); return () => { moving.delete(f); }; };
const tooSlow = () => slow > 20; // weak device: bags stand still unless someone turns them

/**
 * A product photo that becomes a 3D bag. Shows the plain photo first, and keeps it if 3D is not possible.
 * `move="scroll"` turns the bag as the page scrolls, `"sway"` keeps it turning gently.
 * It can always be dragged round with a mouse. `touch` allows that with a finger too (leave it off inside swipe rows).
 * `sharp` uses the full size photo, for bags shown large.
 */
export function BagPhoto({ bag, alt = "", className = "", photoClass = "", move = "scroll", range = 0.75, zoom = 1.14, touch, plain, eager, sharp }: {
  bag: Bag; alt?: string; className?: string; photoClass?: string; move?: "scroll" | "sway"; range?: number; zoom?: number; touch?: boolean; plain?: boolean; eager?: boolean; sharp?: boolean;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cam = useRef({ yaw: 0, own: 0, speed: 0, over: 0 });
  const drag = useRef<{ x: number; far: number } | null>(null);
  const dragged = useRef(false);
  const [ready, setReady] = useState(false);
  const { src, back, depth } = bag;

  useEffect(() => {
    setReady(false);
    const el = box.current!, cv = canvas.current!;
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saver || /\.svg($|\?)/.test(src)) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alive = true, asked = false, seen = false, b: Bag3D | null = null, leave = () => {}, done = () => {}, drawn = "";
    const phase = (src.length * 7 + src.charCodeAt(src.length - 9)) % 6;
    const tick = (t: number) => {
      const c = cam.current, r = cv.getBoundingClientRect();
      let goal = -0.42;
      const calm = still || tooSlow();
      if (c.over && !calm) goal = -range * Math.cos((t - c.over) / 700);
      else if (move === "sway" && !calm) goal = -range * Math.cos(t / 1700 + phase);
      else if (!calm) goal = range * (1.1 * ((r.top + r.height / 2) / innerHeight - 0.5) + 0.7 * ((r.left + r.width / 2) / innerWidth - 0.5)) * 1.3 - 0.12;
      if (!drag.current && Math.abs(c.speed) > 0.0005) { c.own += c.speed; c.speed *= 0.9; }
      c.yaw += (goal - c.yaw) * (calm ? 1 : 0.14);
      const now = `${(c.yaw + c.own).toFixed(3)} ${cv.clientWidth} ${cv.clientHeight}`;
      if (now === drawn) return;
      drawn = now;
      try { b!.draw(cv, c.yaw + c.own, 0.07, zoom); } catch { leave(); setReady(false); }
    };
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !asked) {
        asked = true;
        import("@/lib/bag3d")
          .then((m) => { const got = m.getBag({ front: src, back, depth, small: true, sharp }); if (alive) done = got.done; else got.done(); return got.bag; })
          .then((x) => { if (!alive) return; b = x; drawn = ""; cam.current.yaw = 0; tick(performance.now()); setReady(true); if (seen) leave = join(tick); })
          .catch(() => {}); // the photo stays
      } else if (b) { leave(); if (seen) { drawn = ""; leave = join(tick); } }
    }, { rootMargin: "120px" });
    watch.observe(el);
    return () => { alive = false; watch.disconnect(); leave(); done(); };
  }, [src, back, depth, move, range, zoom, sharp]);

  return (
    <span
      ref={box}
      data-3d={ready ? "on" : "off"}
      className={`block select-none ${/\babsolute\b/.test(className) ? "" : "relative"} ${ready ? "cursor-grab active:cursor-grabbing" : ""} ${touch ? "touch-pan-y" : ""} ${className}`}
      onDragStart={(e) => e.preventDefault()}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") cam.current.over = performance.now(); }}
      onPointerLeave={() => { cam.current.over = 0; }}
      onPointerDown={(e) => {
        dragged.current = false;
        if (!ready || (e.pointerType !== "mouse" && !touch) || e.button) return;
        drag.current = { x: e.clientX, far: 0 };
        cam.current.speed = 0;
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        d.x = e.clientX;
        d.far += Math.abs(dx);
        if (d.far > 6 && !dragged.current) { dragged.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
        cam.current.own += dx * 0.012;
        cam.current.speed = dx * 0.006;
      }}
      onPointerUp={() => { drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
      onClickCapture={(e) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); dragged.current = false; } }} // turning a bag does not open it
    >
      <img src={src} alt={alt} loading={eager ? undefined : "lazy"} draggable={false} className={`${plain ? "" : "cut"} size-full object-contain transition-opacity duration-300 ${photoClass} ${ready ? "opacity-0" : ""}`} />
      <canvas ref={canvas} aria-hidden className={`pointer-events-none absolute inset-0 size-full transition-opacity duration-300 ${ready ? "" : "opacity-0"}`} />
    </span>
  );
}
