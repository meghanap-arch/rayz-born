/** Mixes a #rrggbb colour with white. amount 1 keeps the colour, 0 gives white. */
export const mixWhite = (hex: string, amount: number) =>
  [1, 3, 5].map((i) => Math.round(255 + (parseInt(hex.slice(i, i + 2), 16) - 255) * amount).toString(16).padStart(2, "0")).join("");

/** Orange thread used for stitching and the zip pull. Taken from the stitched logo on the bags. */
export const THREAD = "#F2542D";

/** The four panel colours behind the bags, made from the brand colours */
export const panelColours = (ink: string, aqua: string) => [mixWhite(aqua, 1), mixWhite(THREAD, 0.24), mixWhite(ink, 0.18), mixWhite(aqua, 0.36)];

/** Gives each product a steady panel colour */
export const panelOf = (id: number) => `panel-${((id * 7 + (id >> 2)) % 4) + 1}`;
