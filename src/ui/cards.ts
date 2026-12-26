/** How many cards stand beside each other, and how large they are: few are large, many are small. Pure numbers in CSS pixels, so it can be tested without a page. */
import { useLayoutEffect, useRef, useState } from "react";

/** No card is smaller than a finger, no two are closer, and more than CALM of them on one page are too many to look at. */
export const LEAST = 64, GAP = 8, CALM = 28;
/** Of several pages none but the last has fewer, where that many fit. */
const FULL = 24;
export type Sheet = { cols: number; /** Width of one card. */ size: number; gap: number; /** Cards on each page. */ each: number; pages: number };

/** The largest cards of the shape `ratio` (width to height) for `n` things in a field of w x h. Empty places count against a way, so that no card stands alone in the last row. None is smaller than `least`, as long as there is a way. */
export function largest(n: number, w: number, h: number, ratio: number, most: number, gap = GAP, least = 0): { cols: number; size: number } {
  let best = { cols: 1, size: 0, worth: -1 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols), size = Math.floor(Math.min(most, (w - gap * (cols - 1)) / cols, ((h - gap * (rows - 1)) / rows) * ratio)), worth = size < least ? 0 : size * (n / (cols * rows)) ** 1.3; if (worth > best.worth) best = { cols, size, worth };
  }
  return best;
}
/** The map: `n` rooms as large as the field allows, and the closed door behind them if there is `more`. The door takes a place that is empty anyway, or a strip as broad as `door` beside or below the rooms, whichever leaves them larger. */
export function mapFor(n: number, more: boolean, w: number, h: number, ratio: number, most: number, gap: number, door: number): { cols: number; size: number; door: "none" | "cell" | "side" | "below" } {
  let best = { cols: 1, size: 0, door: "none" as "none" | "cell" | "side" | "below" };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols), wide = (fw: number, fh: number): number => Math.floor(Math.min(most, (fw - gap * (cols - 1)) / cols, ((fh - gap * (rows - 1)) / rows) * ratio));
    for (const [kind, size] of (!more ? [["none", wide(w, h)]] : n % cols ? [["cell", wide(w, h)]] : [["side", wide(w - door - gap, h)], ["below", wide(w, h - door - gap)]]) as [typeof best.door, number][]) if (size > best.size) best = { cols, size, door: kind };
  }
  return best;
}
/** Round cards for `n` heroes. They fill one page as long as they are large enough, and then pages. */
export function sheetFor(n: number, w: number, h: number, most: number): Sheet {
  const fits = Math.max(1, Math.floor((w + GAP) / (LEAST + GAP))) * Math.max(1, Math.floor((h + GAP) / (LEAST + GAP))), cap = Math.min(CALM, fits), alike = Math.ceil(n / Math.ceil(n / cap)), each = n <= cap ? n : Math.max(alike, Math.min(FULL, cap)), pages = Math.ceil(n / each);
  const { cols, size } = largest(each, w, h, 1, most, GAP, LEAST), rows = Math.ceil(each / cols), room = Math.floor(Math.min((w - cols * size) / Math.max(1, cols - 1), (h - rows * size) / Math.max(1, rows - 1)));
  return { cols, size, gap: Math.max(GAP, Math.min(Math.round(size * 0.1), room)), each, pages };
}

/** The size of the element that this goes on, again whenever it changes. Null in the first moment. */
export function useField(): [React.RefObject<HTMLDivElement | null>, { w: number; h: number } | null] {
  const el = useRef<HTMLDivElement>(null), [field, set] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => { const look = () => set((was) => { const w = el.current!.offsetWidth, h = el.current!.offsetHeight; return was && was.w === w && was.h === h ? was : { w, h }; }), eye = new ResizeObserver(look); look(); eye.observe(el.current!); return () => eye.disconnect(); }, []);
  return [el, field];
}
