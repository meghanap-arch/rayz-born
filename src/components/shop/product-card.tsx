"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, Plus } from "lucide-react";
import { addToCart } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { Stars } from "@/components/ui";
import type { CardProduct } from "@/lib/products";
import { bagOf } from "@/config/three-d";
import { inr } from "@/lib/format";
import { BagPhoto } from "./bag-photo";
import { Hook } from "./hook";
import { CompareButton, WishButton } from "./product-actions";
import { QuickView } from "./quick-view";

/** One bag on the rail. The rail itself is drawn by ProductGrid. */
export function ProductCard({ p, wished, compared, lowAt }: { p: CardProduct; wished: boolean; compared: boolean; lowAt: number }) {
  const [open, setOpen] = useState(false);
  const href = `/product/${p.slug}`;
  const round = "flex size-10 items-center justify-center bg-white text-ink hover:bg-aqua";
  const add = "flex min-h-11 items-center gap-1 text-[0.95rem] font-semibold underline decoration-aqua decoration-[3px] underline-offset-4 hover:decoration-ink";

  return (
    <article className="group relative flex h-full flex-col">
      <div className="wall relative">
        <Link href={href} tabIndex={-1} aria-hidden className="relative block aspect-[4/5] overflow-hidden">
          <span className="hang absolute inset-0 block">
            <Hook />
            <BagPhoto bag={bagOf(p)} zoom={1.12} className={`absolute inset-x-0 top-[9%] h-[84%] ${p.stock < 1 ? "opacity-45" : ""}`} photoClass="p-[7%]" />
          </span>
        </Link>
        {p.stock < 1 && <span className="tag absolute bottom-3 left-3 bg-white">Out of stock</span>}
        {p.discount > 0 && p.stock > 0 && <span className="tag absolute bottom-3 left-3 bg-aqua">{p.discount}% off</span>}
        <div className="absolute right-0 bottom-0 flex">
          <WishButton id={p.id} on={wished} className={round} />
          <button type="button" onClick={() => setOpen(true)} aria-label={`Quick view: ${p.name}`} title="Quick view in 3D" className={round}><Eye size={19} /></button>
          <CompareButton id={p.id} on={compared} className={`${round} max-md:hidden ${compared ? "bg-aqua" : ""}`} />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3 md:px-4">
        <h3 className="leading-snug font-medium"><Link href={href} className="hover:underline hover:underline-offset-4">{p.name}</Link></h3>
        {p.reviews > 0 && <div className="mt-1"><Stars value={p.rating} count={p.reviews} size={14} /></div>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3">
          <p className="py-2 text-lg"><span className="price">{inr(p.price)}</span>{p.mrp > p.price && <s className="ml-2 text-sm text-soft">{inr(p.mrp)}</s>}</p>
          {p.stock > 0 && (p.variants.length === 1 ? (
            <ActionButton action={() => addToCart(p.variants[0].id, 1)} link={{ href: "/cart", label: "View cart" }} label={`Add to cart: ${p.name}`} className={add}><Plus size={17} /> Add</ActionButton>
          ) : (
            <button type="button" onClick={() => setOpen(true)} aria-label={`Choose options: ${p.name}`} className={add}>Choose</button>
          ))}
        </div>
      </div>
      {open && <QuickView p={p} compared={compared} lowAt={lowAt} panel="wall" onClose={() => setOpen(false)} />}
    </article>
  );
}
