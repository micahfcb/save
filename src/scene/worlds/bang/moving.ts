/**
 * What moves in the Big Bang's world, as one mesh: the pieces of the old pictures that help (two painted lanterns, the pop-up card), his seeds, the stars that fly out of a bang, the islands that rise into the sky one by one, and paper planes around them.
 * It only reads the state: `state.idea` in the waves (sim/bosses/bigbang-seed.ts), the boss in the fight (sim/bosses/bigbang.ts). The scribbled stars lie in the floor: floor.ts.
 */
import { Matrix4, Mesh, Quaternion, Vector3, type Vector4 } from "three";
import type { Boss, GameState, V3 } from "../../../contract.ts";
import { CARD, LAMPS, STARS, TAB } from "../../../sim/bosses/bigbang-places.ts";
import { POP } from "../../../sim/bosses/bigbang-seed.ts";
import { Forge, spot } from "./forge.ts";
import { shard } from "./inlay.ts";
import { COMIC, FELT, GALAXY, GLASS, GLOW, OIL, PAPER, TILE, TIN, WAX, stuff } from "./stuff.ts";
import { INK, bird, crayon, fir, gearOf, lump, st, starLine } from "./things.ts";

export const LAMP = 1, FIRE = 3, SHEET = 5, BACK = 6, FRONT = 7, PULL = 8, SEED = 9;
const POPS = 12, ISLES = 18, MANY = 10, PLANES = ISLES + MANY, BEAMS = PLANES + 4, PARTS = BEAMS + 2;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, spring = (k: number) => (k <= 0 ? 0 : 1 - Math.exp(-5.5 * k) * Math.cos(k * 11));
/** Where the islands float: angle from the jail to the right, how far, how high, size. The first ones are those that one sees from the start. */
const SKY: readonly (readonly [number, number, number, number])[] = [[-0.66, 38, 7.5, 1.5], [0.60, 39, 8.0, 1.5], [-1.3, 37, 8, 1.45], [1.25, 38, 7.5, 1.45], [-0.20, 58, 14.5, 1.7], [0.30, 50, 7.5, 1.3], [0.92, 50, 15, 1.6], [-0.98, 48, 14.5, 1.6], [2.3, 38, 8, 1.4], [-2.3, 38, 8.5, 1.4]];

/** One small world for each island. All of them come from pictures that hung in the museum. */
function isles(f: Forge, low: boolean): void {
  const O = new Matrix4(), on = (i: number, r: number, c: string, top: string, k: number) => lump(f, O, r, r * 1.05, c, low, 20 + i, ISLES + i, st(top, k, undefined, ISLES + i)), s = (i: number, c: string, k: number, m?: number) => st(c, k, m, ISLES + i), n = low ? 8 : 14;
  // Winter: three firs.
  on(0, 2.2, "#7d86a8", "#ffffff", FELT); fir(f, spot(-0.5, 0.1, 0), 2.6, low, ISLES); fir(f, spot(0.85, 0.05, 0.4), 1.8, low, ISLES);
  // A paper castle.
  on(1, 2.2, "#c8a489", "#9ed8c2", PAPER); for (const [x, h, c] of [[-0.9, 1.6, INK.coral], [0.9, 1.6, INK.coral], [0, 2.4, INK.cream]] as const) f.place(spot(x, 0.05, 0)).lathe([[0.42, 0], [0.42, h]], n, s(1, c, PAPER)).lathe([[0.62, h], [0.01, h + 0.95]], n, s(1, "#35588f", PAPER)); f.place().brick([0, 0.55, 0], [1.9, 1.0, 0.5], 0.04, s(1, INK.rose, PAPER));
  // Clockwork.
  on(2, 2.0, "#a88a6a", INK.sun, TIN); gearOf(f, spot(-0.3, 1.45, 0, 0.3), 1.35, low ? 8 : 11, 0.34, INK.mint, "#2f8f7a", ISLES + 2); gearOf(f, spot(1.0, 0.8, 0.45, 0.1, 1, 0, 0.3), 0.75, 8, 0.28, INK.red, "#a82c2c", ISLES + 2);
  // A mosaic gate with a golden dome.
  on(3, 2.1, "#8f8aa6", "#e9ddc6", TILE); for (const x of [1, -1]) f.place().brick([x * 0.85, 0.95, 0], [0.55, 1.9, 0.6], 0.04, s(3, INK.sky, TILE, 0.17)); f.brick([0, 2.0, 0], [2.4, 0.5, 0.7], 0.04, s(3, INK.sun, TILE, 0.17)).lathe([[0.8, 2.25], [0.86, 2.6], [0.6, 3.05], [0.001, 3.4]], n, s(3, INK.gold, TIN));
  // The moon of a painting, in thick strokes.
  on(4, 2.0, "#5f6f92", "#3f8f6a", OIL); { const g = low ? 9 : 14, out = (r: number): (readonly [number, number])[] => [...Array.from({ length: g }, (_, i) => { const a = -0.62 * Math.PI + (i / (g - 1)) * 1.24 * Math.PI; return [-Math.cos(a) * r, Math.sin(a) * r] as const; }), ...Array.from({ length: g - 2 }, (_, i) => { const a = 0.5 * Math.PI - ((i + 1) / (g - 1)) * Math.PI; return [0.36 * r - Math.cos(a) * r * 0.80, Math.sin(a) * r * 0.86] as const; })]; f.place(spot(0, 1.95, -0.2, 0.1, 1, 0, -0.35)).press(out(1.45), 0.42, s(4, INK.moon, OIL), s(4, "#e08f2c", OIL), true); f.place().egg([1.3, 0.35, 0.4], [0.5, 0.42, 0.5], s(4, "#2f6a4c", OIL), 10, 6); }
  // A loud comic star.
  on(5, 1.9, "#d9b45a", INK.sun, COMIC); f.place(spot(0, 1.9, 0, 0, 1, 0, 0.15)).press(starLine(1.7, 1.0, 9), 0.3, s(5, INK.red, COMIC, 0.16), s(5, INK.black, COMIC, 0.16), true); f.place(spot(0, 1.9, 0.3, 0, 1, 0, 0.3)).press(starLine(1.1, 0.66, 9), 0.12, s(5, INK.cream, COMIC, 0.16), s(5, INK.black, COMIC, 0.16));
  // A paper crane on its pond.
  on(6, 1.9, "#b6a2c4", "#8fd0e8", PAPER); bird(f, spot(0, 0.1, 0, 0.7), 1.3, "#fff3e2", "#f0b9a0", 0.35, ISLES + 6);
  // Wax crayons.
  on(7, 1.9, "#b79f92", "#f6e3c0", PAPER); ([[0, 0, 3.0, INK.red, 0.05], [0.7, 0.2, 2.3, INK.sky, -0.18], [-0.68, 0.1, 2.5, INK.sun, 0.16]] as const).forEach(([x, z, h, c, roll]) => crayon(f, spot(x, 0.02, z, 0, 1, 0, roll), h, 0.38, c, low, ISLES + 7));
  // A felt hill with a mushroom.
  on(8, 2.0, "#a07f62", "#7cc06a", FELT); f.place().lathe([[0.42, 0], [0.32, 0.6], [0.36, 1.2]], n, s(8, INK.cream, FELT)).lathe([[1.2, 1.1], [1.12, 1.55], [0.7, 2.0], [0.001, 2.15]], n, s(8, INK.red, FELT)); for (let i = 0; i < 5; i++) { const a = i * 1.26; f.egg([Math.sin(a) * 0.9, 1.7, Math.cos(a) * 0.9], [0.17, 0.17, 0.17], s(8, "#ffffff", FELT), 7, 5); }
  // A glass ball with a light in it.
  on(9, 1.9, "#7d86a8", "#ffffff", FELT); f.place().lathe([[0.95, 0], [0.8, 0.4], [0.7, 0.5]], n, s(9, "#a8323e", TIN)).egg([0, 1.55, 0], [1.2, 1.2, 1.2], s(9, "#bfe4f2", GLASS), low ? 12 : 20, low ? 8 : 13); f.place(spot(0, 2.95, 0)).press(starLine(0.42, 0.2, 5), 0.14, s(9, INK.sun, GLOW), s(9, INK.gold, GLOW), true);
}

export function createMoving(low: boolean): { mesh: Mesh; frame(dt: number, state: GameState, time: number, cheer: number, floor: { stars: Vector4[]; pools: Vector4[]; lines: { value: number } }): void; dispose(): void } {
  const f = new Forge(0, low), n = low ? 8 : 14;
  // A lantern as it was painted: crooked, blue-black, with thick yellow light.
  for (let i = 0; i < 2; i++) {
    const b = LAMP + i, iron = st("#22406e", OIL, undefined, b), gold = st(INK.gold, OIL, undefined, b), q = i ? -1 : 1; f.place().lathe([[0.62, 0], [0.56, 0.16], [0.3, 0.3], [0.22, 0.5]], n, iron).tube([[0, 0.4, 0], [q * 0.05, 1.1, 0], [-q * 0.04, 1.75, 0]], 0.13, n > 8 ? 9 : 6, iron).lathe([[0.2, 0.86], [0.24, 0.93], [0.2, 1.0]], n, gold);
    f.lathe([[0.18, 1.7], [0.44, 1.82], [0.46, 1.9]], n > 8 ? 6 : 6, iron).lathe([[0.72, 2.86], [0.62, 2.96], [0.12, 3.34]], 6, iron).egg([0, 3.42, 0], [0.13, 0.16, 0.13], gold, 8, 6); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; f.tube([[Math.cos(a) * 0.44, 1.88, Math.sin(a) * 0.44], [Math.cos(a) * 0.62, 2.88, Math.sin(a) * 0.62]], 0.045, 5, iron); }
    f.lathe([[0.36, 1.9], [0.54, 2.86]], 6, st("#ffd25a", GLOW, undefined, FIRE + i));
    const l = 1; f.place().tube([[0, 0, 0], [0, l, 0]], (k) => 0.05 + 0.13 * Math.sin(Math.PI * k), 6, st("#ffd977", GLOW, undefined, BEAMS + i));
  }
  // The card. Its two pictures lie flat until somebody pulls the red tab.
  { const { w, d } = CARD, x = w / 2, z = d / 2, sheet = (c: string) => st(c, PAPER, undefined, SHEET); f.place().brick([0, 0.035, 0], [w, 0.07, d], 0.03, sheet(INK.cream)); f.quad([-x + 0.2, 0.075, z - 0.2], [x - 0.2, 0.075, z - 0.2], [x - 0.2, 0.075, 0.02], [-x + 0.2, 0.075, 0.02], sheet("#8fcf8a")).quad([-x + 0.2, 0.075, -0.02], [x - 0.2, 0.075, -0.02], [x - 0.2, 0.075, -z + 0.2], [-x + 0.2, 0.075, -z + 0.2], sheet("#7cc4ea"));
    for (let i = 0; i < 7; i++) f.quad([-3.3 + i, 0.08, 1.0], [-2.75 + i, 0.08, 1.0], [-2.75 + i, 0.08, 1.16], [-3.3 + i, 0.08, 1.16], sheet("#fff6d8"));
    const wall = (b: number, line: (readonly [number, number])[], c: string, deep = 0.06) => f.press(line, deep, st(c, PAPER, undefined, b), st(INK.cream, PAPER, undefined, b), true), tower = (cx: number, h: number, w2: number): (readonly [number, number])[] => [[cx - w2, 0], [cx + w2, 0], [cx + w2, h], [cx + w2 + 0.16, h], [cx, h + w2 * 2.0], [cx - w2 - 0.16, h], [cx - w2, h]];
    f.place(); wall(BACK, [[-3.4, 0], [3.4, 0], [3.4, 1.5], [2.9, 1.5], [2.9, 1.2], [2.3, 1.2], [2.3, 1.5], [1.8, 1.5], [1.8, 1.2], [-1.8, 1.2], [-1.8, 1.5], [-2.3, 1.5], [-2.3, 1.2], [-2.9, 1.2], [-2.9, 1.5], [-3.4, 1.5]], INK.rose); for (const [cx, h, w2, c] of [[-2.6, 2.0, 0.55, INK.coral], [2.6, 2.0, 0.55, INK.coral], [0, 2.7, 0.75, "#f2a65a"]] as const) { f.place(spot(0, 0, 0.07)); wall(BACK, tower(cx, h, w2), c); f.place(spot(cx, h * 0.68, 0.14)).press([[-0.17, 0], [0.17, 0], [0.17, 0.3], [0, 0.5], [-0.17, 0.3]], 0.02, st("#fff0b0", GLOW, undefined, BACK)); }
    f.place(spot(0, 0, 0.16)).press([[-0.4, 0], [0.4, 0], [0.4, 0.7], [0.2, 1.0], [-0.2, 1.0], [-0.4, 0.7]], 0.03, st("#8d4a3c", PAPER, undefined, BACK));
    // In front a low wave of hills, open in the middle.
    f.place(); for (const q of [1, -1]) wall(FRONT, Array.from({ length: 10 }, (_, i): readonly [number, number] => { const k = i / 9; return [q * (1.25 + k * 2.6), i === 0 || i === 9 ? 0 : 0.35 + 0.75 * Math.sin(Math.PI * k) ** 0.8]; }), "#4fae74"); }
  // The tab: a red ribbon of card with a hole for the hand and an arrow.
  { const red = st("#e5352c", PAPER, undefined, PULL), light = st("#fff3dd", GLOW, undefined, PULL); f.place(spot(0, 0.10, 0, 0, 1, -Math.PI / 2)); const g = low ? 9 : 15; f.press([[-0.42, 2.3], [-0.42, 0.55], ...Array.from({ length: g }, (_, i): readonly [number, number] => { const a = Math.PI - 0.5 + (i / (g - 1)) * (Math.PI + 1); return [Math.cos(a) * 0.78, Math.sin(a) * 0.78]; }), [0.42, 0.55], [0.42, 2.3]], 0.10, red, st("#a81f1c", PAPER, undefined, PULL)); f.place(spot(0, 0.205, 0, 0, 1, -Math.PI / 2)).press([[0, -0.52], [0.5, 0.02], [0.2, 0.02], [0.2, 0.52], [-0.2, 0.52], [-0.2, 0.02], [-0.5, 0.02]], 0.03, light, light); }
  for (let i = 0; i < 3; i++) {
    const bone = SEED + i;
    f.place().egg([0, 0, 0], [.56, .56, .56], st("#d7a36d", GALAXY, 1.8, bone), low ? 12 : 20, low ? 8 : 13);
    const glass = [["#c74e61", "#f6985b"], ["#f2a33f", "#fce998"], ["#6556ab", "#8ad7c9"]] as const;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      const at = new Matrix4().makeRotationZ(a).multiply(spot(0, .51, -.065, 0, 1, .13));
      shard(f.place(at), .14 + .03 * (k % 2), .24 + .10 * ((k + 2) % 3 === 0 ? 1 : 0), -.25, glass[k % glass.length], bone);
    }
  }
  // Stars on a ball: a bang. They are felt, paper and wax.
  for (let i = 0; i < 6; i++) { const b = POPS + i, many = low ? 12 : 18; for (let k = 0; k < many; k++) { const y = 1 - (2 * (k + 0.5)) / many, a = k * 2.4 + i, r = Math.sqrt(1 - y * y), c = [INK.sun, INK.coral, INK.sky, "#ffffff", INK.rose, INK.mint][(k + i) % 6]; f.place(new Matrix4().lookAt(new Vector3(Math.sin(a) * r, y, Math.cos(a) * r), new Vector3(), new Vector3(0.01, 1, 0)).setPosition(Math.sin(a) * r, y, Math.cos(a) * r)).press(starLine(0.12, 0.055, 5), 0.03, st(c, GLOW, undefined, b), st(c, GLOW, undefined, b), true); } }
  isles(f, low);
  for (let i = 0; i < 4; i++) { const c = [INK.cream, "#ffd9a8", "#cfe8ff", "#ffc9d6"][i], b = PLANES + i, p = st(c, PAPER, undefined, b), d = st(["#d8cbb0", "#e0a860", "#86b8e0", "#e08aa0"][i], PAPER, undefined, b), tip: V3 = [0, 0.1, 1.5]; f.place(); for (const q of [1, -1]) { const wing: V3 = [q * 0.95, 0.28, -0.9], root: V3 = [q * 0.12, 0.16, -0.9], keel: V3 = [0, -0.36, -0.8]; f.quad(tip, wing, root, root, p).quad(tip, root, wing, wing, d).quad(tip, root, keel, keel, d).quad(tip, keel, root, root, d); } }
  const g = f.done(), m = stuff({ parts: PARTS }), mesh = new Mesh(g, m), part = m.uniforms.uPart.value as Matrix4[], lit = m.uniforms.uLit.value as number[]; mesh.name = "moving"; mesh.frustumCulled = false;
  const none = (i: number) => part[i].makeScale(0, 0, 0), up = new Vector3(0, 1, 0), way = new Vector3(), q = new Quaternion(), from = new Vector3(), size = new Vector3(), rise = new Array<number>(MANY).fill(0), warm = [0, 0], tilt = [Math.PI / 2, -Math.PI / 2], speed = [0, 0]; let first = true, tabOut = 0, lines = 0;
  /** A piece falls down, stands, or is blown away: its place, or nothing. */
  function piece(i: number, at: V3, o: { act: string; t: number; dur: number }, heavy: number): Matrix4 | null {
    if (o.act === "off" || o.t < 0) { none(i); return null; } const far = Math.hypot(at[0], at[2] + 0.6) || 1;
    if (o.act === "land") { const k = clamp(o.t / (o.dur * 0.55)), after = clamp((o.t / o.dur - 0.55) / 0.45), y = k < 1 ? 15 * (1 - k * k) : 0.35 * heavy * Math.abs(Math.sin(after * Math.PI)) * (1 - after), flat = k < 1 ? 1.06 : 1 - 0.14 * Math.sin(after * Math.PI * 2) * (1 - after); return part[i].copy(spot(at[0], y, at[2], (1 - k) * 0.7, [1 / Math.sqrt(flat), flat, 1 / Math.sqrt(flat)], 0, (1 - k) * 0.25)); }
    if (o.act === "blown") { const k = clamp(o.t / o.dur), e = 1 - (1 - k) * (1 - k), big = Math.max(0.001, 1 - k * k); return part[i].copy(spot(at[0] * (1 + (e * 16) / far), 9 * e, (at[2] + 0.6) * (1 + (e * 16) / far) - 0.6 - (far < 3 ? e * 12 : 0), e * 3, big, e * 1.6, e * 2)); }
    return part[i].copy(spot(at[0], 0, at[2]));
  }
  return {
    mesh, dispose() { g.dispose(); m.dispose(); },
    frame(dt, state, time, cheer, floor) {
      const b: Boss | null = state.boss?.id === "bigbang" ? state.boss : null, parts = b?.parts, h = Math.min(dt, 0.05), done = (state.idea?.x.done as number | undefined) ?? 0, there = cheer ? MANY : b ? Math.max(Math.min(done, 4), Math.round((b.x.grow ?? 0) * 8) + (b.x.air ? 2 : 1)) : Math.min(done, 4);
      for (let i = 0; i < 2; i++) {
        const o = parts?.[i]; if (!o) { none(LAMP + i); none(FIRE + i); none(BEAMS + i); floor.pools[i].z = 0; continue; }
        const at = piece(LAMP + i, LAMPS[i] as V3, o, 1), burns = o.act === "lit" ? (o.dur - o.t < 3 && o.dur < 90 ? 0.55 + 0.35 * Math.sin(o.t * 7) : 1) : o.act === "sputter" ? 0.5 * Math.max(0, 1 - o.t / 0.5) : 0; warm[i] += (burns - warm[i]) * Math.min(1, dt * 7);
        if (!at) { none(FIRE + i); none(BEAMS + i); floor.pools[i].z = 0; continue; } if (o.act === "sputter") at.multiply(new Matrix4().makeRotationZ(0.07 * Math.sin(o.t * 34) * (1 - o.t / o.dur))); part[FIRE + i].copy(at); lit[FIRE + i] = -0.30 + warm[i] * (0.95 + 0.06 * Math.sin(time * 3 + i)); lit[LAMP + i] = warm[i] * 0.12; floor.pools[i].set(LAMPS[i][0], LAMPS[i][2], warm[i], 0);
        // Both beams meet in him.
        const shines = b!.x.piece === 1 && (b!.act === "caught" || b!.act === "stun") ? soft(b!.act === "caught" ? b!.t / 0.45 : 1) : 0; if (!shines) { none(BEAMS + i); continue; } from.set(LAMPS[i][0], 2.4, LAMPS[i][2]); way.set(b!.pos[0], b!.pos[1] + b!.size * 0.95, b!.pos[2]).sub(from); const long = way.length() - b!.size * 0.7; way.normalize(); part[BEAMS + i].compose(from, q.setFromUnitVectors(up, way), size.set(1 + 0.12 * Math.sin(time * 6 + i), Math.max(0.1, long * shines), 1)); lit[BEAMS + i] = 0.7;
      }
      // The card: its castle and hills spring up, wobble, and lie down again.
      const tab = parts?.[2], open = tab?.act === "up"; for (const k of [0, 1]) { const flat = k ? -Math.PI / 2 : Math.PI / 2, goal = open ? 0 : flat; speed[k] += ((goal - tilt[k]) * (open ? 170 : 46) - speed[k] * (open ? 9 : 12)) * h; tilt[k] = clamp(tilt[k] + speed[k] * h, -Math.PI / 2, Math.PI / 2); }
      const card = tab ? piece(SHEET, [CARD.x, 0, CARD.z], tab, 0.4) : null; if (!card) { none(SHEET); none(BACK); none(FRONT); none(PULL); } else {
        part[BACK].copy(card).multiply(spot(0, 0.12, -1.75, 0, 1, tilt[0])); part[FRONT].copy(card).multiply(spot(0, 0.13, 1.75, 0, 1, tilt[1])); const now = tab!.act === "now", snap = tab!.act === "snap" ? Math.sin(tab!.t * 30) * (1 - tab!.t / tab!.dur) : 0; tabOut += ((open ? 0.9 : now ? 0.12 + 0.12 * Math.sin(time * 9) : 0) - tabOut) * Math.min(1, dt * 14);
        part[PULL].copy(card).multiply(spot(snap * 0.09, 0, TAB[2] - CARD.z + tabOut, snap * 0.06, now ? 1.12 + 0.06 * Math.sin(time * 9) : 0.9)); lit[PULL] = now ? 0.30 + 0.25 * Math.sin(time * 9) : 0; }
      // Stars of wax, below their scribbles.
      const pulls = b && b.x.piece === 3 && (b.act === "caught" || b.act === "stun") ? 1 : 0; lines += (pulls - lines) * Math.min(1, dt * (pulls ? 5 : 8)); floor.lines.value = lines < 0.01 ? 0 : lines;
      for (let i = 0; i < 3; i++) { const o = parts?.[3 + i], on = !o || o.act === "off" || o.t < 0 ? 0 : o.act === "land" ? spring(o.t / o.dur) : o.act === "blown" ? 1 - soft(o.t / o.dur) : 1; floor.stars[i].set(STARS[i][0], STARS[i][2], o?.act === "lit" ? 1 : (b?.x[`rub${i}`] ?? 0) * 0.9, on); }
      for (let i = 0; i < 3; i++) {
        const o = b ? undefined : state.idea?.parts[i]; none(POPS + i); if (!o || o.act === "rest" || o.t < 0) { none(SEED + i); continue; } const k = o.dur ? clamp(o.t / o.dur) : 0, yaw = time * 0.6 + i * 2;
        if (o.act === "bang") { none(SEED + i); const e = 1 - (1 - k) ** 3; part[POPS + i].copy(spot(o.pos[0], 0.7 + 0.8 * e, o.pos[2], yaw + e, (0.5 + (POP - 0.5) * e) * (k > 0.72 ? 1 - ((k - 0.72) / 0.28) ** 2 : 1))); lit[POPS + i] = 0.3; continue; }
        const big = o.act === "grow" ? spring(k) : o.act === "shake" ? 1 + 0.75 * k * k : 1 + 0.05 * Math.sin(time * 2.4 + i * 2), jig = o.act === "shake" ? 0.07 * Math.sin(o.t * 46) : 0; part[SEED + i].copy(spot(o.pos[0] + jig, 0.72 * Math.max(0.3, big) + 0.08 * Math.sin(time * 1.9 + i), o.pos[2], 0.15 * Math.sin(yaw), Math.max(0.001, big), 0, yaw * 0.5)); lit[SEED + i] = o.act === "shake" ? 0.5 * k : 0.05;
      }
      // Islands rise from the edge of the floor to their place in the sky.
      if (first) { first = false; rise.forEach((_, i) => { rise[i] = i < there ? 1 : 0; }); }
      for (let i = 0; i < MANY; i++) {
        rise[i] = i < there ? Math.min(1, rise[i] + dt / 3.2) : Math.max(0, rise[i] - dt); if (rise[i] <= 0) { none(ISLES + i); continue; } const [a, far, high, big] = SKY[i], k = soft(rise[i]), turn = a + (1 - k) * 0.5 + 0.02 * Math.sin(time * 0.17 + i), r = far - cheer * 5; part[ISLES + i].copy(spot(Math.sin(turn) * r, -9 + (high + 9) * k + (0.45 + 0.4 * cheer) * Math.sin(time * 0.5 + i * 1.7), -Math.cos(turn) * r, -turn + 0.25 * Math.sin(time * 0.21 + i) + (1 - k) * 4, big * (0.3 + 0.7 * k), 0.10, 0.05 * Math.sin(time * 0.33 + i)));
      }
      // Paper planes fly their rounds as soon as there is a sky.
      const fly = cheer || (b?.x.grow ?? 0) > 0.4 || there >= 3; for (let i = 0; i < 4; i++) { if (!fly || (i > 1 && !cheer && !b)) { none(PLANES + i); continue; } const w = [0.17, 0.13, -0.15, -0.12][i] * (1 + 0.6 * cheer), a = time * w + i * 1.7, r = 27 + i * 3 + 3 * Math.sin(a * 2), y = 8.5 + i * 1.4 + 2.2 * Math.sin(a * 3 + i); part[PLANES + i].copy(spot(Math.sin(a) * r, y, -Math.cos(a) * r, Math.sign(w) * (Math.PI / 2) - a + 0, 1.25, -0.20 * Math.cos(a * 3 + i), -Math.sign(w) * 0.35)); }
      // The last moment: big soft stars open over the jail, one after the other, and never fast.
      for (let i = 0; i < 6; i++) { if (i < 3 && !cheer) continue; if (!cheer) { none(POPS + i); continue; } const k = ((time * 0.30 + i * 0.37) % 1.35) / 1.35, e = 1 - (1 - Math.min(1, k * 1.6)) ** 3, a = [-0.55, 0.5, -0.15, 0.85, -0.9, 0.2][i], r = 26 + (i % 3) * 3; part[POPS + i].copy(spot(Math.sin(a) * r, 11 + (i % 2) * 4 - k * k * 2.5, -Math.cos(a) * r, k + i, Math.max(0.001, (1 + 4.4 * e) * (k > 0.6 ? 1 - ((k - 0.6) / 0.4) ** 2 : 1)))); lit[POPS + i] = 0.35; }
    },
  };
}
