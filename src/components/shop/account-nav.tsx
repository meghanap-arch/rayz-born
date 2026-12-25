"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { logout } from "@/app/actions/account";
import { ActionButton } from "@/components/action-button";

export function AccountNav() {
  const path = usePathname();
  const links = [["/account", "Overview"], ["/account/orders", "Orders"], ["/wishlist", "Wishlist"], ["/account/addresses", "Addresses"], ["/account/reviews", "My reviews"], ["/account/profile", "Edit profile"], ["/account/password", "Change password"]];
  return (
    <>
      {path !== "/account" && <Link href={path.split("/").length > 3 ? path.split("/").slice(0, 3).join("/") : "/account"} className="mb-4 inline-flex min-h-11 items-center gap-1 font-semibold lg:hidden"><ChevronLeft size={20} /> Back</Link>}
      <nav aria-label="Account" className="mb-5 hidden flex-wrap items-center gap-2 lg:flex">
        {links.map(([h, l]) => {
          const on = h === "/account" ? path === h : path.startsWith(h);
          return <Link key={h} href={h} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center rounded-full border px-3.5 text-[0.95rem] font-semibold ${on ? "border-ink bg-tape" : "border-line bg-white hover:border-ink"}`}>{l}</Link>;
        })}
        <ActionButton action={logout} className="min-h-11 px-3 font-semibold hover:underline">Log out</ActionButton>
      </nav>
    </>
  );
}
