/** The five things that go into the soup, as models. Each is about 1.5 m high, stands on y 0 and is known by its outline alone. The boss, the pot, the picture over their heads and the signs all show these. */
import type { V3 } from "../../../contract.ts";
import type { Glaze, Kiln } from "../songland/kiln.ts";
import { MADE } from "./lacquer.ts";

type More = { bone: number };
const F = MADE.food, g = (color: string, m: More, kind: number = F, free = 0, over?: string): Glaze => ({ color, kind, free, bone: m.bone, ...(over && { over }) });
/** Half an egg that stands on its side: the yolk looks to the front. */
function egg(on: Kiln, m: More, n: (k: number) => number): void {
  const tall = (v: { x: number; y: number; z: number }) => { v.x *= 1 - 0.16 * v.y; if (v.z > 0.08) v.z = 0.08 + (v.z - 0.08) * 0.12; };
  on.ball([0, 0.78, -0.02], [0.66, 0.78, 0.5], g("#fdf4e3", m), n(22), n(14), 2, tall); on.ball([0, 0.68, 0.1], [0.37, 0.37, 0.16], g("#ffa51f", m), n(18), n(10)); on.ball([-0.1, 0.8, 0.24], [0.09, 0.07, 0.03], g("#fff0c0", m), n(8), n(5));
}
/** A cob of corn with two green leaves. */
function corn(on: Kiln, m: More, n: (k: number) => number): void {
  on.ball([0, 0.86, 0], [0.34, 0.8, 0.34], g("#f2b51d", m), n(14), n(12), 2.2);
  const small = n(20) < 13, far = n(20) < 10, rows = small ? 5 : 6, round = small ? 6 : 9; for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const y = 0.34 + (j * 1) / (rows - 1), r = 0.345 * Math.sqrt(Math.max(0.1, 1 - ((y - 0.86) / 0.84) ** 2)), a = ((i + (j % 2) * 0.5) / round) * Math.PI * 2; on.ball([Math.sin(a) * r, y, Math.cos(a) * r], small ? [0.17, 0.125, 0.09] : [0.12, 0.105, 0.09], g("#ffd23e", m), small ? 4 : 6, far ? 2 : small ? 3 : 4, far ? 2 : small ? 4 : 2.6); }
  for (const s of [1, -1]) on.ball([s * 0.34, 0.5, -0.05], [0.15, 0.56, 0.3], g("#4fae3d", m, F, 0), n(10), n(8), 2, (v) => { v.x += s * 0.34 * Math.max(0, v.y) ** 2 * 1.9; v.z *= 1 - 0.5 * Math.max(0, v.y); });
  on.ball([0, 0.14, 0], [0.3, 0.14, 0.3], g("#7cc653", m), n(10), n(6));
}
/** Three green onions with a red ribbon: white feet, green tops that part. */
function onion(on: Kiln, m: More, n: (k: number) => number): void {
  [[-0.24, -0.34], [0.02, 0.05], [0.26, 0.36]].forEach(([x, out], i) => {
    const z = i === 1 ? 0.12 : -0.04, foot: V3 = [x * 0.75, 0.16, z];
    on.ball([foot[0], 0.2, z], [0.17, 0.2, 0.17], g("#fbf7e6", m), n(9), n(7)); on.roll([[foot[0], 0.24, z], [x * 0.7, 0.62, z], [x, 0.92, z]], (k) => 0.125 - 0.01 * k, g("#e4f2bd", m), n(5), n(8));
    for (const s of [-1, 1]) on.roll([[x, 0.86, z], [x + s * 0.07 + out * 0.3, 1.16, z], [x + s * 0.2 + out * 0.75, 1.5 - 0.1 * Math.abs(out), z + s * 0.05]], (k) => 0.1 * (1 - 0.75 * k), g(i % 2 ? "#3fa544" : "#58bd4b", m), n(6), n(7));
  });
  on.roll([[-0.36, 0.6, 0.02], [0, 0.58, 0.27], [0.36, 0.6, 0.02], [0, 0.6, -0.2]], () => 0.07, g("#e2413c", m), n(14), n(6), true);
}
/** A slice of fish cake: a white cog with a pink swirl. */
function fish(on: Kiln, m: More, n: (k: number) => number): void {
  const teeth = 12, many = teeth * 4, line = Array.from({ length: many }, (_, i): [number, number] => { const a = (i / many) * Math.PI * 2, r = 0.7 + 0.075 * Math.sin(a * teeth); return [Math.sin(a) * r, 0.78 + Math.cos(a) * r]; });
  on.cut(line, 0.36, g("#fffaf2", m), 0.06);
  for (const s of [1, -1]) on.roll(Array.from({ length: 14 }, (_, i): V3 => { const u = i / 13, a = u * Math.PI * 3.4, r = 0.06 + 0.42 * u; return [Math.sin(a) * r * s, 0.78 + Math.cos(a) * r, s * 0.185]; }), () => 0.062, g("#f5569a", m), n(30), 5);
}
/** An old rubber boot with a patch. */
function boot(on: Kiln, m: More, n: (k: number) => number): void {
  const blue = g("#3f6fb5", m, MADE.lacquer), dark = g("#27406e", m, MADE.lacquer);
  on.wheel([-0.16, 0.2, 0], [[0.27, 0], [0.29, 0.4], [0.31, 0.9], [0.35, 1.15], [0.37, 1.2], [0.37, 1.2], [0.33, 1.22], [0.3, 1.1], [0.02, 1.0]], blue, n(16)); on.ball([0.16, 0.3, 0], [0.5, 0.26, 0.29], blue, n(16), n(9), 2.3); on.ball([0.12, 0.07, 0], [0.56, 0.08, 0.32], dark, n(16), n(5), 3); on.roll([[-0.52, 1.36, 0], [-0.16, 1.36, 0.37], [0.2, 1.36, 0], [-0.16, 1.36, -0.37]], () => 0.05, dark, n(14), 6, true);
  on.ball([-0.1, 0.86, 0.28], [0.15, 0.15, 0.05], g("#f2c14a", m, MADE.cloth), n(8), n(5), 5);
}
export const FOOD: Record<string, (on: Kiln, m: More, n: (k: number) => number) => void> = { egg, corn, onion, fish, boot };
