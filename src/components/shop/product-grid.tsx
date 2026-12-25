import { getCompareIds, getWishlistIds, type CardProduct } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { ProductCard } from "./product-card";

/** Rows of bags, each row hanging from its own rail. `row`: a swipeable rail on phones that becomes a grid on larger screens */
export async function ProductGrid({ products, row, cols = "lg:grid-cols-4" }: { products: CardProduct[]; row?: boolean; cols?: string }) {
  const [wish, compare, s] = await Promise.all([getWishlistIds(), getCompareIds(), getSettings()]);
  return (
    <ul className={row ? `swipe -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:gap-y-12 lg:overflow-visible lg:px-0 ${cols}` : `grid grid-cols-2 gap-y-10 md:grid-cols-3 lg:gap-y-14 ${cols}`}>
      {products.map((p) => (
        <li key={p.id} className={`flex flex-col ${row ? "w-[66%] shrink-0 snap-center min-[480px]:w-[44%] md:w-[31%] lg:w-auto" : "min-w-0"}`}>
          <span aria-hidden className="rail block shrink-0" />
          <div className="flex-1 border-line [li+li>&]:border-l"><ProductCard p={p} wished={wish.includes(p.id)} compared={compare.includes(p.id)} lowAt={Number(s.lowStockAt)} /></div>
        </li>
      ))}
    </ul>
  );
}
