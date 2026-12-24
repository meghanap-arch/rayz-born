/** How thick a bag is in the 3D view, compared with its width. Flat things are thinner. */
export const thicknessOf = (slug: string) => (/sleeve/.test(slug) ? 0.03 : /tote|dori|folder/.test(slug) ? 0.06 : /messenger|sling|waist|pencil|toiletry/.test(slug) ? 0.11 : 0.17);

// Products whose SECOND photo shows the back of the bag. The 3D view uses it for the back.
// Other bags get a plain back in the same colour.
export const HAS_BACK_PHOTO = new Set([
  "laptop-backpack-bag-red-and-blue", "laptop-backpack-casual-travel-bag", "stylish-backpack-laptop-bag", "laptop-backpack-bag-black",
  "laptop-backpack-bag-blue", "student-abacus-bag", "school-bag-for-boys-blue-and-orange",
]);
