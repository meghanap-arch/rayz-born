"use client";

import { useRef, useState } from "react";
import { Rotate3d } from "lucide-react";
import { HAS_BACK_PHOTO, thicknessOf } from "@/config/three-d";
import { View3D } from "./view-3d";

/** Opens in 3D when the photo allows it. The real photos are one tap away. */
export function Gallery({ images, name, slug, panel, compact }: { images: string[]; name: string; slug: string; panel: string; compact?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [solid, setSolid] = useState(true); // 3D chosen
  const [state, setState] = useState<"loading" | "ready" | "none">("loading");
  const three = solid && state !== "none";
  const box = compact ? "size-14" : "size-16 md:size-20";
  const photo = (i: number) => {
    setSolid(false);
    setState((s) => (s === "none" ? s : "loading"));
    requestAnimationFrame(() => track.current?.scrollTo({ left: i * track.current.clientWidth }));
  };
  return (
    <div className={`min-w-0 ${compact ? "mx-auto w-full max-md:max-w-80" : ""}`}>
      <div className={`${panel} relative overflow-hidden rounded-2xl`}>
        <div ref={track} tabIndex={three ? -1 : 0} aria-label={`${name} photos`} role="group" className={`swipe scroll-smooth transition-opacity duration-300 ${three && state === "ready" ? "invisible opacity-0" : ""}`} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {images.map((src, i) => <img key={src} src={src} alt={`${name}, photo ${i + 1} of ${images.length}`} width={800} height={800} draggable={false} className={`cut aspect-square w-full shrink-0 snap-start object-contain ${compact ? "p-5" : "p-6 lg:max-h-[58svh]"}`} />)}
        </div>
        {three && <View3D depth={thicknessOf(slug)} front={images[0]} back={HAS_BACK_PHOTO.has(slug) ? images[1] : undefined} name={name} onReady={() => setState("ready")} onFail={() => setState("none")} />}
      </div>
      <div className={`mt-3 flex flex-wrap gap-3 ${compact ? "" : "justify-center"}`}>
        {state !== "none" && (
          <button type="button" aria-pressed={three} onClick={() => { if (!solid) { setState("loading"); setSolid(true); } }} className={`flex ${box} flex-col items-center justify-center rounded-xl border-2 text-sm font-bold ${three ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"}`}><Rotate3d size={22} /> 3D</button>
        )}
        {images.map((src, i) => (
          <button key={src} type="button" aria-label={`Show photo ${i + 1}`} aria-current={!three && i === at} onClick={() => photo(i)} className={`${panel || "bg-white"} ${box} overflow-hidden rounded-xl border-2 ${!three && i === at ? "border-ink" : "border-transparent hover:border-aqua"}`}><img src={src} alt="" className="cut size-full object-contain p-1" /></button>
        ))}
      </div>
      {three && !compact && <p className="hint text-center !text-ink">The 3D view is made from our photos, so small details can differ from the real bag.</p>}
    </div>
  );
}
