"use client";

import Link from "next/link";
import { useState } from "react";
import type { Bag } from "@/config/three-d";
import { BagPhoto } from "./bag-photo";
import { Hook } from "./hook";

/** Category names set large. On a computer, the bag beside the list changes with the name you point at. */
export function CategoryIndex({ cats }: { cats: { slug: string; name: string; text: string; count: number; bag: Bag }[] }) {
  const [at, setAt] = useState(0);
  const now = cats[at];
  return (
    <div className="grid lg:grid-cols-[1.5fr_1fr] lg:gap-16">
      <ul className="border-t border-ink">
        {cats.map((c, i) => (
          <li key={c.slug} className="border-b border-line">
            <Link href={`/shop?category=${c.slug}`} onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} className={`flex items-center gap-4 py-3 transition-[padding] duration-200 lg:py-4 ${i === at ? "lg:pl-6" : "lg:text-soft"}`}>
              <span className="min-w-0 flex-1"><span className="display block text-[1.9rem] leading-tight md:text-5xl xl:text-6xl">{c.name}</span></span>
              <span className="shrink-0 text-soft max-lg:hidden">{c.count} bags</span>
              <span className="wall size-24 shrink-0 lg:hidden"><BagPhoto bag={c.bag} className="size-full" photoClass="p-2" /></span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="wall relative self-stretch max-lg:hidden">
        <div className="rail" />
        <div key={now.slug} className="said absolute inset-x-0 top-[7px] bottom-20">
          <Hook />
          <BagPhoto bag={now.bag} sharp move="sway" zoom={1.16} className="absolute inset-x-4 top-[8%] h-[90%]" photoClass="p-[6%]" />
        </div>
        <p className="absolute inset-x-0 bottom-0 bg-white pt-4 text-soft">{now.text}</p>
      </div>
    </div>
  );
}
