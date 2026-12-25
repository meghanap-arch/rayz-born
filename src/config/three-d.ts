/** How thick a bag is in the 3D view, compared with its width. Flat things are thinner. */
export const thicknessOf = (slug: string) => (/sleeve/.test(slug) ? 0.03 : /tote|dori|folder/.test(slug) ? 0.06 : /messenger|sling|waist|pencil|toiletry/.test(slug) ? 0.11 : 0.17);

// Products whose SECOND photo shows the back of the bag. The 3D view uses it for the back.
// Other bags get a plain back in the same colour.
export const HAS_BACK_PHOTO = new Set([
  "laptop-backpack-bag-red-and-blue", "laptop-backpack-casual-travel-bag", "stylish-backpack-laptop-bag", "laptop-backpack-bag-black",
  "laptop-backpack-bag-blue", "student-abacus-bag", "school-bag-for-boys-blue-and-orange",
]);

/** Products whose photo background is not plain, so they stay as photos. They are left off the opening rail. */
export const PHOTO_ONLY = new Set(["round-lunch-box-bag", "dori-backpack-bag-blue", "laptop-bag-backpack-for-men-and-women"]);

export type Bag = { src: string; back?: string; depth: number };
/** What the 3D view needs to know about a product */
export const bagOf = (p: { slug: string; images: string[] }): Bag => ({ src: p.images[0], back: HAS_BACK_PHOTO.has(p.slug) ? p.images[1] : undefined, depth: thicknessOf(p.slug) });
