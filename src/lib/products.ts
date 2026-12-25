import { cookies } from "next/headers";
import { cache } from "react";
import { MAX_COMPARE, NEW_FOR_DAYS } from "@/config/site";
import { bagOf, type Bag } from "@/config/three-d";
import type { Category, Prisma, Product, Variant } from "@/generated/prisma/client";
import { getUser } from "./auth";
import { db } from "./db";
import { parseImages, salePrice } from "./format";

export const cardInclude = { category: true, variants: { orderBy: [{ sort: "asc" }, { id: "asc" }] } } satisfies Prisma.ProductInclude;

/** Turns "Material: Nylon" lines into pairs. A line without a colon has an empty name. */
export const specsOf = (details: string) => details.split("\n").map((d) => d.trim()).filter(Boolean).map((d): [string, string] => { const i = d.indexOf(":"); return i < 0 ? ["", d] : [d.slice(0, i).trim(), d.slice(i + 1).trim()]; });

/** Plain product data that is safe to send to the browser */
export function toCard(p: Product & { category: Category; variants: Variant[] }) {
  const images = parseImages(p.images);
  return {
    id: p.id, slug: p.slug, name: p.name, description: p.description,
    specs: specsOf(p.details),
    category: p.category.name, categorySlug: p.category.slug,
    images: images.length ? images : ["/images/placeholder.svg"],
    mrp: p.mrp, price: p.price, discount: p.discount, optionLabel: p.optionLabel,
    rating: p.ratingAvg, reviews: p.ratingCount,
    isNew: Date.now() - +p.createdAt < NEW_FOR_DAYS * 864e5,
    stock: p.variants.reduce((t, v) => t + v.stock, 0),
    variants: p.variants.map((v) => ({
      id: v.id, name: v.name, stock: v.stock, mrp: p.mrp + v.priceDelta, price: salePrice(p.mrp + v.priceDelta, p.discount),
    })),
  };
}
export type CardProduct = ReturnType<typeof toCard>;

export const getWishlistIds = cache(async () => {
  const user = await getUser();
  if (!user) return [];
  return (await db.wishlistItem.findMany({ where: { userId: user.id, product: { active: true } } })).map((w) => w.productId);
});

export const getCompareIds = cache(async () => {
  const raw = (await cookies()).get("rb_compare")?.value ?? "";
  return [...new Set(raw.split(".").map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, MAX_COMPARE);
});

export const getCategories = cache(() =>
  db.category.findMany({ orderBy: [{ sort: "asc" }, { name: "asc" }], include: { _count: { select: { products: { where: { active: true } } } } } }),
);

export async function refreshRating(productId: number) {
  const a = await db.review.aggregate({ where: { productId }, _avg: { rating: true }, _count: true });
  await db.product.update({ where: { id: productId }, data: { ratingAvg: a._avg.rating ?? 0, ratingCount: a._count } });
}

/** The "On sale" links show only when something is discounted */
export const hasSale = cache(async () => (await db.product.count({ where: { active: true, discount: { gt: 0 } } })) > 0);

/** Products this visitor opened lately, newest first (saved in a cookie by TrackView) */
export const getRecent = async (exceptId?: number) => {
  const raw = (await cookies()).get("rb_recent")?.value ?? "";
  const ids = [...new Set(raw.split(".").map(Number).filter((n) => Number.isInteger(n) && n > 0 && n !== exceptId))].slice(0, 4);
  if (!ids.length) return [];
  const rows = await db.product.findMany({ where: { id: { in: ids }, active: true }, include: cardInclude });
  return ids.flatMap((id) => rows.filter((r) => r.id === id)).map(toCard);
};

/** Bags that can carry a printed or embroidered logo, for the logo preview */
export const getLogoBags = cache(async () => {
  const rows = await db.product.findMany({
    where: { active: true, OR: [{ details: { contains: "logo" } }, { details: { contains: "embroidery" } }] },
    select: { slug: true, name: true, images: true }, orderBy: { id: "asc" }, take: 20,
  });
  return rows.map((r) => ({ slug: r.slug, name: r.name, image: parseImages(r.images)[0] ?? "/images/placeholder.svg" }));
});

/** Litres from a detail line such as "Capacity: 20 to 30 L". Uses the smaller number. */
export const litresOf = (details: string) => Number(/capacity:\s*(?:up to\s*)?(\d+)(?:\s*(?:to|-)\s*\d+)?\s*l\b/i.exec(details)?.[1] ?? 0);

/** Category and banner pictures are usually product photos. This finds the product, so the 3D view knows its shape. */
export const getBagFor = cache(async (image: string): Promise<Bag> => {
  const p = image && (await db.product.findFirst({ where: { images: { contains: image } }, select: { slug: true, images: true } }));
  const known = p ? bagOf({ slug: p.slug, images: parseImages(p.images) }) : null;
  return known?.src === image ? known : { src: image || "/images/placeholder.svg", depth: known?.depth ?? 0.17 };
});

/** Details of the product shown in a banner, for the labels around it */
export const getSpecsFor = cache(async (image: string) => {
  const p = image && (await db.product.findFirst({ where: { images: { contains: image } }, select: { details: true } }));
  return p ? specsOf(p.details) : [];
});
