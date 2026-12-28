/**
 * What moves in the bunk rocket, as one mesh: three planet lamps on strings, three levers, the toys that float while there is no gravity, and two paper planes that fly their rounds through the room.
 * It only reads the state: `state.idea` in the waves (sim/bosses/zorp-rug.ts), the boss in the fight (sim/bosses/zorp.ts).
 */
import { Matrix4, Mesh, type Vector4 } from "three";
import type { GameState, V3 } from "../../../contract.ts";
import { HANG, LAMP, LAMPS, LEVER, LEVERS } from "../../../sim/bosses/zorp-places.ts";
import { look } from "../../kit.ts";
import { HUES } from "./floor.ts";
import { Forge, spot } from "./forge.ts";
import { CARD, COTTON, GLOW, KNIT, LAMP as PAPER, METAL, PLASTIC, WOOD, stuff } from "./stuff.ts";
import { INK, roundLine, st, starLine } from "./things.ts";

export const BALLS = 0, FEET = 3, HANDLES = 6, TOYS = 9;
/** String and middle of each lamp: they hang from this height. The ball ends at HANG. */
const TOP = 15, R = [1.12, 1.0, 1.05] as const, STAND = 0.62;
/** Toys: where they lie, how they are turned, half their height, and how high they float. None of them is in anybody's way. */
const LIE: readonly (readonly [number, number, number, number, number])[] = [
  [-9.6, -5.6, 0.5, 0.28, 3.2], [-8.2, -6.6, 0.9, 0.28, 2.5], [9.2, -6.2, -0.4, 0.42, 3.4], [8.0, -9.4, 0.2, 0.42, 2.7], [-10.4, 3.4, 0.3, 0.42, 3.0], [10.6, 2.6, 1.2, 0.36, 3.6], [-11.2, -1.6, 1.4, 0.16, 2.4], [11.2, -1.2, -0.9, 0.16, 3.1],
  [-8.4, 11.2, 2.2, 0.36, 2.2], [8.8, 11.0, -0.6, 0.3, 2.6], [-6.8, -10.6, 0.1, 0.36, 3.8], [5.8, -11.4, 0.8, 0.28, 3.0], [-15.4, 1.2, 0.4, 0.42, 3.2], [15.6, -2.2, 0.7, 0.3, 2.8],
];
const PLANES = TOYS + LIE.length, PARTS = PLANES + 2;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

/** A slipper of fleece, one of a pair. Also a hero of the floating. */
function slipper(f: Forge, b: number, c: string, low: boolean): void { const n = low ? 9 : 16; f.egg([0, -0.06, 0], [0.42, 0.22, 0.78], st(c, KNIT, 0, b), n, low ? 5 : 8, 0.85).egg([0, 0.10, 0.22], [0.40, 0.26, 0.50], st(c, KNIT, 0, b), n, low ? 5 : 8).egg([0, -0.22, 0], [0.45, 0.07, 0.82], st(INK.cream, CARD, 0, b), n, 4).egg([0, 0.12, -0.34], [0.26, 0.10, 0.28], st(INK.ink, KNIT, 0, b), 9, 5).egg([0, 0.36, 0.42], [0.17, 0.17, 0.17], st(INK.cream, KNIT, 0, b), 8, 6); }
function toys(f: Forge, low: boolean): void {
  const n = low ? 9 : 18, b = (i: number) => TOYS + i; f.place(); slipper(f, b(0), INK.coral, low); slipper(f, b(1), INK.coral, low);
  const block = (i: number, c: string, d: string, star: boolean) => { f.place().brick([0, 0, 0], [0.84, 0.84, 0.84], 0.09, st(c, WOOD, i, b(i))); for (const q of [0, 1, 2, 3]) f.place(spot(0, 0, 0, (q * Math.PI) / 2).multiply(spot(0, 0, 0.42))).press(star ? starLine(0.28, 0.13, 5) : roundLine(0.23, low ? 8 : 14), 0.025, st(d, PLASTIC, 0, b(i))); };
  block(2, INK.teal, INK.cream, true); block(3, INK.amber, INK.cream, false); block(4, INK.pink, INK.cream, true); block(12, INK.sky, INK.cream, false);
  // A ball of wool with a loose end.
  f.place().egg([0, 0, 0], [0.38, 0.38, 0.38], st(INK.amber, KNIT, 0, b(5)), n, low ? 6 : 10); for (let i = 0; i < 3; i++) f.place(spot(0, 0, 0, i * 1.1, 1, 0.5 + i * 0.7)).tube(roundLine(0.385, low ? 10 : 18).map(([x, y]): V3 => [x, y, 0]), 0.035, 4, st("#ffd88a", KNIT, 0, b(5)), true); f.place().tube([[0.2, -0.33, 0.2], [0.55, -0.35, 0.3], [0.75, -0.34, 0.05], [1.05, -0.35, 0.2]], 0.035, 4, st("#ffd88a", KNIT, 0, b(5)));
  // Pencils.
  for (const [i, c] of [[6, INK.coral], [7, INK.teal]] as const) { f.place(spot(0, 0, 0, 0, 1, Math.PI / 2)).lathe([[0.001, -0.98], [0.12, -0.98], [0.14, -0.9], [0.14, -0.78], [0.13, -0.76], [0.13, 0.62], [0.045, 0.90], [0.001, 1.0]], low ? 6 : 6, (k) => (k < 3 ? st(INK.pink, PLASTIC, 0, b(i)) : k === 3 ? st(INK.brass, METAL, 0, b(i)) : k < 5 ? st(c, PLASTIC, 0, b(i)) : k === 5 ? st("#e8c48c", WOOD, 0.3, b(i)) : st(INK.ink, CARD, 0, b(i)))); }
  // A mug with a planet on it, socks, a rubber duck out of the tub, a book.
  f.place().lathe([[0.001, -0.34], [0.30, -0.36], [0.33, 0.30], [0.30, 0.36], [0.26, 0.30], [0.25, -0.2], [0.001, -0.22]], n, (k) => st(k > 3 ? "#7a4a2a" : INK.sky, PLASTIC, 0, b(8))).tube([[0.32, 0.18, 0], [0.55, 0.14, 0], [0.55, -0.14, 0], [0.32, -0.18, 0]], 0.055, low ? 4 : 7, st(INK.sky, PLASTIC, 0, b(8))); f.place(spot(0, 0, 0.32)).press(roundLine(0.15, low ? 8 : 14), 0.02, st(INK.amber, PLASTIC, 0, b(8)));
  for (const [i, c, d] of [[9, INK.cream, INK.teal], [13, INK.cream, INK.coral]] as const) { f.place().tube([[0, 0.02, -0.75], [0, 0.0, -0.3], [0.02, -0.02, 0.06], [0.28, -0.02, 0.30], [0.55, -0.02, 0.34]], (k) => 0.20 + 0.03 * Math.sin(k * 3), low ? 6 : 10, st(c, KNIT, 0, b(i))).egg([0.55, -0.02, 0.34], [0.23, 0.22, 0.23], st(d, KNIT, 0, b(i)), 9, 6).tube([[0, 0.02, -0.62], [0, 0.02, -0.80]], 0.235, low ? 6 : 10, st(d, KNIT, 0, b(i))).tube([[0, 0.0, -0.36], [0, 0.0, -0.46]], 0.225, low ? 6 : 10, st(d, KNIT, 0, b(i))).tube([[0, 0.0, -0.12], [0, 0.0, -0.22]], 0.225, low ? 6 : 10, st(d, KNIT, 0, b(i))); }
  f.place().egg([0, -0.06, 0], [0.32, 0.26, 0.42], st("#ffd23e", PLASTIC, 0, b(10)), n, low ? 6 : 10).egg([0, 0.28, 0.20], [0.22, 0.22, 0.22], st("#ffd23e", PLASTIC, 0, b(10)), n, low ? 5 : 9).egg([0, 0.24, 0.43], [0.10, 0.05, 0.10], st(INK.coral, PLASTIC, 0, b(10)), 8, 5).egg([0, 0.08, -0.42], [0.12, 0.10, 0.14], st("#ffd23e", PLASTIC, 0, b(10)), 7, 5); for (const q of [1, -1]) f.egg([q * 0.10, 0.34, 0.38], [0.035, 0.045, 0.03], st(INK.ink, PLASTIC, 0, b(10)), 6, 4);
  f.place().brick([0, 0, 0], [1.15, 0.22, 1.5], 0.04, st(INK.navy, CARD, 0, b(11))).brick([0.05, 0, 0.02], [1.12, 0.15, 1.44], 0.02, st(INK.white, CARD, 0, b(11))); f.place(spot(0, 0.112, 0, 0, 1, -Math.PI / 2)).press(starLine(0.34, 0.16, 5), 0.015, st(INK.glow, GLOW, 0, b(11)));
}
/** One lamp, its middle at the origin: 0 the moon, 1 the planet with the ring, 2 the striped one. */
export function lampShape(f: Forge, i: number, b: number, low: boolean): void {
  const n = low ? 16 : 32, m = low ? 10 : 18, r = R[i], hue = HUES[i]; f.egg([0, 0, 0], [r, r * (i === 2 ? 0.96 : 1), r], st(hue, PAPER, 0, b), n, m); f.lathe([[0.30, r * 0.94], [0.32, r * 1.02], [0.16, r * 1.08], [0.05, r * 1.22]], low ? 8 : 14, st(INK.honey, WOOD, 0.2, b));
  if (i === 0) for (const [a, y, q] of [[0.3, 0.35, 0.26], [-0.5, -0.1, 0.20], [0.75, -0.35, 0.17], [-1.4, 0.45, 0.22], [2.4, 0.1, 0.25], [-2.5, -0.3, 0.2]]) { const c = Math.cos(Math.asin(y)); f.place(spot(Math.sin(a) * c * r * 0.985, y * r * 0.985, Math.cos(a) * c * r * 0.985, a, 1, -Math.asin(y))).lathe([[q, 0], [q * 0.9, 0.035], [q * 0.72, 0.01]].map(([x, z]) => [x, z] as const), 4, st(hue, PAPER, 0, b)); f.egg([0, 0, 0], [q, q, 0.05], st("#e9b04a", PAPER, 0, b), low ? 8 : 14, 5); f.place(); }
  if (i === 1) for (const flip of [false, true]) f.place(spot(0, 0, 0, 0, 1, 0.42, 0.18)).net([1.32, 1.6, 1.62, 2.0].map((q) => Array.from({ length: n }, (_, k): V3 => { const a = (k / n) * Math.PI * 2; return [Math.cos(a) * q * r, flip ? -0.02 : 0.02, Math.sin(a) * q * r]; })), (j) => st(j < 2 ? INK.amber : INK.coral, PAPER, 0, b), true, flip);
  if (i === 2) for (const [y, w] of [[0.42, 0.10], [0.02, 0.14], [-0.44, 0.09]]) f.place().lathe([y - w, y, y + w].map((q) => [Math.sqrt(1 - q * q) * r * 1.012, q * r * 0.96] as const), n, st("#8a6cf0", PAPER, 0, b));
  f.place();
}
/** The foot of a lever: a wooden box with a brass slot and a dial in its color. The handle turns around y 0.62. */
export function leverFoot(f: Forge, i: number, b: number, low: boolean): void {
  const n = low ? 10 : 18, hue = HUES[i]; f.brick([0, 0.30, 0], [1.25, 0.6, 1.35], 0.12, st(INK.honey, WOOD, 0.4, b)).brick([0, 0.06, 0], [1.5, 0.14, 1.6], 0.05, st(INK.honeyDark, WOOD, 0.7, b)).brick([0, 0.61, 0], [0.34, 0.06, 1.05], 0.02, st(INK.brass, METAL, 0, b)); for (const q of [1, -1]) f.brick([q * 0.27, 0.70, 0], [0.16, 0.26, 0.6], 0.06, st(hue, PLASTIC, 0, b)); f.place(spot(0, 0.32, 0.68)).press(starLine(0.21, 0.1, 5), 0.03, st(hue, GLOW, 0, b)); void n; f.place();
}
export function leverHand(f: Forge, i: number, b: number, low: boolean): void { const n = low ? 7 : 12; f.tube([[0, 0, 0], [0, 1.25, 0]], 0.115, n, st(INK.brass, METAL, 0, b)).lathe([[0.15, 0.55], [0.19, 0.62], [0.19, 0.72], [0.15, 0.79]], n, st(INK.cream, PLASTIC, 0, b)).egg([0, 1.50, 0], [0.36, 0.36, 0.36], st(HUES[i], PLASTIC, 0, b), low ? 12 : 22, low ? 8 : 14); }

export function createMoving(low: boolean): { mesh: Mesh; frame(dt: number, state: GameState, time: number, floor: { rugs: Vector4[]; lamps: Vector4[]; pulls: Vector4[] }): void; dispose(): void } {
  const f = new Forge(0, low);
  for (let i = 0; i < 3; i++) { f.place(); lampShape(f, i, BALLS + i, low); f.tube([[0, R[i] * 1.2, 0], [0, TOP - HANG - R[i] + 3, 0]], 0.035, 4, st(INK.cream, KNIT, 0, BALLS + i)); leverFoot(f, i, FEET + i, low); leverHand(f, i, HANDLES + i, low); }
  toys(f, low);
  for (let i = 0; i < 2; i++) { const b = PLANES + i, p = st([INK.white, "#ffd9a8"][i], CARD, 0, b), d = st(["#cfc4a8", "#e0a860"][i], CARD, 0, b), tip: V3 = [0, 0.1, 1.5]; f.place(); for (const q of [1, -1]) { const wing: V3 = [q * 0.95, 0.28, -0.9], root: V3 = [q * 0.12, 0.16, -0.9], keel: V3 = [0, -0.36, -0.8]; f.quad(tip, wing, root, root, p).quad(tip, root, wing, wing, d).quad(tip, root, keel, keel, d).quad(tip, keel, root, root, d); } }
  const g = f.done(), m = stuff({ parts: PARTS }), mesh = new Mesh(g, m), part = m.uniforms.uPart.value as Matrix4[], lit = m.uniforms.uLit.value as number[]; mesh.name = "moving"; mesh.frustumCulled = false;
  const none = (i: number) => part[i].makeScale(0, 0, 0), warm = [0, 0, 0], lean = [0.55, 0.55, 0.55], there = [0, 0, 0], rugs = [0, 0], high = LIE.map(() => 0), fall = LIE.map(() => 0); let float = 0;
  /** A lever at a place: how big, and how far it is pulled. */
  function lever(i: number, x: number, z: number, big: number, act: string, t: number, now: boolean, dt: number, time: number): void {
    if (big <= 0.01) { none(FEET + i); none(HANDLES + i); return; } const goal = act === "pulled" ? (t < 0.9 ? -0.75 : 0.55) : 0.55; lean[i] += (goal - lean[i]) * Math.min(1, dt * (act === "pulled" && t < 0.9 ? 22 : 5)); const pop = spot(x, 0, z, 0, big * (now ? 1.06 + 0.05 * Math.sin(time * 8) : 1));
    part[FEET + i].copy(pop); part[HANDLES + i].copy(pop).multiply(spot(0, STAND, 0, 0, 1, -lean[i] * 0.8 + (now ? 0.10 * Math.sin(time * 8) : 0))); lit[HANDLES + i] = now ? 0.55 + 0.35 * Math.sin(time * 8) : act === "ready" ? 0.12 : 0; lit[FEET + i] = now ? 0.3 : 0;
  }
  return {
    mesh, dispose() { g.dispose(); m.dispose(); },
    frame(dt, state, time, floor) {
      const b = state.boss?.id === "zorp" ? state.boss : null, h = Math.min(dt, 0.05), idea = state.idea, end = state.phase === "won" || b?.act === "jailed";
      let g01 = b ? (b.x.g ?? 0) : 0; if (!b && idea) g01 = 0.55 * Math.max(idea.x.g0 ?? 0, idea.x.g1 ?? 0); if (end) g01 = 0.45 + 0.15 * Math.sin(time * 0.9);
      for (let i = 0; i < 3; i++) {
        // Lamps come down on their strings, and go up again when their round is over. In the end all three hang there. In the waves they are high up.
        const o = b?.parts?.[LAMP + i], hang = end ? 1 : !o ? 0 : o.act === "up" ? 0 : o.act === "down" ? soft(o.t / o.dur) : 1; there[i] += (hang - there[i]) * Math.min(1, dt * (o?.act === "down" ? 30 : 4)); const k = there[i], [x, , z] = LAMPS[i], basks = b?.act === "bask" && b.x.lamp === i, bright = basks ? 1 : end ? 0.8 : 0.42; warm[i] += (bright * k - warm[i]) * Math.min(1, dt * 5);
        const swing = o?.act === "bump" ? 0.17 * Math.exp(-o.t * 1.5) * Math.sin(o.t * 6.5) : 0, y = HANG + R[i] + (1 - k) * 5.5, push = o?.act === "bump" ? 0.30 * Math.exp(-o.t * 7) : 0; part[BALLS + i].copy(spot(x, TOP, z, 0, 1, 0.018 * Math.sin(time * 0.8 + i * 2) + swing, swing * 0.6)).multiply(spot(0, y - TOP + push, 0, time * 0.12 + i, [1 + push * 0.4, 1 - push, 1 + push * 0.4])); lit[BALLS + i] = 0.12 + 0.55 * warm[i] + push * 0.6;
        floor.lamps[i].z = k * (0.55 + 0.45 * warm[i]); floor.lamps[i].w += ((basks ? 1 : 0) - floor.lamps[i].w) * Math.min(1, dt * 6);
        const s = look.uSpot.value[i], q = look.uSpotLook.value[i]; s.set(x, y - 0.9, z, (0.35 + 0.65 * warm[i]) * (0.35 + 0.65 * k)); if (i === 0) q.set(1.9, 1.25, 0.55, 5.6); else if (i === 1) q.set(0.55, 1.45, 1.25, 5.0); else q.set(1.6, 0.75, 1.35, 5.0);
      }
      for (let i = 0; i < 3; i++) {
        const o = b ? b.parts?.[LEVER + i] : idea?.parts[i]; if (!o || o.act === "off" || i > (b ? 2 : 1) || end) { none(FEET + i); none(HANDLES + i); floor.pulls[i].z = Math.max(0, floor.pulls[i].z - h * 3); if (i < 2) { rugs[i] = Math.max(0, rugs[i] - h * 2); floor.rugs[i].z = soft(rugs[i]); } continue; }
        const big = o.act === "out" ? 1 - Math.exp(-6 * o.t / o.dur) * Math.cos(o.t / o.dur * 12) : 1; if (b) { floor.pulls[i].z = soft(big); if (i < 2) { rugs[i] = Math.max(0, rugs[i] - h * 2); floor.rugs[i].z = soft(rugs[i]); } lever(i, LEVERS[i][0], LEVERS[i][2], Math.max(0, big), o.act, o.t, o.act === "ready" && b.act === "bask" && b.x.lamp === i && !b.x.boots, dt, time); continue; }
        rugs[i] = Math.min(1, rugs[i] + h * 1.6); floor.pulls[i].z = 0; floor.rugs[i].set(o.pos[0], o.pos[2], soft(rugs[i]), idea!.x[`g${i}`] ?? 0); lever(i, o.pos[0], o.pos[2], Math.max(0, big), o.act, o.t, o.act === "ready" && state.hint === "rug", dt, time);
      }
      // Toys: they rise one after the other, turn slowly, and plop down again.
      float += (g01 - float) * Math.min(1, dt * 9);
      LIE.forEach(([x, z, yaw, half, up], i) => {
        const goal = soft(float * 1.5 - (i % 5) * 0.12) * up; if (goal >= high[i] - 0.02) { high[i] += (goal - high[i]) * Math.min(1, dt * 5); fall[i] = 0; } else { fall[i] += 16 * h; high[i] = Math.max(goal, high[i] - fall[i] * h); if (high[i] <= goal) fall[i] = 0; }
        const k = clamp(high[i] / up), s = i % 2 ? 1 : -1; part[TOYS + i].copy(spot(x + 0.3 * k * Math.sin(time * 0.7 + i), half + high[i] + 0.12 * k * Math.sin(time * 1.3 + i * 2), z, yaw + s * k * (0.9 + 0.3 * Math.sin(time * 0.6 + i)), 1.12, s * k * (0.7 + 0.25 * Math.sin(time * 0.8 + i)), k * 0.6 * Math.sin(time * 0.5 + i * 3)));
      });
      for (let i = 0; i < 2; i++) { const w = [0.20, -0.15][i], a = time * w + i * 2.4, r = 19 + i * 4 + 2.5 * Math.sin(a * 2), y = 6.2 + i * 1.6 + 1.3 * Math.sin(a * 3 + i); part[PLANES + i].copy(spot(Math.sin(a) * r, y, -Math.cos(a) * r, Math.sign(w) * (Math.PI / 2) - a, 1.15, -0.20 * Math.cos(a * 3 + i), -Math.sign(w) * 0.35)); }
    },
  };
}
