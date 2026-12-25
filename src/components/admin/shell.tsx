"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { FolderTree, Home, LayoutDashboard, LogOut, Mail, Menu, Package, Palette, ShoppingCart, Store, Ticket, Users, X } from "lucide-react";
import { logout } from "@/app/actions/account";
import { ActionButton } from "@/components/action-button";
import { Logo } from "@/components/logo";

const links = [
  ["/admin", "Dashboard", LayoutDashboard], ["/admin/orders", "Orders", ShoppingCart], ["/admin/products", "Products", Package], ["/admin/categories", "Categories", FolderTree],
  ["/admin/coupons", "Coupons", Ticket], ["/admin/homepage", "Homepage", Home], ["/admin/enquiries", "Enquiries", Mail], ["/admin/users", "Users", Users], ["/admin/settings", "Settings", Palette],
] as const;

export function AdminShell({ children, badges }: { children: React.ReactNode; badges: Record<string, number> }) {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col">
      <ul className="space-y-1">
        {links.map(([href, label, Icon]) => {
          const on = href === "/admin" ? path === href : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} onClick={close} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-none px-3 ${on ? "bg-aqua font-semibold text-ink" : "text-soft hover:bg-mist hover:text-ink"}`}>
                <Icon size={19} /> <span className="flex-1">{label}</span>
                {badges[href] > 0 && <span className={`rounded-full px-2 text-sm font-bold ${on ? "bg-ink text-white" : "bg-aqua text-ink"}`}>{badges[href]}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto space-y-1 border-t border-line pt-3">
        <Link href="/" className="flex min-h-11 items-center gap-3 px-3 text-soft hover:text-ink"><Store size={19} /> View shop</Link>
        <ActionButton action={logout} className="flex min-h-11 w-full items-center gap-3 px-3 text-soft hover:text-ink"><LogOut size={19} /> Log out</ActionButton>
      </div>
    </nav>
  );
  return (
    <div className="min-h-dvh bg-[#f4f6f8]">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-3 px-4 md:px-8">
          <button type="button" aria-label="Open menu" className="icon-btn -ml-2 xl:hidden" onClick={() => menu.current?.showModal()}><Menu size={24} /></button>
          <Link href="/admin" className="flex items-center gap-3"><Logo className="h-12" /><span className="font-semibold">Admin</span></Link>
          <nav aria-label="Admin" className="ml-3 hidden flex-1 xl:block">
            <ul className="flex">
              {links.map(([href, label]) => {
                const on = href === "/admin" ? path === href : path.startsWith(href);
                return <li key={href}><Link href={href} aria-current={on ? "page" : undefined} className={`flex h-16 items-center gap-1.5 border-b-[3px] px-2.5 text-[0.95rem] ${on ? "border-ink font-semibold" : "border-transparent text-soft hover:text-ink"}`}>{label}{badges[href] > 0 && <span className="rounded-full bg-aqua px-1.5 text-xs font-bold text-ink">{badges[href]}</span>}</Link></li>;
              })}
            </ul>
          </nav>
          <Link href="/" className="btn btn-sm ml-auto whitespace-nowrap hover:bg-mist"><Store size={18} /> View shop</Link>
          <ActionButton action={logout} className="btn btn-sm whitespace-nowrap hover:bg-mist max-xl:hidden"><LogOut size={18} /> Log out</ActionButton>
        </div>
      </header>
      <dialog ref={menu} aria-label="Admin menu" onClick={(e) => e.target === menu.current && close()} className="slide-in m-0 h-dvh max-h-none w-[min(19rem,86vw)] max-w-none bg-white">
        <div className="flex min-h-full flex-col p-4">
          <div className="mb-4 flex items-center justify-between"><Logo className="h-12" /><button type="button" aria-label="Close menu" className="icon-btn" onClick={close}><X size={24} /></button></div>
          {nav}
        </div>
      </dialog>
      <main className="min-w-0 px-4 py-6 md:px-8 md:py-10"><div className="mx-auto max-w-[84rem]">{children}</div></main>
    </div>
  );
}
