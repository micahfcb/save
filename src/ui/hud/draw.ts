import { fromButton } from "../size.ts";

/** Small helpers for a display that changes sixty times a second: the page is touched only when something is really new. */
type Seen = Record<string, string | number | boolean>;
const seen = new WeakMap<Element, Seen>();
const fresh = (el: Element, key: string, value: string | number | boolean): boolean => {
  let s = seen.get(el);
  if (!s) seen.set(el, (s = {}));
  if (s[key] === value) return false;
  s[key] = value;
  return true;
};
export function toggle(el: HTMLElement, name: string, on: boolean): boolean { const n = fresh(el, `.${name}`, on); if (n) el.classList.toggle(name, on); return n; }
export function data(el: HTMLElement, name: string, value: string): boolean { const n = fresh(el, `@${name}`, value); if (n) el.dataset[name] = value; return n; }
export function css(el: HTMLElement, name: string, value: string): void { if (fresh(el, name, value)) el.style.setProperty(name, value); }
export function text(el: HTMLElement, value: string): void { if (fresh(el, "text", value)) el.textContent = value; }
export function place(el: HTMLElement, x: number, y: number, turn = 0): void {
  if (fresh(el, "at", `${Math.round(x * 2)},${Math.round(y * 2)},${Math.round(turn)}`)) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${turn ? ` rotate(${turn.toFixed(0)}deg)` : ""}`;
}

/** Where an element's middle is inside the stage, whatever way the stage is turned. */
export function centerIn(el: HTMLElement, root: HTMLElement): [number, number] {
  let x = el.offsetWidth / 2, y = el.offsetHeight / 2, n: HTMLElement | null = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
  return [x, y];
}

/** A point at the edge of the picture that shows the way to a place outside of it. `way`: radians, 0 is up and it grows clockwise. */
export function edgePoint(way: number, w: number, h: number, inset: { x: number; top: number; bottom: number }): [number, number] {
  const cx = w / 2, cy = (inset.top + h - inset.bottom) / 2, rx = w / 2 - inset.x, ry = (h - inset.bottom - inset.top) / 2;
  const dx = Math.sin(way), dy = -Math.cos(way), k = Math.min(Math.abs(dx) > 1e-4 ? rx / Math.abs(dx) : Infinity, Math.abs(dy) > 1e-4 ? ry / Math.abs(dy) : Infinity);
  return [cx + dx * k, cy + dy * k];
}

export type Box = { left: number; right: number; top: number; bottom: number };
/** Moves a round thing sideways until it is clear of a box: to the side it is on, or to the other one when there is no room. */
export function beside(x: number, y: number, r: number, b: Box | null, w: number): number {
  if (!b || x + r <= b.left || x - r >= b.right || y + r <= b.top || y - r >= b.bottom) return x;
  const left = b.left - r, right = b.right + r, first = x < (b.left + b.right) / 2;
  return first ? (left >= r ? left : right) : right <= w - r ? right : left;
}

/** The middle of the caption, half as wide as `half`: clear of the hero, and always between `min` and `max`. It stays at `x` as long as it can. Without room on both sides it goes to the wider one, and lies over a bit of him. */
export function captionSpot(x: number, half: number, b: Box | null, min: number, max: number): number {
  const lo = min + half, hi = Math.max(lo, max - half), at = Math.max(lo, Math.min(hi, x));
  if (!b || at + half <= b.left || at - half >= b.right) return at;
  const left = b.left - half, right = b.right + half, first = at < (b.left + b.right) / 2;
  if (left >= lo && (first || right > hi)) return Math.min(hi, left);
  return right <= hi ? Math.max(lo, right) : b.left - min > max - b.right ? lo : hi;
}

/** An arrow never lies on the buttons: to their left, and to the left of the switch when it is as low as that. `r`: its half, in units. */
export function offButtons(x: number, y: number, r: number, w: number, h: number, u: number): [number, number] {
  const low = y > h - (23 + r) * u, side = w - ((low ? 56 : 45) + r) * u;
  return y < h - (47 + r) * u || x < side ? [x, y] : [side, y];
}

/** Where the film of the goalie hangs on an upright screen: below his goal, or else below the hero, and above the buttons. The last place is just above the words. It stays where it is as long as it hides neither of them. Null: no room. */
export function lowSpot(goal: Box, hero: Box | null, last: { top: number; right: boolean } | null, w: number, h: number, u: number): { top: number; right: boolean } | null {
  const free = (p: { top: number; right: boolean }): boolean => {
    const box: Box = { left: p.right ? w - 48.5 * u : 0, right: p.right ? w : 48.5 * u, top: p.top - u, bottom: p.top + 23 * u };
    return p.top >= goal.bottom + u && box.bottom <= h - (p.right ? 50 : 32) * u && !(hero && touches(box, hero));
  };
  if (last && free(last)) return last;
  const sides = last?.right ? [true, false] : [false, true], tops = [goal.bottom + 4 * u, ...(hero ? [hero.bottom + 3 * u] : []), h - 56 * u];
  return tops.flatMap((top) => sides.map((right) => ({ top, right }))).find(free) ?? null;
}

/** Where the sign of an open mouth stands: beside `box`, first on the side away from the hero at `from`. It keeps off the row of heroes and the large buttons. Null when both sides are too narrow. */
export function besideMouth(box: Box, from: number, w: number, h: number, u: number, /** Where it stands already. */ last: boolean | null = null): { x: number; y: number; right: boolean } | null {
  const LONG = 30 * u, y = Math.max(29 * u, Math.min(h - 13 * u, (box.top + box.bottom) / 2)), wall = y > h - 36 * u ? w - 58 * u : y > h - 60 * u ? w - 46 * u : w - 2 * u;
  const side = (right: boolean) => ({ x: right ? box.right + 2 * u : box.left - 2 * u, y, right }), fits = (right: boolean) => (right ? box.right + 2 * u + LONG <= wall : box.left - 2 * u - LONG >= 2 * u);
  const first = last ?? from <= (box.left + box.right) / 2;
  return fits(first) ? side(first) : fits(!first) ? side(!first) : null;
}

/** The side on which the picture of a sign stays clear of the three buttons: the wanted one, or else the left. The buttons lie above it and would hide it. Null: its point is below a button, so an arrow has to show the place. */
export function clearSide(x: number, y: number, wanted: Spot["mode"], w: number, h: number, u: number, /** It was hidden a moment ago. */ was = false): Spot["mode"] | null {
  const free = (dx: number, dy: number, r: number): boolean => (["action", "grab", "swap"] as const).every((b) => fromButton(b, x + dx * u, y + dy * u, w, h, u) >= r);
  if (!free(0, -6, was ? 5 : 4)) return null;
  const at = { up: [0, -18.5], right: [13.5, -6.5], left: [-13.5, -6.5] } as const;
  return ([wanted, "left"] as const).find((m) => free(at[m][0], at[m][1], 8)) ?? null;
}

export const touches = (a: Box, b: Box): boolean => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
export type Spot = { x: number; y: number; mode: "up" | "right" | "left" };
/** A sign with a story has three places: above its point, or beside it with the arrow turned. The first one that hides nothing of `keep` wins, and the last one stays as long as it can. Null: there is none. */
export function signSpot(p: { x: number; y: number }, gap: number, keep: Box[], from: number, w: number, h: number, u: number, last: Spot["mode"] | null, row = 0): Spot | null {
  const boxes = (mode: Spot["mode"], x: number, y: number): Box[] => {
    if (mode === "up") return [{ left: x - 5 * u, right: x + 5 * u, top: y - 12 * u, bottom: y }, { left: x - 9 * u, right: x + 9 * u, top: y - 28 * u, bottom: y - 11 * u }];
    const k = mode === "right" ? 1 : -1, span = (a: number, b: number) => ({ left: Math.min(x + a * k * u, x + b * k * u), right: Math.max(x + a * k * u, x + b * k * u) });
    return [{ ...span(0, 12), top: y - 6 * u, bottom: y + 6 * u }, { ...span(11, 28), top: y - 9 * u, bottom: y + 9 * u }];
  };
  // The row of the heroes and of the boss, and the corner of the buttons, stay free too.
  const walls: Box[] = [{ left: -1e5, right: 1e5, top: -1e5, bottom: (15 + row) * u }, { left: -1e5, right: 2 * u, top: -1e5, bottom: 1e5 }, { left: w - 2 * u, right: 1e5, top: -1e5, bottom: 1e5 }, { left: -1e5, right: 1e5, top: h - 2 * u, bottom: 1e5 }, { left: w - 45 * u, right: 1e5, top: h - 48 * u, bottom: 1e5 }, { left: w - 57 * u, right: 1e5, top: h - 24 * u, bottom: 1e5 }];
  const side: Spot["mode"][] = from <= p.x ? ["right", "left"] : ["left", "right"], order: Spot["mode"][] = [...(last ? [last] : []), "up", ...side];
  for (const mode of order) {
    const x = p.x + (mode === "right" ? gap : mode === "left" ? -gap : 0), y = mode === "up" ? p.y - gap : p.y;
    if (boxes(mode, x, y).every((b) => ![...walls, ...keep].some((k) => touches(b, k)))) return { x, y, mode };
  }
  return null;
}
