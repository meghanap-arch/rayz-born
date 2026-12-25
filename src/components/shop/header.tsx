import Link from "next/link";
import { Heart, Search, ShoppingBag, User } from "lucide-react";
import { Logo } from "@/components/logo";
import { getUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { getCategories, getWishlistIds, hasSale } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { MobileMenu } from "./mobile-menu";
import { SideNav } from "./side-nav";

const Badge = ({ n }: { n: number }) =>
  n > 0 ? <span className="absolute top-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-tape px-1 text-xs font-bold text-ink">{n}</span> : null;

/** A bar along the top on phones and tablets, a full menu down the side on computers */
export async function Header() {
  const [s, user, cart, wish, cats, sale] = await Promise.all([getSettings(), getUser(), getCart(), getWishlistIds(), getCategories(), hasSale()]);
  const categories = cats.map((c) => ({ name: c.name, slug: c.slug, image: c.image || "/images/placeholder.svg" }));
  const icons = (
    <>
      <Link href="/wishlist" className="icon-btn relative" aria-label={`Wishlist, ${wish.length} items`}><Heart size={22} /><Badge n={wish.length} /></Link>
      <Link href="/cart" className="icon-btn relative" aria-label={`Cart, ${cart.count} items`}><ShoppingBag size={22} /><Badge n={cart.count} /></Link>
    </>
  );
  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-white px-4 lg:hidden">
        <MobileMenu sale={sale} categories={categories} user={user && { name: user.name, admin: user.role === "ADMIN" }} />
        <Link href="/" aria-label={`${s.brandName} home`}><Logo className="h-14" /></Link>
        <div className="ml-auto flex"><Link href="/search" className="icon-btn" aria-label="Search"><Search size={22} /></Link>{icons}</div>
      </header>
      <header className="sticky top-0 z-30 hidden h-dvh flex-col overflow-y-auto [scrollbar-width:thin] border-r border-line bg-white px-4 pt-3 lg:flex">
        <Link href="/" aria-label={`${s.brandName} home`} className="mb-3 self-center"><Logo className="h-[clamp(3.5rem,11svh,6rem)]" /></Link>
        <form action="/shop" role="search" className="relative mb-3">
          <Search size={18} className="pointer-events-none absolute top-3.5 left-3 text-soft" />
          <input name="q" type="search" aria-label="Search products" placeholder="Search products" className="input pl-10" />
        </form>
        <SideNav sale={sale} categories={categories} admin={user?.role === "ADMIN"} />
        <div className="sticky bottom-0 mt-auto flex shrink-0 items-center gap-1 border-t border-line bg-white py-2">
          <Link href={user ? "/account" : "/login"} className="btn btn-sm mr-auto min-w-0 px-2.5 hover:bg-mist"><User size={20} /> <span className="max-w-24 truncate">{user ? user.name.split(" ")[0] : "Log in"}</span></Link>
          {icons}
        </div>
      </header>
    </>
  );
}
