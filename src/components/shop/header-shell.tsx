"use client";

import { useEffect, useRef } from "react";

/** On large screens the header slides away while you scroll down and returns when you scroll up, so it never covers what you are reading */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let was = scrollY;
    const set = (hide: boolean) => { el.dataset.away = hide ? "1" : ""; };
    const onScroll = () => {
      const y = scrollY;
      if (Math.abs(y - was) < 6) return;
      set(y > was && y > 40 && !el.contains(document.activeElement?.matches(":focus-visible") ? document.activeElement : null));
      was = y;
    };
    const onFocus = () => set(false);
    addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("focusin", onFocus);
    return () => { removeEventListener("scroll", onScroll); el.removeEventListener("focusin", onFocus); };
  }, []);
  return <header ref={ref} className="sticky top-0 z-30 border-b border-line bg-white transition-transform duration-200 lg:data-[away='1']:-translate-y-full">{children}</header>;
}
