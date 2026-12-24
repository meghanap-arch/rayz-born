"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Eye, Plus, X } from "lucide-react";
import { addToCart } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { Stars } from "@/components/ui";
import type { CardProduct } from "@/lib/products";
import { panelOf } from "@/lib/tint";
import { BuyBox } from "./buy-box";
import { Gallery } from "./gallery";
import { CompareButton, WishButton } from "./product-actions";
import { SwingTag } from "./swing-tag";

export function ProductCard({ p, wished, compared, lowAt }: { p: CardProduct; wished: boolean; compared: boolean; lowAt: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const href = `/product/${p.slug}`;
  const show = () => { setOpen(true); requestAnimationFrame(() => dialog.current?.showModal()); };
  const round = "flex size-10 items-center justify-center rounded-full bg-white/75 text-ink hover:bg-white";
  const add = "absolute right-2 bottom-2 z-10 flex size-11 items-center justify-center rounded-full bg-ink text-white hover:bg-thread md:right-3 md:bottom-3 md:size-12";

  return (
    <article className="group flex h-full flex-col">
      <div className={`${panelOf(p.id)} relative mb-3 overflow-hidden rounded-md`}>
        <Link href={href} tabIndex={-1} aria-hidden className="block aspect-[4/5] pt-[17%]">
          <img src={p.images[0]} alt="" width={400} height={400} loading="lazy" className={`cut size-full object-contain px-[7%] pb-[9%] transition-transform duration-300 group-hover:scale-105 ${p.stock < 1 ? "opacity-45" : ""}`} />
        </Link>
        <SwingTag price={p.price} mrp={p.mrp} discount={p.discount} />
        {p.stock < 1 && <span className="tag absolute bottom-3 left-3 bg-white">Out of stock</span>}
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          <WishButton id={p.id} on={wished} className={round} />
          <button type="button" onClick={show} aria-label={`Quick view: ${p.name}`} title="Quick view in 3D" className={round}><Eye size={19} /></button>
          <CompareButton id={p.id} on={compared} className={`${round} ${compared ? "bg-white" : ""} max-sm:hidden`} />
        </div>
        {p.stock > 0 && (p.variants.length === 1 ? (
          <ActionButton action={() => addToCart(p.variants[0].id, 1)} link={{ href: "/cart", label: "View cart" }} label={`Add to cart: ${p.name}`} className={add}><Plus size={22} /></ActionButton>
        ) : (
          <button type="button" onClick={show} aria-label={`Choose options: ${p.name}`} title="Choose options" className={add}><Plus size={22} /></button>
        ))}
      </div>
      <h3 className="text-[1.05rem] leading-snug font-semibold"><Link href={href} className="hover:underline hover:decoration-thread hover:decoration-[3px] hover:underline-offset-4">{p.name}</Link></h3>
      {p.reviews > 0 && <div className="mt-1"><Stars value={p.rating} count={p.reviews} size={14} /></div>}

      {open && (
        <dialog ref={dialog} aria-label={`Quick view: ${p.name}`} onClose={() => setOpen(false)} onClick={(e) => e.target === dialog.current && dialog.current?.close()} className="max-h-[92dvh] w-[min(56rem,calc(100vw-1.5rem))] overflow-y-auto rounded-md bg-white">
          <div className="grid gap-6 p-4 md:grid-cols-2 md:p-6">
            <Gallery key={p.id} compact images={p.images} name={p.name} slug={p.slug} panel={panelOf(p.id)} />
            <div className="relative">
              <button type="button" onClick={() => dialog.current?.close()} aria-label="Close quick view" className="icon-btn absolute -top-2 -right-2"><X size={22} /></button>
              <h2 className="h3 mb-2 pr-10 text-2xl">{p.name}</h2>
              {p.reviews > 0 && <Stars value={p.rating} count={p.reviews} />}
              <p className="mt-3 mb-5 text-soft">{p.description}</p>
              <BuyBox p={p} lowAt={lowAt} onAdded={() => dialog.current?.close()} />
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <CompareButton id={p.id} on={compared} text className="btn btn-sm hover:bg-mist" />
                <Link href={href} onClick={() => dialog.current?.close()} className="link py-2">See full details</Link>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </article>
  );
}
