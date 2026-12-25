/** Bands around a cut-out figure, for portraits that have to be told apart when they are as small as a coin. The game never loads this file. */
type Band = { /** So many pixels of a picture of 256 from the figure to the end of this band. */ to: number; color: readonly [number, number, number]; /** How far the edge wanders, in the same pixels. */ rough?: number; /** 0 to 1: how much the grain of a crayon shows in it. */ grain?: number };
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
const soft = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };

/** Draws the bands behind the figure, the first one next to it. */
export function outline(c: HTMLCanvasElement, bands: readonly Band[]): HTMLCanvasElement {
  const w = c.width, h = c.height, g = c.getContext("2d")!, img = g.getImageData(0, 0, w, h), px = img.data, far = new Float32Array(w * h), unit = w / 256;
  for (let i = 0; i < w * h; i++) far[i] = px[i * 4 + 3] > 110 ? 0 : 1e6;
  // The distance to the figure in two sweeps, there and back.
  const near = (i: number, j: number, d: number) => { if (far[j] + d < far[i]) far[i] = far[j] + d; }, D = Math.SQRT2;
  for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; near(i, i - 1, 1); near(i, i - w, 1); near(i, i - w - 1, D); near(i, i - w + 1, D); }
  for (let y = h - 2; y >= 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; near(i, i + 1, 1); near(i, i + w, 1); near(i, i + w + 1, D); near(i, i + w - 1, D); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, d = far[i] / unit, X = x / unit, Y = y / unit; let col: readonly number[] = [0, 0, 0], all = 0;
    for (let n = bands.length - 1; n >= 0; n--) {
      const b = bands[n], end = b.to + (b.rough ?? 0) * (soft(X / 9 + n * 7, Y / 9) * 2 - 1) + (b.rough ?? 0) * 0.5 * (soft(X / 2.5, Y / 2.5 + n * 5) * 2 - 1); let on = Math.max(0, Math.min(1, (end - d) * unit * 0.6 + 0.5));
      // Crayon strokes run across the band, and the paper shows between them.
      if (b.grain) { const s = soft((X + Y * 0.6) / 1.7, (Y - X * 0.6) / 11 + n) * 0.7 + soft(X / 1.1, Y / 1.1) * 0.3; on *= 1 - b.grain * Math.max(0, Math.min(1, (s - 0.56) * 7)); }
      col = col.map((v, k) => v * (1 - on) + b.color[k] * on); all = all + (1 - all) * on;
    }
    if (all < 0.004) continue; const o = i * 4, a = px[o + 3] / 255, sum = a + all * (1 - a); for (let k = 0; k < 3; k++) px[o + k] = (px[o + k] * a + (col[k] / Math.max(all, 0.01)) * all * (1 - a)) / sum; px[o + 3] = sum * 255;
  }
  g.putImageData(img, 0, 0); return c;
}
