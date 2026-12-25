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

/** Where the sign of an open mouth stands: beside `box`, first on the side away from the hero at `from`. It keeps off the row of heroes and the large buttons. Null when both sides are too narrow. */
export function besideMouth(box: Box, from: number, w: number, h: number, u: number): { x: number; y: number; right: boolean } | null {
  const LONG = 30 * u, y = Math.max(29 * u, Math.min(h - 13 * u, (box.top + box.bottom) / 2)), wall = y > h - 48 * u ? w - 42 * u : w - 2 * u;
  const side = (right: boolean) => ({ x: right ? box.right + 2 * u : box.left - 2 * u, y, right }), fits = (right: boolean) => (right ? box.right + 2 * u + LONG <= wall : box.left - 2 * u - LONG >= 2 * u);
  const first = from <= (box.left + box.right) / 2;
  return fits(first) ? side(first) : fits(!first) ? side(!first) : null;
}
