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
              <Link href={href} onClick={close} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 ${on ? "bg-tape font-semibold text-ink" : "text-soft hover:bg-mist hover:text-ink"}`}>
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
    <div className="paper min-h-dvh lg:grid lg:grid-cols-[6.5rem_minmax(0,1fr)]">
      <aside className="sticky top-0 z-20 hidden h-dvh flex-col overflow-y-auto p-3 pr-0 lg:flex">
        <nav aria-label="Admin" className="flex min-h-full flex-col items-stretch gap-1 rounded-3xl bg-white p-2">
          <Link href="/admin" className="mb-1 flex justify-center"><Logo className="!h-auto w-full rounded-xl" /></Link>
          {links.map(([href, label, Icon]) => {
            const on = href === "/admin" ? path === href : path.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`relative flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold ${on ? "bg-tape" : "text-soft hover:bg-mist hover:text-ink"}`}>
                <Icon size={20} /> {label}
                {badges[href] > 0 && <span className="absolute top-1 right-3 rounded-full bg-ink px-1.5 text-xs font-bold text-white">{badges[href]}</span>}
              </Link>
            );
          })}
          <div className="mt-auto border-t border-line pt-1">
            <Link href="/" className="flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold text-soft hover:bg-mist hover:text-ink"><Store size={20} /> View shop</Link>
            <ActionButton action={logout} className="flex min-h-[3.4rem] w-full flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold text-soft hover:bg-mist hover:text-ink"><LogOut size={20} /> Log out</ActionButton>
          </div>
        </nav>
      </aside>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 lg:hidden">
        <button type="button" aria-label="Open menu" className="icon-btn -ml-2" onClick={() => menu.current?.showModal()}><Menu size={24} /></button>
        <Link href="/admin" className="flex items-center gap-3"><Logo className="h-12" /><span className="font-bold">Admin</span></Link>
      </header>
      <dialog ref={menu} aria-label="Admin menu" onClick={(e) => e.target === menu.current && close()} className="slide-in m-0 h-dvh max-h-none w-[min(19rem,86vw)] max-w-none bg-white">
        <div className="flex min-h-full flex-col p-4">
          <div className="mb-4 flex items-center justify-between"><Logo className="h-12" /><button type="button" aria-label="Close menu" className="icon-btn" onClick={close}><X size={24} /></button></div>
          {nav}
        </div>
      </dialog>
      <main className="min-w-0 px-4 py-6 md:px-8 md:py-8"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div>
  );
}
