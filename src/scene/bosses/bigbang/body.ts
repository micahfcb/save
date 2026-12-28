/**
 * The Big Bang: a ball of dark glass with a small universe in it, and a broken corona of stained glass around it that never holds still. Eyes, thick golden brows and a mouth that is far too large for him sit on the glass.
 * White gloves with golden cuffs fly beside him, and he stands in silver space boots. From the second round on bits of the old pictures circle around him. Everything that moves has its own number. The front is +z, he is 2 m high at size 1.
 */
import { Matrix4, Vector3, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Forge, spot } from "../../worlds/bang/forge.ts";
import { BRASS, CAPE_GLASS, EYE, GALAXY, GLOW, NACRE, PAPER, PANE, SATIN, TIN, WAX } from "../../worlds/bang/stuff.ts";
import { shard } from "../../worlds/bang/inlay.ts";
import { INK, crayon, st, starLine } from "../../worlds/bang/things.ts";

export const BALL = 0, MANE = 1, /** Three groups of flames, one after the other. */ MANES = 3, MOUTH = 4, GRIN = 5, PUPIL = 6, LID = 8, BROW = 10, HAND = 12, FOOT = 14, BITS = 16, /** Rings of his voice. */ VOICE = 20, CHEEK = 24, PARTS = 26, /** Only the hero: his cape, and the ring that runs over the floor when he stamps. */ CAPE = 26, RING = 27, HERO_PARTS = 28;
/** The middle of the ball, and its radius. */
export const MID = 1.0, R = 0.8;
export const EYES: readonly V3[] = [[0.27, 0.20, 0.62], [-0.27, 0.20, 0.62]], EYE_R = 0.25, LIPS: V3 = [0, -0.22, 0.70];
const GLASS = [
  ["#bb2b53", "#f67459"], ["#ed9d2b", "#ffda73"], ["#5447ac", "#a676cd"],
  ["#167b86", "#65cbb9"], ["#9c276b", "#e96ca5"], ["#2b4c9f", "#527ad9"],
] as const;

// Broken radial clusters leave clear gaps. The longest points sit above his left brow
// and beside the opposite cheek. The three original mane bones still breathe and turn.
const CORONA = [
  [-2.82, .43, .26, -.27, -.23], [-2.32, .45, .30, -.34, .10],
  [-1.98, .64, .29, -.49, .08], [-1.66, .45, .24, -.32, -.24],
  [-1.20, .58, .27, -.29, -.15], [-.79, .69, .36, -.31, .04],
  [-.43, .53, .30, -.21, .18], [-.12, .75, .32, -.21, -.06],
  [.13, .45, .23, .26, -.30], [.46, .36, .22, .30, -.14],
  [.74, .50, .27, .30, .08], [1.04, .57, .35, .42, -.16],
  [1.43, .65, .31, .36, .16], [1.78, .42, .27, .40, -.12],
  [2.11, .52, .26, .28, .12], [2.63, .31, .22, .24, -.19],
] as const;

function mane(f: Forge, low: boolean, hero: boolean): void {
  CORONA.forEach(([angle, height, width, sweep, depth], i) => {
    const d = new Vector3(Math.sin(angle), Math.cos(angle), depth).normalize();
    const right = new Vector3(Math.cos(angle), -Math.sin(angle), 0);
    const front = new Vector3().crossVectors(right, d);
    const at = new Matrix4().makeBasis(right, d, front).setPosition(d.x * .65, d.y * .65, d.z * .65);
    shard(f.place(at), width * (hero ? .93 : 1), height * (hero ? .76 : 1), sweep, GLASS[i % GLASS.length], MANE + i % MANES);
    if (!low && i % 3 === 1 && (!hero || d.y > .2)) {
      const satellite = at.clone().multiply(spot(width * .63, height * .60, -.045, 0, 1, .09, -.18));
      shard(f.place(satellite), width * .34, height * .42, -sweep, GLASS[(i + 2) % GLASS.length], MANE + i % MANES);
    }
  });
  f.place();
}

/** Polished shell in a metal setting around a clear centre. */
function bezel(f: Forge): void {
  const stone = ["#b581b3", "#82bebe", "#e9c1a6", "#bbb1df", "#90bdcb", "#9884ba"];
  const cuts = 14;
  const at = (radius: number, a: number, lift = 0): V3 => [
    radius * Math.cos(a), radius * Math.sin(a), Math.sqrt(Math.max(.01, R * R - radius * radius)) + lift,
  ];
  for (let i = 0; i < cuts; i++) {
    if (i === 1 || i === 7) continue;
    const a = i / cuts * Math.PI * 2, b = (i + .91) / cuts * Math.PI * 2;
    const mid = (a + b) / 2, spread = .064 + .017 * Math.sin(i * 2.4);
    const left = .671 + .028 * Math.sin(i * 3.1), right = .674 + .024 * Math.cos(i * 2.3);
    const outer = .794;
    const points = [at(left, a), at(outer, a), at(outer, b), at(right, b), at(.625 + spread * .28, mid)];
    const center = at(.724, mid, .062);
    const metal = st("#ad805a", BRASS, undefined, BALL);
    const pearl = st(stone[i % stone.length], NACRE, undefined, BALL);
    for (let j = 0; j < points.length; j++) {
      const p = points[j], q = points[(j + 1) % points.length];
      const top = ([x, y, z]: V3): V3 => [x * .96 + center[0] * .04, y * .96 + center[1] * .04, z + .027];
      f.quad(p, q, top(q), top(p), metal).quad(top(p), top(q), center, center, pearl);
    }
  }
}

/** A glove with four fat fingers and a golden cuff. The fingers point up, the palm to the front. */
export function glove(f: Forge, b: number, s: number, low: boolean, white = "#fff8ee"): void {
  const w = st(white, NACRE, undefined, b), n = low ? 8 : 18; f.egg([0, 0.02, 0], [0.165, 0.17, 0.12], w, n, low ? 5 : 8); for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.36; f.tube([[Math.sin(a) * 0.10, 0.12, 0.01], [Math.sin(a) * 0.20, 0.24, 0.035], [Math.sin(a) * 0.23, 0.32, 0.075]], (k) => 0.066 - 0.012 * k, low ? 5 : 10, w).egg([Math.sin(a) * 0.23, 0.325, 0.078], [0.056, 0.056, 0.056], w, low ? 6 : 12, low ? 4 : 8); } f.tube([[-s * 0.11, 0.0, 0.03], [-s * 0.21, 0.07, 0.08], [-s * 0.23, 0.14, 0.11]], 0.06, low ? 5 : 8, w).egg([-s * 0.23, 0.145, 0.11], [0.06, 0.06, 0.06], w, low ? 6 : 12, low ? 4 : 8);
  f.lathe([[0.10, -0.24], [0.15, -0.22], [0.17, -0.14], [0.13, -0.10]], n, st(INK.gold, BRASS, undefined, b));
}
/** A cape of satin that hangs from his shoulders, with the star of the team. It hugs the ball above and flies out below. */
function cape(f: Forge, low: boolean): void {
  const n = low ? 9 : 19, m = low ? 5 : 10, at = (u: number, v: number, up = 0): V3 => { const a = u * (0.80 + 0.30 * v), y = 0.36 - 1.10 * v + 0.10 * u * u * v, hug = Math.sqrt(Math.max(0.05, R * R - y * y)), r = (y > 0 ? hug : R) + 0.03 + 0.16 * v * v + 0.05 * v * Math.cos(u * 11) + up; return [Math.sin(a) * r, y, -Math.cos(a) * r]; }, blue = st("#17719e", CAPE_GLASS, undefined, CAPE), rows = (v0: number, v1: number, k: number, up: number) => Array.from({ length: k + 1 }, (_, j) => Array.from({ length: n }, (_, i) => at((i / (n - 1)) * 2 - 1, v0 + ((v1 - v0) * j) / k, up)));
  f.place().net(rows(0, 0.9, m, 0), blue, false, false).net(rows(0.9, 1, 1, 0), st("#e3aa52", BRASS, undefined, CAPE)).net(rows(0, 1, m, -0.02), st("#781950", CAPE_GLASS, undefined, CAPE), false, true);
  const star = (r: number, up: number, c: string) => { const line = starLine(r, r * 0.5, 5), mid = at(0, 0.46, up + 0.02); line.forEach(([x, y], i) => { const [q, w] = line[(i + 1) % 10], on = (a: number, b: number): V3 => at(-a / 0.78, 0.46 - b / 1.10, up); f.quad(mid, on(q, w), on(x, y), on(x, y), st(c, NACRE, undefined, CAPE)); }); }; star(0.30, 0.012, INK.gold); star(0.24, 0.026, "#fff4c2");
  for (const s of [1, -1]) f.egg([s * 0.55, 0.36, -0.50], [0.075, 0.075, 0.075], st(INK.gold, TIN, undefined, CAPE), 8, 6);
  f.tube(Array.from({ length: low ? 22 : 40 }, (_, i): V3 => { const a = (i / (low ? 22 : 40)) * Math.PI * 2, r = i % 2 ? 0.94 : 1.0; return [Math.sin(a) * r, 0.02, Math.cos(a) * r]; }), 0.05, low ? 4 : 6, st("#ffd05a", GLOW, undefined, RING), true);
}
export function buildBang(low: boolean, hero = false): BufferGeometry {
  const f = new Forge(0, low), n = low ? 20 : 40, side = low ? 5 : 9; f.place().egg([0, 0, 0], [R, R, R], st("#d2a16c", GALAXY, 1.17, BALL), n, low ? 13 : 22);
  bezel(f);
  mane(f, low, hero);
  for (const i of [0, 1]) {
    const [x, y, z] = EYES[i], s = i ? -1 : 1; f.place(spot(x, y, z, s * 0.26)).egg([0, 0, 0], [EYE_R, EYE_R * 1.22, EYE_R * 0.66], st("#ffffff", EYE, undefined, BALL), low ? 14 : 28, low ? 9 : 18); f.place();
    // Pupil and lid turn around the middle of the eye.
    f.egg([0, 0, EYE_R * 0.63 - .025], [.142, .173, .042], st(hero ? "#2a8c9d" : "#865095", PANE, undefined, PUPIL + i), low ? 9 : 16, low ? 6 : 10);
    f.egg([0, 0, EYE_R * 0.63], [0.105, 0.135, 0.05], st("#1a0f33", EYE, undefined, PUPIL + i), low ? 10 : 18, low ? 7 : 11); f.egg([0.035, 0.05, EYE_R * 0.63 + 0.042], [0.034, 0.04, 0.014], st("#ffffff", GLOW, undefined, PUPIL + i), 6, 4);
    const half = low ? 9 : 14; f.net(Array.from({ length: 5 }, (_, j) => { const p = (j / 4) * Math.PI * 0.52; return Array.from({ length: half }, (_, k): V3 => { const a = (k / half) * Math.PI * 2, r = EYE_R * 1.10; return [Math.sin(a) * Math.cos(p) * r, Math.sin(p) * r * 1.22, Math.cos(a) * Math.cos(p) * r * 0.86]; }); }), st("#593071", PANE, undefined, LID + i), true);
    f.tube([[-0.27, -0.04, 0], [-0.17, 0.015, 0.035], [-0.05, 0.05, 0.05], [0.08, 0.05, 0.05], [0.19, 0.02, 0.035], [0.28, -0.03, 0]], (k) => 0.088 - 0.07 * Math.abs(k - 0.5), side, st("#dd8839", BRASS, undefined, BROW + i)).egg([-0.27, -0.03, 0], [0.053, 0.053, 0.053], st("#dd8839", BRASS, undefined, BROW + i), side, 5).egg([0.28, -0.02, 0], [0.053, 0.053, 0.053], st("#dd8839", BRASS, undefined, BROW + i), side, 5);
    f.egg([0, 0, 0], [0.13, 0.085, 0.05], st("#db607e", NACRE, undefined, CHEEK + i), low ? 10 : 18, low ? 6 : 9);
    glove(f, HAND + i, s, low);
    // Space boots.
    const boot = (c: string, k = NACRE) => st(c, k, undefined, FOOT + i); f.egg([0, 0.10, 0.07], [0.17, 0.12, 0.25], boot("#d9dce6"), low ? 9 : 14, low ? 5 : 9, 0.85).egg([0, 0.035, 0.07], [0.19, 0.045, 0.275], boot("#36234e", PANE), low ? 9 : 14, 4).lathe([[0.125, 0.12], [0.13, 0.24], [0.155, 0.26], [0.155, 0.31], [0.12, 0.32], [0.001, 0.30]], low ? 8 : 14, (k) => boot(k === 2 || k === 1 ? INK.gold : "#d9dce6"));
  }
  // The mouth: a dark board with glowing lips that is pulled open, a tongue, and two teeth with a gap. Shut, only the grin is there.
  const m = low ? 16 : 34; f.place().egg([0, -0.5, 0], [0.5, 0.5, 0.09], st("#2a0618", SATIN, undefined, MOUTH), m, low ? 6 : 8).egg([0, -0.76, 0.045], [0.30, 0.21, 0.08], st("#ff5f7d", SATIN, undefined, MOUTH), 12, 6); for (const q of [1, -1]) f.brick([q * 0.13, -0.13, 0.06], [0.2, 0.2, 0.08], 0.035, st("#fffaf0", EYE, undefined, MOUTH)); f.tube(Array.from({ length: m }, (_, i): V3 => { const a = (i / m) * Math.PI * 2; return [Math.cos(a) * 0.5, -0.5 + Math.sin(a) * 0.5, 0.05]; }), 0.055, side, st("#d38c45", BRASS, undefined, MOUTH), true);
  f.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = -1.15 + i * 0.1917; return [Math.sin(a) * 0.42, 0.14 - Math.cos(a) * 0.20, 0.10 - Math.abs(a) * 0.10]; }), (k) => 0.034 - 0.02 * Math.abs(k - 0.5), side, st("#ffb04a", GLOW, undefined, GRIN));
  if (hero) { cape(f, low); return f.done(); }
  // What circles around him: a planet with a ring, a wax crayon, a star, a folded plane.
  f.place(spot(0, 0, 0, 0, 1, 0.3, 0.3)).egg([0, 0, 0], [0.14, 0.14, 0.14], st(INK.mint, WAX, undefined, BITS), 10, 7).net([0.19, 0.27].map((r) => Array.from({ length: 14 }, (_, i): V3 => { const a = (i / 14) * Math.PI * 2; return [Math.cos(a) * r, 0, Math.sin(a) * r]; })), st(INK.sun, WAX, undefined, BITS), true).net([0.19, 0.27].map((r) => Array.from({ length: 14 }, (_, i): V3 => { const a = (i / 14) * Math.PI * 2; return [Math.cos(a) * r, 0.004, Math.sin(a) * r]; })), st(INK.sun, WAX, undefined, BITS), true, true);
  crayon(f, spot(0, -0.24, 0), 0.5, 0.065, INK.red, true, BITS + 1); f.place(spot(0, 0, -0.03)).press(starLine(0.2, 0.09, 5), 0.06, st(INK.sun, GLOW, undefined, BITS + 2), st(INK.gold, GLOW, undefined, BITS + 2), true);
  { const p = st(INK.cream, PAPER, undefined, BITS + 3), d = st("#e0a860", PAPER, undefined, BITS + 3), tip: V3 = [0, 0.02, 0.34]; f.place(); for (const q of [1, -1]) { const wing: V3 = [q * 0.22, 0.07, -0.2], root: V3 = [q * 0.03, 0.04, -0.2], keel: V3 = [0, -0.08, -0.18]; f.quad(tip, wing, root, root, p).quad(tip, root, wing, wing, d).quad(tip, root, keel, keel, d).quad(tip, keel, root, root, d); } }
  // His voice: thick bows that roll along the floor, as in a drawing. They stand upright, open below.
  const arc = low ? 10 : 18; for (let i = 0; i < 4; i++) f.tube(Array.from({ length: arc }, (_, k): V3 => { const a = Math.PI * (0.04 + 0.92 * (k / (arc - 1))); return [Math.cos(a) * 1.4, Math.sin(a) * 1.5, 0]; }), (k) => 0.05 + 0.10 * Math.sin(Math.PI * k), low ? 5 : 8, st(["#ffd05a", "#ff8a3c", "#ff5f7d", "#c65fd8"][i], GLOW, undefined, VOICE + i));
  return f.done();
}
