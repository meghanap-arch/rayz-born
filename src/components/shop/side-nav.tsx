"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

type P = { categories: { name: string; slug: string; image: string }[]; admin: boolean; sale: boolean };

function Links({ categories, admin, sale }: P) {
  const path = usePathname();
  const q = useSearchParams();
  const cat = path === "/shop" ? q.get("category") : null;
  const row = (on: boolean) => `flex min-h-[clamp(2.25rem,6.2svh,2.75rem)] items-center gap-3 rounded-xl px-2 leading-tight font-semibold ${on ? "bg-tape" : "hover:bg-mist"}`;
  return (
    <nav aria-label="Categories">
      <ul className="space-y-0.5">
        {categories.map((c) => (
          <li key={c.slug}><Link href={`/shop?category=${c.slug}`} aria-current={cat === c.slug ? "page" : undefined} className={row(cat === c.slug)}><img src={c.image} alt="" className="plate size-7 shrink-0 rounded-lg object-contain p-0.5" />{c.name}</Link></li>
        ))}
      </ul>
      <ul className="mt-2 border-t border-line pt-2">
        {[["/shop", "All bags", path === "/shop" && !cat && !q.get("sale")], ...(sale ? [["/shop?sale=1", "On sale", path === "/shop" && q.get("sale") === "1"]] : []), ["/bulk-enquiry", "Bulk orders", path === "/bulk-enquiry"], ["/logo-preview", "Your logo on a bag", path === "/logo-preview"], ...(admin ? [["/admin", "Admin panel", false]] : [])].map(([h, l, on]) => (
          <li key={h as string}><Link href={h as string} aria-current={on ? "page" : undefined} className={`${row(!!on)} px-3 !min-h-[clamp(2.1rem,5.6svh,2.5rem)]`}>{l}</Link></li>
        ))}
      </ul>
    </nav>
  );
}
export const SideNav = (p: P) => <Suspense fallback={<div className="h-80" />}><Links {...p} /></Suspense>;
