"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye } from "lucide-react";
import { addToCart } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { Stars } from "@/components/ui";
import type { CardProduct } from "@/lib/products";
import { bagOf } from "@/config/three-d";
import { inr } from "@/lib/format";
import { BagPhoto } from "./bag-photo";
import { CompareButton, WishButton } from "./product-actions";
import { QuickView } from "./quick-view";

/** A white card with the bag on the mat, its main facts, and a clear cart button */
export function ProductCard({ p, wished, compared, lowAt }: { p: CardProduct; wished: boolean; compared: boolean; lowAt: number }) {
  const [open, setOpen] = useState(false);
  const href = `/product/${p.slug}`;
  const round = "flex size-10 items-center justify-center rounded-full bg-white/80 text-ink hover:bg-tape";
  const add = "btn w-full bg-ink px-2 text-white hover:bg-tape hover:text-ink";
  const facts = p.specs.filter(([k]) => /material|capacity|laptop size|colour/i.test(k)).slice(0, 2);

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-line bg-white p-2">
      <div className="mat relative overflow-hidden rounded-xl">
        <Link href={href} tabIndex={-1} aria-hidden className="block aspect-square"><BagPhoto bag={bagOf(p)} zoom={1.12} className={`size-full ${p.stock < 1 ? "opacity-45" : ""}`} photoClass="p-[9%]" /></Link>
        {p.stock < 1 && <span className="tag absolute bottom-2 left-2 bg-white">Out of stock</span>}
        {p.discount > 0 && p.stock > 0 && <span className="tag absolute bottom-2 left-2 bg-tape">{p.discount}% off</span>}
        <div className="absolute top-1.5 right-1.5 flex flex-col gap-1">
          <WishButton id={p.id} on={wished} className={round} />
          <button type="button" onClick={() => setOpen(true)} aria-label={`Quick view: ${p.name}`} title="Quick view in 3D" className={round}><Eye size={19} /></button>
          <CompareButton id={p.id} on={compared} className={`${round} max-md:hidden ${compared ? "bg-tape" : ""}`} />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1.5 md:px-2">
        <h3 className="leading-tight font-bold"><Link href={href} className="hover:underline hover:decoration-tape hover:decoration-[3px] hover:underline-offset-4">{p.name}</Link></h3>
        {p.reviews > 0 && <div className="mt-1"><Stars value={p.rating} count={p.reviews} size={14} /></div>}
        {facts.length > 0 && <ul className="mt-1.5 text-sm text-soft">{facts.map(([k, v]) => <li key={k}>{k}: {v}</li>)}</ul>}
        <div className="mt-auto pt-3">
          <p className="mb-2"><span className="price display text-[1.7rem]">{inr(p.price)}</span>{p.mrp > p.price && <s className="ml-2 text-sm text-soft">{inr(p.mrp)}</s>}</p>
          {p.stock > 0 ? (p.variants.length === 1 ? (
            <ActionButton action={() => addToCart(p.variants[0].id, 1)} link={{ href: "/cart", label: "View cart" }} label={`Add to cart: ${p.name}`} className={add}>Add to cart</ActionButton>
          ) : (
            <button type="button" onClick={() => setOpen(true)} aria-label={`Choose options: ${p.name}`} className={add}>Choose options</button>
          )) : <Link href={href} className="btn btn-line w-full">See details</Link>}
        </div>
      </div>
      {open && <QuickView p={p} compared={compared} lowAt={lowAt} panel="mat" onClose={() => setOpen(false)} />}
    </article>
  );
}
