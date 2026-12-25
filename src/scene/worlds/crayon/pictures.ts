/** Paints the pictures of the boss once, while the world loads. The floor shows as much of them as he has drawn. */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat } from "three";
import { PICTURES, REACH, THICK } from "../../../sim/bosses/scribble-lines.ts";
import { Crayon } from "./pen.ts";

/** Pictures in a row and in a column of the canvas. */
export const COLS = 3, ROWS = 2;
const CELL = 512;
/** r: how hard he pressed, g: when the place is drawn (0 to 1), b: the white of the eyes. */
export function bakePictures(even: number): DataTexture {
  const across = CELL * COLS, high = CELL * ROWS, scale = CELL / REACH / 2, sheet = () => { const c = document.createElement("canvas"); c.width = across; c.height = high; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#fff"; g.fillRect(0, 0, across, high); g.lineCap = g.lineJoin = "round"; return g; }, wax = sheet(), when = sheet(), white = sheet();
  PICTURES.forEach((lines, n) => {
    for (const g of [wax, when, white]) g.setTransform(scale, 0, 0, scale, (n % COLS + 0.5) * CELL, (Math.floor(n / COLS) + 0.5) * CELL);
    const pen = new Crayon(wax, 3 + n), long = (a: readonly number[], b: readonly number[]) => Math.hypot(b[0] - a[0], b[1] - a[1]), all = lines.reduce((sum, l) => sum + l.reduce((s, p, i) => s + (i ? long(l[i - 1], p) : 0), 0), 0); let run = 0;
    lines.forEach((line, k) => {
      // The eye is a ring, and the pupil comes right after it.
      const length = (l: typeof line) => l.reduce((s, p, i) => s + (i ? long(l[i - 1], p) : 0), 0), small = (l: typeof line) => length(l) < 3, wide = THICK * (length(line) < 10.5 ? 0.62 : 0.85), eye = k + 1 < lines.length && small(lines[k + 1]) && !small(line) && k < 4; if (eye) { white.fillStyle = "#000"; white.beginPath(); line.forEach(([x, z]) => white.lineTo(x, z)); white.fill(); }
      pen.line(line, "black", wide, 0.62, 2, 0.34); for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]]; run += long(a, b); const v = Math.round(run / all * 250); when.strokeStyle = `rgb(${v},${v},${v})`; when.lineWidth = THICK * 2.2; when.beginPath(); when.moveTo(a[0], a[1]); when.lineTo(b[0], b[1]); when.stroke(); }
    });
  });
  const [a, b, c] = [wax, when, white].map((g) => g.getImageData(0, 0, across, high).data), data = new Uint8Array(across * high * 4); for (let i = 0; i < data.length; i += 4) { data[i] = Math.min(255, (255 - a[i]) * 1.22); data[i + 1] = b[i]; data[i + 2] = 255 - c[i]; data[i + 3] = 255; }
  const t = new DataTexture(data, across, high, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = even; t.needsUpdate = true; return t;
}
