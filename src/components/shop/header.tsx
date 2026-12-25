import Link from "next/link";
import { ChevronDown, Heart, Search, ShoppingBag, User } from "lucide-react";
import { Logo } from "@/components/logo";
import { getUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { getCategories, getWishlistIds, hasSale } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { MobileMenu } from "./mobile-menu";

const Badge = ({ n }: { n: number }) =>
  n > 0 ? <span className="absolute top-0.5 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-aqua px-1 text-xs font-bold text-ink">{n}</span> : null;

export async function Header() {
  const [s, user, cart, wish, cats, sale] = await Promise.all([getSettings(), getUser(), getCart(), getWishlistIds(), getCategories(), hasSale()]);
  const categories = cats.map((c) => ({ name: c.name, slug: c.slug }));
  const top = "flex min-h-11 items-center gap-1 font-medium underline-offset-8 hover:underline";
  return (
    <>
      <header className="sticky top-0 z-30 bg-white">
        <div className="wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:h-24">
          <div className="flex items-center">
            <MobileMenu sale={sale} categories={categories} user={user && { name: user.name, admin: user.role === "ADMIN" }} />
            <nav aria-label="Main menu" className="hidden items-center gap-7 lg:flex">
              {/* opens on hover, on click and with the keyboard */}
              <div className="group/menu relative">
                <Link href="/shop" className={top}>Shop <ChevronDown size={16} /></Link>
                <ul className="invisible absolute top-full -left-5 w-72 border border-line bg-white py-3 opacity-0 transition-opacity group-focus-within/menu:visible group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:opacity-100">
                  {[{ name: "Shop all", href: "/shop" }, ...categories.map((c) => ({ name: c.name, href: `/shop?category=${c.slug}` })), ...(sale ? [{ name: "On sale", href: "/shop?sale=1" }] : [])].map((c) => (
                    <li key={c.href}><Link href={c.href} className="flex min-h-11 items-center px-5 hover:bg-mist">{c.name}</Link></li>
                  ))}
                </ul>
              </div>
              <Link href="/bulk-enquiry" className={top}>Bulk orders</Link>
              <Link href="/about" className={top}>About</Link>
              {user?.role === "ADMIN" && <Link href="/admin" className={top}>Admin panel</Link>}
            </nav>
          </div>
          <Link href="/" aria-label={`${s.brandName} home`}><Logo className="h-14 lg:h-20" /></Link>
          <div className="flex items-center justify-end lg:gap-1">
            <Link href="/search" className="icon-btn max-sm:hidden" aria-label="Search"><Search size={22} /></Link>
            <Link href="/wishlist" className="icon-btn relative" aria-label={`Wishlist, ${wish.length} items`}><Heart size={22} /><Badge n={wish.length} /></Link>
            <Link href="/cart" className="icon-btn relative" aria-label={`Cart, ${cart.count} items`}><ShoppingBag size={22} /><Badge n={cart.count} /></Link>
            <Link href={user ? "/account" : "/login"} className="btn btn-sm ml-1 hidden hover:bg-mist lg:inline-flex"><User size={20} /> <span className="max-w-32 truncate">{user ? user.name.split(" ")[0] : "Log in"}</span></Link>
          </div>
        </div>
      </header>
    </>
  );
}
