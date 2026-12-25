/** A child's hand with a wax crayon: thick streaky lines, and color that is scribbled in and misses the edges. It draws on white, see `WAX` in wax.ts. */
import { Pen, type P2 } from "../chalk/pen.ts";

/** The box of crayons. No red, orange or gold: those belong to warnings and to the marks of the game. Teal is bouncy. */
export const BOX = { blue: "#2c62d0", sky: "#58aef0", green: "#3f9f3c", leaf: "#8ccb3f", pink: "#ef5f9f", rose: "#f7a3c4", lemon: "#ffe23a", brown: "#80502c", lilac: "#9a6fdd", black: "#37323c" } as const;
export type Color = keyof typeof BOX;

export class Crayon {
  private seed: number;
  /** How hard the hand presses at a place, 0 to 1. The floor uses it to stay calm where the game is played. */
  press: (x: number, y: number, fill: boolean) => number = () => 1;
  constructor(readonly g: CanvasRenderingContext2D, seed = 7) { this.seed = seed; g.lineCap = "round"; g.lineJoin = "round"; }
  roll(): number { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }

  /** One line of the crayon. It is made of a few streaks side by side, because the tip is worn and never flat. The hand trembles by `shake` widths. */
  line(points: readonly P2[], color: Color, wide: number, hard = 0.9, times = 2, shake = 0.3, fill = false): this {
    const g = this.g, streaks = 4; g.strokeStyle = BOX[color];
    for (let k = 0; k < times; k++) {
      const a = this.roll() * 9, b = this.roll() * 9, worn = Array.from({ length: streaks }, () => 0.55 + this.roll() * 0.6); let run = 0, push = 1, [px, py] = [NaN, NaN];
      for (let i = 1; i < points.length; i++) {
        const [x0, y0] = points[i - 1], [x1, y1] = points[i], long = Math.hypot(x1 - x0, y1 - y0) || 1e-6, nx = -(y1 - y0) / long, ny = (x1 - x0) / long, much = shake * wide * (k ? 1.3 : 0.6); if (Number.isNaN(px)) { px = x0 + Math.sin(a) * much; py = y0 + Math.cos(b) * much; }
        run += long; const ex = x1 + Math.sin(run * 0.55 / wide + a) * much, ey = y1 + Math.cos(run * 0.43 / wide + b) * much; push += (0.68 + this.roll() * 0.45 - push) * 0.35;
        for (let s = 0; s < streaks; s++) { const off = ((s + 0.5) / streaks - 0.5) * wide * 0.8; g.globalAlpha = Math.min(1, hard * push * worn[s] * this.press(x0, y0, fill)); g.lineWidth = wide / streaks * 1.5; g.beginPath(); g.moveTo(px + nx * off, py + ny * off); g.lineTo(ex + nx * off, ey + ny * off); g.stroke(); }
        px = ex; py = ey;
      }
    }
    g.globalAlpha = 1; return this;
  }
  /** Scribbles color into a shape, to and fro without lifting the crayon. The turns miss the edge, some too short and some too long. `gap`: distance of the lines in widths. */
  fill(shape: readonly P2[], color: Color, wide: number, hard = 0.7, turn = -0.7, gap = 0.85): this {
    const c = Math.cos(turn), s = Math.sin(turn), at = shape.map(([x, y]): P2 => [x * c + y * s, y * c - x * s]), ys = at.map((p) => p[1]), back = (x: number, y: number): P2 => [x * c - y * s, x * s + y * c], end = Math.max(...ys); let way: P2[] = [], there = false;
    const stop = () => { if (way.length > 1) this.line(way, color, wide, hard, 1, 0.12, true); way = []; };
    for (let y = Math.min(...ys) + wide * 0.3; y < end; y += wide * gap * (0.8 + 0.4 * this.roll())) {
      const cuts: number[] = []; at.forEach((p, i) => { const q = at[(i + 1) % at.length]; if (p[1] > y !== q[1] > y) cuts.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }); cuts.sort((p, q) => p - q);
      if (cuts.length !== 2) stop();
      for (let i = 0; i + 1 < cuts.length; i += 2) { const miss = () => (this.roll() - 0.62) * wide * 1.5, a = cuts[i] - miss(), b = cuts[i + 1] + miss(); if (b - a < wide * 0.4) continue; const tilt = wide * gap * 0.4, mid = [0.33, 0.66].map((k) => back(a + (b - a) * (there ? 1 - k : k), y + (this.roll() - 0.5) * tilt)); way.push(there ? back(b, y - tilt) : back(a, y - tilt), ...mid, there ? back(a, y + tilt) : back(b, y + tilt)); if (cuts.length !== 2) stop(); }
      there = !there;
    }
    stop(); return this;
  }
  /** A colored thing with its outline, both by hand. */
  thing(shape: readonly P2[], color: Color, edge: Color, wide: number, hard = 0.75, turn = -0.7): this { return this.fill(shape, color, wide * 1.25, hard, turn).line([...shape, shape[0]], edge, wide, 0.95, 2); }
  spiral(x: number, y: number, r: number, turns: number, color: Color, wide: number, from = 0, hard = 0.9): this { const n = Math.round(turns * 26); return this.line(Array.from({ length: n + 1 }, (_, i): P2 => { const a = from + i / n * turns * Math.PI * 2; return [x + Math.cos(a) * r * i / n, y + Math.sin(a) * r * i / n]; }), color, wide, hard, 1); }
}

/** The things that every child draws. x, y: middle of the foot. `w`: thickness of the line. */
const { smooth, circle } = Pen, box = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export function house(pen: Crayon, x: number, y: number, wide: number, w: number, wall: Color = "lemon", roof: Color = "blue"): void {
  const h = wide * 0.72, l = x - wide / 2; pen.line([[l + wide * 0.74, y - h * 1.2], [l + wide * 0.75, y - h * 1.95], [l + wide * 0.9, y - h * 1.96], [l + wide * 0.89, y - h * 1.1]], "brown", w).spiral(l + wide * 0.98, y - h * 2.3, wide * 0.1, 2, "black", w * 0.7, 1, 0.6).spiral(l + wide * 1.14, y - h * 2.62, wide * 0.14, 2.2, "black", w * 0.7, 2, 0.5);
  pen.thing([[l, y - h], [l + wide * 1.02, y - h * 0.97], [l + wide * 0.98, y], [l - wide * 0.02, y + h * 0.03]], wall, "brown", w, 0.62, 0.2).thing([[l - wide * 0.15, y - h * 0.98], [l + wide * 0.47, y - h * 1.72], [l + wide * 1.16, y - h * 0.94]], roof, roof, w, 0.8, 0.9);
  pen.thing(box(l + wide * 0.38, y - h * 0.55, wide * 0.23, h * 0.55), "green", "green", w * 0.8, 0.85, 1.4); for (const k of [0.09, 0.72]) { const s = wide * 0.19, a = l + wide * k, b = y - h * 0.78; pen.thing(box(a, b, s, s), "sky", "blue", w * 0.75, 0.7, 0.1).line([[a + s / 2, b], [a + s / 2, b + s]], "blue", w * 0.6).line([[a, b + s / 2], [a + s, b + s / 2]], "blue", w * 0.6); }
}
export function flower(pen: Crayon, x: number, y: number, r: number, high: number, w: number, color: Color, heart: Color = "lemon"): void {
  pen.line(smooth([[x + r * 0.25, y], [x - r * 0.2, y - high * 0.5], [x, y - high]]), "green", w * 1.2, 0.95); for (const s of [-1, 1]) pen.thing(smooth([[x - r * 0.08, y - high * 0.28], [x + s * r * 0.75, y - high * 0.54], [x + s * r * 1.25, y - high * 0.5], [x + s * r * 0.7, y - high * 0.3]], true, 4), "leaf", "green", w * 0.8, 0.8, s * 0.5);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.3 + pen.roll() * 0.25, k = r * (0.62 + pen.roll() * 0.16); pen.thing(circle(x + Math.cos(a) * k, y - high + Math.sin(a) * k, r * 0.4, r * 0.36, 12), color, color, w * 0.85, 0.7, a); } pen.thing(circle(x, y - high, r * 0.33, r * 0.33, 12), heart, "brown", w * 0.8, 0.95);
}
export function sun(pen: Crayon, x: number, y: number, r: number, w: number, rays = 15): void { pen.fill(circle(x, y, r, r, 26), "lemon", w * 1.4, 0.95, 0.4, 0.7).line(circle(x, y, r, r, 30), "lemon", w * 1.2, 1, 3, 0.5); for (let i = 0; i < rays; i++) { const a = (i + pen.roll() * 0.35) / rays * 6.283, b = r * (1.62 + pen.roll() * 0.5); pen.line([[x + Math.cos(a) * r * 1.24, y + Math.sin(a) * r * 1.24], [x + Math.cos(a + 0.03) * b, y + Math.sin(a + 0.03) * b]], "lemon", w * 1.1, 1, 2, 0.4); } }
/** The arch stands on y and is `r` high. */
export function rainbow(pen: Crayon, x: number, y: number, r: number, band: number, flat = 1): void { (["pink", "lemon", "leaf", "sky", "lilac"] as const).forEach((color, i) => { for (const k of [0.25, 0.75]) { const q = r - (i + k) * band; pen.line(circle(x, y, q, q * flat, 40, Math.PI * (0.985 + pen.roll() * 0.03), Math.PI * (1.985 + pen.roll() * 0.03)), color, band * 0.62, 0.86, 1, 0.16); } }); }
/** A cat that got larger than the house. */
export function cat(pen: Crayon, x: number, y: number, s: number, w: number, fur: Color = "lilac", line: Color = "blue"): void {
  const at = (p: readonly P2[]): P2[] => p.map(([a, b]) => [x + a * s, y + b * s]), dot = (a: number, b: number, r: number, ry = r) => at(circle(a, b, r, ry, 16));
  pen.line(at(smooth([[0.42, -0.16], [0.78, -0.1], [0.92, -0.42], [0.74, -0.66], [0.86, -0.8]])), line, w * 1.7).thing(at(smooth([[-0.34, 0], [-0.42, -0.34], [-0.24, -0.62], [0.24, -0.62], [0.44, -0.34], [0.36, 0]], true, 5)), fur, line, w, 0.66, 0.5);
  for (const [k, d] of [[-1, 0], [1, 0.02]] as const) pen.thing(at([[k * 0.1, -1.14 + d], [k * 0.3, -1.42], [k * 0.37, -1.02]]), "rose", line, w, 0.8, k); pen.thing(at(smooth([[-0.38, -0.88], [-0.26, -1.14], [0.26, -1.15], [0.4, -0.86], [0.24, -0.6], [-0.24, -0.6]], true, 6)), fur, line, w, 0.66, -0.4);
  for (const k of [-0.16, 0.17]) pen.thing(dot(k, -0.93, 0.072, 0.09), "leaf", "black", w * 0.75, 0.9).line(at([[k, -0.98], [k, -0.88]]), "black", w); pen.thing(dot(0, -0.8, 0.04, 0.03), "pink", "pink", w * 0.7, 1).line(at(smooth([[-0.13, -0.73], [-0.06, -0.7], [0, -0.76], [0.07, -0.69], [0.14, -0.74]])), "black", w * 0.8);
  for (const k of [-1, 1]) for (const d of [-0.05, 0.02, 0.09]) pen.line(at([[k * 0.22, -0.78 + d * 0.5], [k * 0.6, -0.8 + d * 1.6]]), "black", w * 0.6, 0.85, 1); for (const b of [-0.46, -0.34, -0.22]) pen.line(at(smooth([[-0.16, b], [0, b + 0.05], [0.17, b - 0.01]])), line, w * 1.1); for (const k of [-0.2, 0.2]) pen.line(at(smooth([[k - 0.11, 0.01], [k - 0.1, -0.1], [k + 0.1, -0.1], [k + 0.12, 0.01]])), line, w);
}
export function cloud(pen: Crayon, x: number, y: number, r: number, w: number, color: Color = "sky", hard = 0.8): void { pen.line(smooth([[x - r * 1.6, y + r * 0.4], [x - r * 1.75, y - r * 0.2], [x - r, y - r * 0.4], [x - r * 0.35, y - r], [x + r * 0.5, y - r * 0.8], [x + r * 0.95, y - r * 0.35], [x + r * 1.7, y - r * 0.2], [x + r * 1.5, y + r * 0.42], [x, y + r * 0.5]], true, 7), color, w, hard); }
