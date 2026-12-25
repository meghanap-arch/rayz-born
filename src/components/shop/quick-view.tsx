"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Stars } from "@/components/ui";
import type { CardProduct } from "@/lib/products";
import { BuyBox } from "./buy-box";
import { Gallery } from "./gallery";
import { CompareButton } from "./product-actions";

/** Opens as soon as it is shown. The parent removes it in `onClose`. */
export function QuickView({ p, compared, lowAt, panel, onClose }: { p: CardProduct; compared: boolean; lowAt: number; panel: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);
  return (
    <dialog ref={dialog} aria-label={`Quick view: ${p.name}`} onClose={onClose} onClick={(e) => e.target === dialog.current && close()} className="max-h-[92dvh] w-[min(56rem,calc(100vw-1.5rem))] overflow-y-auto rounded-none bg-white">
      <div className="grid gap-6 p-4 md:grid-cols-2 md:p-6">
        <Gallery compact images={p.images} name={p.name} slug={p.slug} panel={panel} />
        <div className="relative">
          <button type="button" onClick={close} aria-label="Close quick view" className="icon-btn absolute -top-2 -right-2"><X size={22} /></button>
          <h2 className="h3 mb-2 pr-10 text-2xl">{p.name}</h2>
          {p.reviews > 0 && <Stars value={p.rating} count={p.reviews} />}
          <p className="mt-3 mb-5 text-soft">{p.description}</p>
          <BuyBox p={p} lowAt={lowAt} onAdded={close} />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <CompareButton id={p.id} on={compared} text className="btn btn-sm hover:bg-mist" />
            <Link href={`/product/${p.slug}`} onClick={close} className="link py-2">See full details</Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
