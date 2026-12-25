/** Everything that stands in the glass sea: corals and sponges in the arena, the reef of glass around it, and the great window. One mesh for the arena and one for the reef. */
import { BufferGeometry, Matrix4 } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, type P2, type Style } from "../felt/shape.ts";
import { PIECES, type Piece } from "./glass.ts";

/** What a surface is made of. TILE: its place on the cloth is in meters. GLASS: it is a place on the canvas of the glass. A tile with `extra` n belongs to sponge n, and swings when somebody bounces. Glass with `extra` 1 is the great window. */
export const TILE = 0, GLASS = 1;
/** The sponges, in the order of their numbers. */
export const spongesOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
const linear = (hex: string) => [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
const SAND = linear("#e6dcc0"), TEAL = linear("#27a7a4"), DEEP = linear("#2468a0"), WHITE = [1, 1, 1], tile = (dye: readonly number[]): Style => ({ is: TILE, dye });
export const WINDOW = { x: 0, y: 8.6, z: -34, r: 12.5 };
const put = (x: number, y: number, z: number, turn = 0, lean = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).setPosition(x, y, z);

/** A sheet of glass on its foot, a little curved. `turn` 0 looks along +z. */
function sheet(on: Sewing, piece: Piece, wide: number, high: number, bow: number, dye: readonly number[] = WHITE, nu = 4, nv = 3): void {
  const [x, y, w, h] = PIECES[piece], e = 0.004;
  on.surface(nu, nv, (u, v) => { const a = u * 2 - 1; return { p: [a * wide / 2, v * high, -a * a * bow - v * v * bow * 0.6], m: [x + e + u * (w - e * 2), y + h - e - v * (h - e * 2)] }; }, { is: GLASS, dye }, [0, 0, -50]);
}
/** A round heap of tiles as a foot. */
const mound = (r: number, h: number): P2[] => [[r, 0], [r * 0.97, h * 0.35], [r * 0.82, h * 0.72], [r * 0.5, h * 0.95], [0, h]];

export function buildThings(spec: WorldSpec): BufferGeometry {
  const on = new Sewing(), sponges = spongesOf(spec); let n = 0;
  for (const s of spec.solids) {
    const r = s.shape.kind === "round" ? s.shape.r : 1, at = put(s.pos[0], 0, s.pos[2], n * 1.3); on.place(at); n++;
    if (s.bouncy) {
      // Teal means bouncy, as in every world. A fat sponge with a pale rim and a dent on top.
      const extra = sponges.indexOf(s) + 1, skin = (dye: readonly number[]): Style => ({ ...tile(dye), extra });
      on.lathe([[r * 0.82, 0], [r * 0.98, s.h * 0.3], [r, s.h * 0.6], [r * 0.9, s.h * 0.88], [r * 0.74, s.h]], 18, skin(TEAL)); on.lathe([[r * 0.74, s.h], [r * 0.6, s.h * 1.02], [r * 0.46, s.h * 0.93]], 18, skin(SAND)); on.lathe([[r * 0.46, s.h * 0.93], [0, s.h * 0.82]], 18, skin(DEEP));
    } else {
      on.lathe(mound(r, 0.62), 16, (i) => tile(i % 2 ? SAND : DEEP));
      // Three panes slotted into each other, so it is a coral from every side.
      for (let k = 0; k < 3; k++) { on.place(put(s.pos[0], 0.3, s.pos[2], n * 1.3 + k * Math.PI / 3), false); sheet(on, "coral", r * 2.5, s.h - 0.2, 0.0, k === 1 ? [0.75, 0.9, 1.1] : WHITE, 2, 2); }
    }
  }
  return on.done();
}

/** The reef outside: three rows of glass, each higher and paler than the one before it. Behind the jail it opens for the great window. */
export function buildReef(): BufferGeometry {
  const on = new Sewing(); let seed = 11; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // The low wall around the arena.
  on.place(new Matrix4(), false).lathe([[22.25, 0], [22.25, 0.42], [22.75, 0.42], [22.75, 0]], 72, (i) => tile(i === 1 ? SAND : DEEP));
  // Behind the places of the goal there is no violet and no cobalt, because the goalie wears them.
  const ahead: Piece[] = ["fan", "coral", "kelp", "fan", "coral"], kinds: Piece[] = [...ahead, "leaf", "leaf"], tints: V3[] = [[1, 1, 1], [0.85, 1.0, 1.0], [1.1, 0.9, 0.95], [0.9, 1.1, 0.9]];
  for (const [row, r, count, high] of [[0, 27.2, 30, 4.4], [1, 32, 34, 7], [2, 40, 40, 11]] as const) for (let i = 0; i < count; i++) {
    const a = (i + row * 0.5 + (roll() - 0.5) * 0.4) / count * Math.PI * 2, far = r + (roll() - 0.5) * 1.8, x = Math.sin(a) * far, z = -Math.cos(a) * far, gate = Math.abs(Math.atan2(x, -z)); if (gate < (row === 2 ? 0 : 0.42)) continue;
    const choice = gate < 1.25 ? ahead : kinds, piece = choice[Math.floor(roll() * choice.length)], h = high * (0.75 + roll() * 0.5), wide = piece === "leaf" || piece === "kelp" ? h * 0.55 : h * 1.05; on.place(put(x, -0.1, z, -a + (roll() - 0.5) * 0.5)); sheet(on, piece, wide, h, wide * 0.10, tints[Math.floor(roll() * 4)]);
    if (row === 0) { on.place(put(x, -0.1, z)); on.lathe(mound(0.8 + roll() * 0.6, 0.5 + roll() * 0.4), 9, tile(i % 3 ? DEEP : SAND)); }
  }
  // The great window in its round frame of stones. It leans toward the arena a little.
  const { x, y, z, r } = WINDOW; on.place(put(x, y, z, 0, 0.06), false); const [u0, v0, w, h] = PIECES.window;
  on.surface(40, 1, (u, v) => { const a = u * Math.PI * 2, c = Math.cos(a) * v, s = Math.sin(a) * v; return { p: [c * r, s * r, 0], m: [u0 + w * (0.5 + c * 0.495), v0 + h * (0.5 - s * 0.495)] }; }, { is: GLASS, dye: WHITE, extra: 1 }, [0, 0, -50]);
  const frame = (R: number, thick: number, dye: readonly number[], out = 0) => on.surface(48, 6, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, q = R + Math.cos(b) * thick; return { p: [Math.cos(a) * q, Math.sin(a) * q, Math.sin(b) * thick + out], m: [a * R, b * thick] }; }, tile(dye));
  frame(r + 0.55, 0.75, SAND); frame(r + 1.45, 0.42, DEEP); return on.done();
}
