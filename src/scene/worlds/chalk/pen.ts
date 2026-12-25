/** A hand with a stick of chalk: broken strokes, rubbed areas, wiped places. It draws on black, see `CHALK` in grain.ts. */
export type P2 = readonly [number, number];
/** The box of chalks. No red, orange, yellow or gold: those belong to warnings and to the marks of the game. Teal is bouncy, and strong violet is only for the pegs. */
export const STICK = { white: "#fff9ec", pink: "#ffa9c6", sky: "#a6d4ff", lilac: "#d3b8ff", mint: "#c2f5c6", cream: "#ffe6cf" } as const;
export type Color = keyof typeof STICK;

export class Pen {
  private seed: number;
  /** Makes lines thinner at some places: part of their width, 0 to 1. */
  thin: (x: number, y: number) => number = () => 1;
  constructor(readonly g: CanvasRenderingContext2D, seed = 7) { this.seed = seed; g.lineCap = "round"; g.lineJoin = "round"; }
  roll(): number { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }

  /** A smooth line through all points, as closely spaced places. */
  static smooth(line: readonly P2[], closed = false, step = 8): P2[] {
    const n = line.length, get = (i: number) => (closed ? line[(i + n) % n] : line[Math.max(0, Math.min(n - 1, i))]), out: P2[] = [];
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < step; k++) {
      const t = k / step, [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)], at = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push([at(0), at(1)]);
    }
    out.push(closed ? out[0] : line[n - 1]); return out;
  }
  static circle(x: number, y: number, r: number, ry = r, n = 40, from = 0, to = Math.PI * 2): P2[] { return Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * ry]; }); }

  /** One line, drawn `times` over itself as children do. `hard`: how strongly it is pressed, 0 to 1. The hand trembles by `shake` widths. */
  line(points: readonly P2[], color: Color, wide: number, hard = 0.92, times = 2, shake = 0.28): this {
    const g = this.g; g.strokeStyle = STICK[color];
    for (let k = 0; k < times; k++) {
      const a = this.roll() * 9, b = this.roll() * 9; let run = 0, press = 1;
      for (let i = 1; i < points.length; i++) {
        const [x0, y0] = points[i - 1], [x1, y1] = points[i], long = Math.hypot(x1 - x0, y1 - y0), off = (r: number): P2 => [Math.sin(r * 0.6 / wide + a) * shake * wide * (k ? 1.5 : 0.7), Math.cos(r * 0.47 / wide + b) * shake * wide * (k ? 1.5 : 0.7)], [ax, ay] = off(run), [bx, by] = off(run + long);
        press += (0.72 + this.roll() * 0.4 - press) * 0.3; g.globalAlpha = Math.min(1, hard * press); g.lineWidth = wide * this.thin(x0, y0) * (0.78 + 0.3 * press); g.beginPath(); g.moveTo(x0 + ax, y0 + ay); g.lineTo(x1 + bx, y1 + by); g.stroke(); run += long;
      }
    }
    g.globalAlpha = 1; return this;
  }
  /** Fills a shape with broad rubbed strokes that lie side by side, and some smudged dust below. */
  rub(shape: readonly P2[], color: Color, hard = 0.55, turn = -0.7, wide = 0): this {
    const g = this.g, xs = shape.map((p) => p[0]), ys = shape.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2, w = wide || r * 0.11;
    g.save(); g.beginPath(); shape.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.clip(); g.fillStyle = STICK[color]; g.globalAlpha = hard * 0.55; g.fill(); g.strokeStyle = STICK[color]; g.translate(cx, cy); g.rotate(turn);
    for (let y = -r; y < r; y += w * 0.72) { g.globalAlpha = hard * (0.35 + 0.65 * this.roll()); g.lineWidth = w * (0.6 + 0.6 * this.roll()); g.beginPath(); g.moveTo(-r * (0.8 + this.roll() * 0.25), y + (this.roll() - 0.5) * w); g.lineTo(r * (0.8 + this.roll() * 0.25), y + (this.roll() - 0.5) * w); g.stroke(); }
    g.restore(); return this;
  }
  /** Clears a shape to bare slate, so that a thing covers what was drawn behind it. */
  clear(shape: readonly P2[], left = 0.12): this { const g = this.g; g.save(); g.fillStyle = "#000"; g.globalAlpha = 1 - left; g.beginPath(); shape.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); g.restore(); return this; }
  /** All that is drawn so far was wiped long ago: only `left` of it can still be seen. */
  fade(left: number): this { const g = this.g, c = g.canvas; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - left; g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height); g.restore(); return this; }
  /** A wet sponge went over it once: what was there is paler, and dust lies along the way in fine streaks. */
  wipe(points: readonly P2[], wide: number, dust = 0.2): this {
    const g = this.g, path = (dx: number, dy: number) => { g.beginPath(); points.forEach(([x, y]) => g.lineTo(x + dx, y + dy)); }; g.save(); g.lineCap = "butt"; g.strokeStyle = "#000"; g.globalAlpha = 0.55; g.lineWidth = wide; path(0, 0); g.stroke();
    const [a, b] = [points[0], points[points.length - 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; g.strokeStyle = STICK.white; g.globalCompositeOperation = "lighter";
    for (let k = -0.5; k <= 0.5; k += 0.045) { g.globalAlpha = dust * (0.12 + 0.5 * this.roll() * this.roll() + (Math.abs(k) > 0.44 ? 0.12 : 0)); g.lineWidth = wide * (0.03 + 0.05 * this.roll()); path(nx * k * wide, ny * k * wide); g.stroke(); }
    g.restore(); return this;
  }
  star(x: number, y: number, r: number, color: Color, wide: number, turn = 0): this { const at = (i: number): P2 => { const a = turn - Math.PI / 2 + i * Math.PI * 0.8; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }; for (let i = 0; i < 5; i++) this.line([at(i), at(i + 1)], color, wide, 0.9, 1, 0.2); return this; }
  spiral(x: number, y: number, r: number, turns: number, color: Color, wide: number, from = 0): this { const n = Math.round(turns * 30); return this.line(Array.from({ length: n + 1 }, (_, i): P2 => { const a = from + i / n * turns * Math.PI * 2; return [x + Math.cos(a) * r * i / n, y + Math.sin(a) * r * i / n]; }), color, wide, 0.9, 1); }
  /** Loose dust lies around everything that is drawn. Call it once, at the end. */
  dust(blur: number, much = 0.3): this { const g = this.g, soft = small(g.canvas, blur); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter"; g.globalAlpha = much; g.drawImage(soft, 0, 0, g.canvas.width, g.canvas.height); g.restore(); return this; }
}
/** The picture made smaller in halves. Drawn large again it is soft. (`filter` of a canvas is missing on older tablets.) */
export function small(from: HTMLCanvasElement, times: number): HTMLCanvasElement {
  let now = from; for (let k = 2; k <= times; k *= 2) { const c = document.createElement("canvas"); c.width = now.width / 2; c.height = now.height / 2; c.getContext("2d")!.drawImage(now, 0, 0, c.width, c.height); now = c; } return now;
}
