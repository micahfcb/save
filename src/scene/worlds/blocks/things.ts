/** All that stands in Block Town: houses, gates, piles and drums of the layout, and big toys behind the mat. Two draw calls. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, WorldSpec } from "../../../contract.ts";
import { arch, BARE, DECAL, GUM, half, IRON, put, roof, Woodshop, type Paint } from "./wood.ts";
import { RIM } from "./light.ts";

const TEAL = "#2fae9f", VIOLET = "#7a5cd0", PINK = "#e58fb8", BUTTER = "#efcb62", SKY = "#5f9fd6", LEAF = "#7fb35a", BLUE = "#3b62c8", CREAM = "#f3e6c8", RAW = "#d9a86a", INK = "#4a4272";
const then = (a: Matrix4, b: Matrix4) => a.clone().multiply(b);
/** A solid's turn is a heading. Its front looks along +z here. */
const placeOf = (s: Solid) => put(s.pos[0], 0, s.pos[2], -s.turn);
/** Bone 0 stands still. A drum has its own bone, because it swings when somebody bounces off it. */
export function buildThings(spec: WorldSpec, fine: boolean): BufferGeometry {
  const on = new Woodshop(), n = fine ? 16 : 9; let drums = 0;
  spec.solids.forEach((s, i) => {
    const at = placeOf(s), to = (x: number, y: number, z: number, turn = 0) => on.at(then(at, put(x, y, z, turn)));
    if (s.look === "house") {
      const [wall, cap, base] = [[PINK, BLUE, TEAL], [TEAL, VIOLET, BUTTER], [SKY, LEAF, PINK], [BUTTER, BLUE, VIOLET]][i % 4];
      to(0, 0.62, 0).block(2.8, 1.24, 2.4, { color: base, decal: DECAL.star, on: 1 }, 0.07); to(0.04, 1.96, 0, 0.04).block(2.45, 1.42, 2.15, { color: wall, decal: DECAL.window }, 0.07); to(0, 2.68, 0, -0.03).sawn(roof(2.95, 1.5), 2.35, { color: cap, worn: 0.35 }, false, 0.07); to(0.72, 3.62, -0.3).block(0.42, 0.95, 0.42, { color: CREAM, worn: 0.35 }, 0.05);
    } else if (s.look === "gate") {
      const [leg, bow, top] = [[VIOLET, BUTTER, TEAL], [TEAL, PINK, BLUE], [SKY, VIOLET, BUTTER], [PINK, SKY, LEAF]][i % 4];
      for (const x of [-1.62, 1.62]) { to(x, 0.95, 0).round(0.54, 1.9, { color: leg }, n + 4, 0.06); to(x, 0.07, 0).block(1.16, 0.14, 1.24, { color: CREAM }, 0.04); to(x, 1.98, 0).block(1.16, 0.16, 1.2, { color: CREAM }, 0.04); }
      to(0, 2.06, 0).sawn(arch(4.4, 1.35, 1.02, fine ? 14 : 8), 1.15, { color: bow, worn: 0.3 }, (k) => k >= 5, 0.06); to(0, 3.42, 0).sawn(half(0.95, fine ? 16 : 9), 1, { color: top, worn: 0.3 }, (k) => k > 0 && k < (fine ? 16 : 9), 0.06); for (const x of [-1.75, 1.75]) to(x, 3.42, 0).sawn(roof(0.85, 0.95), 0.85, { color: top, worn: 0.35 }, false, 0.05);
    } else if (s.look === "pile") {
      to(-0.62, 0.55, 0.1, 0.12).block(1.15, 1.1, 1.15, { color: SKY, decal: DECAL.plane }, 0.06); to(0.66, 0.5, -0.05, -0.2).block(1, 1, 1.05, { color: PINK, decal: DECAL.moon }, 0.06); to(0, 1.55, 0, 0.35).block(1.05, 0.95, 1, { color: BUTTER, decal: DECAL.star }, 0.06); to(0.1, 2.02, 0, 0.35).sawn(half(0.5, fine ? 12 : 7), 0.8, { color: LEAF, worn: 0.35 }, (k) => k > 0 && k < (fine ? 12 : 7), 0.05); to(0.15, 0.24, 0.95, 0.5).round(0.24, 0.48, { color: VIOLET }, n, 0.04);
    } else {
      const bone = ++drums, coat: Paint = { color: [VIOLET, TEAL, BLUE, PINK][bone % 4], bone, worn: 0.3 };
      to(0, 0.72, 0).round(1.26, 1.2, coat, fine ? 24 : 14, 0.05); for (const y of [0.14, 1.3]) to(0, y, 0).round(1.35, 0.2, { color: CREAM, bone }, fine ? 24 : 14, 0.05); to(0, 1.42, 0).round(1.2, 0.12, { color: "#f8f1e2", is: GUM, bone }, fine ? 24 : 14, 0.03);
      const m = fine ? 10 : 6; for (let k = 0; k < m; k++) { const a = k / m * 6.2832; to(Math.cos(a) * 1.29, 0.72, Math.sin(a) * 1.29, -a + Math.PI / 2).block(0.07, 1.05, 0.05, { color: BUTTER, is: IRON, bone }, 0.015); }
    }
  });
  return on.done();
}
/** Behind the mat: big blocks, a train, a crane of sticks, and towers that somebody has begun. None of it can be reached. */
export function buildToys(fine: boolean): BufferGeometry {
  const on = new Woodshop(), n = fine ? 18 : 10, coats = [TEAL, VIOLET, PINK, BUTTER, SKY, LEAF, BLUE]; let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const count = fine ? 22 : 14;
  for (let i = 0; i < count; i++) {
    const a = (i + 0.5) / count * 6.2832 + (r() - 0.5) * 0.1, q = RIM + 5 + r() * 9, size = 1.7 + r() * 1.5, high = 1 + Math.floor(r() * 3.2), at = put(Math.sin(a) * q, 0, -Math.cos(a) * q, -a + (r() - 0.5) * 0.7); let y = 0;
    for (let k = 0; k < high; k++) { const h = size * (0.75 + r() * 0.5), w = size * (1.25 - k * 0.12); on.at(then(at, put((r() - 0.5) * 0.3, y + h / 2, 0, (r() - 0.5) * 0.3))).block(w, h, w, { color: coats[Math.floor(r() * 7)], decal: [DECAL.star, DECAL.plane, DECAL.window, DECAL.ball, DECAL.moon, DECAL.ring, DECAL.none][Math.floor(r() * 7)], worn: 0.3 }, 0.09); y += h; }
    const t = r(), color = coats[Math.floor(r() * 7)], top = on.at(then(at, put(0, y, 0))); if (t < 0.4) top.sawn(roof(size * 1.3, size * 0.8), size * 1.1, { color, worn: 0.35 }, false, 0.09); else if (t < 0.65) top.sawn(half(size * 0.6, n / 2), size, { color, worn: 0.35 }, (k) => k > 0 && k < n / 2, 0.08); else if (t < 0.85) on.at(then(at, put(0, y + size * 0.5, 0))).round(size * 0.3, size, { color }, n, 0.07);
  }
  // A wooden train goes round behind the town: an engine and two cars.
  [[-0.62, TEAL, true], [-0.49, BUTTER, false], [-0.365, PINK, false]].forEach(([a, color, engine]) => {
    const h = a as number, q = RIM + 2.4, at = put(Math.sin(h) * q, 0, -Math.cos(h) * q, -h), to = (x: number, y: number, z: number, lean = 0) => on.at(then(at, put(x, y, z, 0, lean)));
    to(0, 0.85, 0).block(2.8, 0.34, 1.5, { color: RAW, is: BARE }, 0.05); for (const x of [-0.85, 0.85]) for (const z of [-0.72, 0.72]) to(x, 0.5, z, Math.PI / 2).round(0.5, 0.24, { color: INK }, n, 0.05);
    if (engine) { to(-0.4, 1.62, 0).at(then(at, put(-0.35, 1.62, 0, 0, 0, Math.PI / 2))).round(0.6, 1.7, { color: color as string }, n, 0.07); to(0.85, 1.95, 0).block(0.95, 1.85, 1.35, { color: BLUE, decal: DECAL.window }, 0.07); to(0.85, 2.95, 0).block(1.2, 0.2, 1.6, { color: BUTTER }, 0.05); to(-0.85, 2.5, 0).round(0.24, 0.75, { color: VIOLET }, n, 0.05); }
    else { to(0, 1.5, 0).block(2.4, 1, 1.3, { color: color as string, decal: DECAL.star, on: 3 }, 0.07); for (const [x, c] of [[-0.6, TEAL], [0.45, VIOLET]] as const) to(x, 2.3, 0).ball(0.5, 0.5, 0.5, { color: c }, n); }
  });
  return on.done();
}
