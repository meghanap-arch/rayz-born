"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Rotate3d } from "lucide-react";
import type { Bag3D } from "@/lib/bag3d";

/** Turnable bag. Calls onFail when a photo is not suitable, so the page can show photos instead. */
export function View3D({ front, back, depth, name, onReady, onFail }: { front: string; back?: string; depth: number; name: string; onReady: () => void; onFail: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const bag = useRef<Bag3D | null>(null);
  const cam = useRef({ yaw: -0.75, pitch: 0.08, zoom: 1, speed: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [touched, setTouched] = useState(false);
  const mine = useRef(false); // true once the visitor has turned it
  const calls = useRef({ onReady, onFail });
  calls.current = { onReady, onFail };

  const paint = () => { const c = cam.current; if (canvas.current) bag.current?.draw(canvas.current, c.yaw, c.pitch, c.zoom); };
  const took = () => { mine.current = true; setTouched(true); };

  useEffect(() => {
    let alive = true, frame = 0, start = 0, done = () => {};
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (t: number) => {
      const c = cam.current;
      start ||= t;
      if (!mine.current && !still) c.yaw = -0.75 * Math.cos((t - start) / 1500); // gentle sway until someone takes over
      else if (!drag.current && Math.abs(c.speed) > 0.0005) { c.yaw += c.speed; c.speed *= 0.94; }
      try { if (!document.hidden) paint(); } catch { return calls.current.onFail(); }
      frame = requestAnimationFrame(tick);
    };
    import("@/lib/bag3d")
      .then((m) => { const got = m.getBag({ front, back, depth }); if (alive) done = got.done; else got.done(); return got.bag; })
      .then((b) => {
        if (!alive) return;
        bag.current = b;
        if (still) cam.current.yaw = -0.4;
        calls.current.onReady();
        frame = requestAnimationFrame(tick);
      })
      .catch(() => alive && calls.current.onFail());
    return () => { alive = false; cancelAnimationFrame(frame); bag.current = null; done(); };
  }, [front, back, depth]);

  const zoom = (k: number) => { took(); cam.current.zoom = Math.min(2, Math.max(0.7, cam.current.zoom * k)); };
  const round = "flex size-11 items-center justify-center rounded-full bg-white hover:bg-aqua";
  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvas}
        tabIndex={0}
        role="img"
        aria-label={`3D view of ${name}. Drag, or use the arrow keys, to turn it.`}
        className="size-full cursor-grab touch-pan-y active:cursor-grabbing"
        onPointerDown={(e) => { took(); drag.current = { x: e.clientX, y: e.clientY }; cam.current.speed = 0; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const c = cam.current, dx = (e.clientX - drag.current.x) * 0.011;
          c.yaw += dx;
          c.speed = dx * 0.7;
          if (e.pointerType === "mouse") c.pitch = Math.min(0.7, Math.max(-0.7, c.pitch + (e.clientY - drag.current.y) * 0.008));
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          const c = cam.current;
          const d = ({ ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] } as Record<string, number[]>)[e.key];
          if (!d) return;
          e.preventDefault();
          took();
          c.yaw += d[0];
          c.pitch = Math.min(0.7, Math.max(-0.7, c.pitch + d[1]));
        }}
      />
      <p className={`pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition-opacity ${touched ? "opacity-0" : ""}`}><Rotate3d size={18} /> Drag to turn</p>
      <div className="absolute right-3 bottom-3 flex gap-2">
        <button type="button" className={round} aria-label="Zoom out" onClick={() => zoom(1 / 1.2)}><Minus size={18} /></button>
        <button type="button" className={round} aria-label="Zoom in" onClick={() => zoom(1.2)}><Plus size={18} /></button>
      </div>
    </div>
  );
}
