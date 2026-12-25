/** Builds the things of the town at the bench: houses and cans of tin, a tower of boxes, the volcano, and the walls of the open box around it all. */
import { BufferAttribute, Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { put } from "../../home/models.ts";
import { dice } from "../painting/plan.ts";
import { INKS } from "./prints.ts";
import type { Stream } from "./lava.ts";
import { HIGH, WALL } from "./size.ts";
import { ASH, Bench, box, CARD, CUT, FLUTE, ink, rounded, TAPE, TIN, torn, WOOL, type P2, type Style } from "./shape.ts";

const RAW: Style = { is: CARD }, painted = (hex: string, paint = 1): Style => ({ is: CARD, tint: ink(hex), paint }), enamel = (hex: string): Style => ({ is: TIN, tint: ink(hex) });
const turned = (x: number, y: number, z: number, about: "x" | "y" | "z", a: number) => new Matrix4()[`makeRotation${about.toUpperCase() as "X" | "Y" | "Z"}`](a).setPosition(x, y, z);

/** Bare sheet metal: rims, folded edges, wire. */
const STEEL: Style = { is: TIN, paint: 1 };
const ring = (r: number, y: number, n = 26): V3[] => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; });

function tinHouse(b: Bench, at: Matrix4, w: number, d: number, h: number, print: "garage" | "house"): void {
  const wall = h * 0.68, round = rounded(w, d, 0.28);
  b.place(at).hoop(round, 0.12, wall, { is: TIN, print }).hoop(rounded(w + 0.16, d + 0.16, 0.34), 0, 0.14, enamel(INKS.navy), enamel(INKS.navy));
  if (print === "garage") {
    // A rolled roof with pressed seams, and round ends.
    const n = 14, r = d / 2 + 0.22, up = h - wall - 0.05, q = (i: number, x: number) => { const a = i / n * Math.PI; return [x, wall + Math.sin(a) * up, Math.cos(a) * r]; };
    for (let i = 0; i < n; i++) { const out = (j: number) => [0, Math.sin(j / n * Math.PI) * r, Math.cos(j / n * Math.PI) * up]; b.quad(q(i, -w / 2 - 0.2), q(i, w / 2 + 0.2), q(i + 1, w / 2 + 0.2), q(i + 1, -w / 2 - 0.2), { is: TIN, print: "roof" }, [w, 0.4], [out(i), out(i + 1)]); }
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) b.quad(q(i, s * (w / 2 + 0.12)), q(i + 1, s * (w / 2 + 0.12)), [s * (w / 2 + 0.12), wall, 0], [s * (w / 2 + 0.12), wall, 0], enamel(INKS.cream));
    // The edge of the roof is rolled over a wire.
    for (const s of [-1, 1]) b.tube(Array.from({ length: n + 1 }, (_, i) => q(i, s * (w / 2 + 0.2)) as unknown as V3), 0.085, 6, STEEL).tube([[-w / 2 - 0.2, wall, s * r], [w / 2 + 0.2, wall, s * r]], 0.085, 6, STEEL);
  } else {
    // A roof with a ridge, folded from one sheet, and a chimney from a bottle cap.
    const o = 0.32, y = h, e = wall - 0.05; for (const s of [-1, 1]) b.quad([-s * (w / 2 + o), e, s * (d / 2 + o)], [s * (w / 2 + o), e, s * (d / 2 + o)], [s * (w / 2 + o), y, 0], [-s * (w / 2 + o), y, 0], { is: TIN, print: "roof" });
    for (const s of [-1, 1]) b.quad([s * w / 2, wall, s * d / 2], [s * w / 2, wall, -s * d / 2], [s * w / 2, y - 0.12, 0], [s * w / 2, y - 0.12, 0], enamel(INKS.cream));
    b.tube([[-w / 2 - o, y, 0], [w / 2 + o, y, 0]], 0.1, 6, STEEL); for (const s of [-1, 1]) { b.tube([[-w / 2 - o, e, s * (d / 2 + o)], [w / 2 + o, e, s * (d / 2 + o)]], 0.075, 6, STEEL); for (const t of [-1, 1]) b.tube([[s * (w / 2 + o), e, t * (d / 2 + o)], [s * (w / 2 + o), y, 0]], 0.075, 6, STEEL); }
  }
}
/** Three boxes on each other, with flaps, tape, stamps and a drawn window. */
function cardTower(b: Bench, at: Matrix4): void {
  const boxes = [[3.9, 3.1, 0.06, 0.02], [3.2, 2.4, -0.16, 0.2], [2.4, 1.9, 0.14, -0.15]] as const; let y = 0;
  boxes.forEach(([w, tall, turn, off], i) => {
    const here = at.clone().multiply(turned(off, y, 0, "y", turn)), k = w / 2, style = i === 1 ? painted(INKS.straw, 0.95) : RAW, t = 0.16;
    for (let s = 0; s < 4; s++) { b.place(here.clone().multiply(new Matrix4().makeRotationY(s * Math.PI / 2)).multiply(new Matrix4().makeTranslation(0, 0, k - t / 2))); const side = s % 2 ? k - t : k; b.sheet(box(-side, 0, side * 2, tall), t, style); }
    b.place(here).quad([-k, tall - 0.05, k], [k, tall - 0.05, k], [k, tall - 0.05, -k], [-k, tall - 0.05, -k], { ...RAW, open: 0.7 });
    // Flaps stand open on the top of each box. The next one sits between them.
    for (let s = 0; s < 4; s++) b.place(here.clone().multiply(new Matrix4().makeRotationY(s * Math.PI / 2)).multiply(turned(0, tall, k - 0.06, "x", 0.95 + ((s * 7 + i * 3) % 4) * 0.16))).sheet(box(-k + 0.05, 0, w - 0.1, i === 2 ? 1.1 : 0.72), 0.14, RAW);
    b.place(here.clone().multiply(new Matrix4().makeTranslation(0, 0, k + 0.012)));
    b.quad([-0.22, 0, 0], [0.22, 0, 0], [0.2, tall, 0], [-0.24, tall, 0], { is: TAPE });
    if (i === 0) b.quad([-1.72, 0.05, 0.012], [-0.6, 0.05, 0.012], [-0.6, 1.95, 0.012], [-1.72, 1.95, 0.012], { is: CARD, paint: 1, print: "door" }).quad([0.55, 1.5, 0.012], [1.65, 1.45, 0.012], [1.68, 2.6, 0.012], [0.6, 2.62, 0.012], { is: CARD, paint: 1, print: "window" });
    if (i === 1) for (const x of [-1.25, 0.4]) b.quad([x, 0.8, 0.012], [x + 0.85, 0.8, 0.012], [x + 0.85, 1.9, 0.012], [x, 1.9, 0.012], { is: CARD, paint: 1, print: "window" });
    if (i === 2) b.quad([0.28, 0.5, 0.012], [1.08, 0.5, 0.012], [1.08, 1.3, 0.012], [0.28, 1.3, 0.012], { is: CARD, paint: 1, print: "up" });
    y += tall;
  });
}
function can(b: Bench, at: Matrix4, r: number, h: number, print: "can" | "can2", sides = 28): void {
  b.place(at).lathe([[r, 0.1], [r, h - 0.1]], sides, { is: TIN, print }).tube(ring(r * 1.01, 0.07), 0.07, 6, STEEL, true).tube(ring(r * 1.01, h - 0.05), 0.075, 6, STEEL, true).lathe([[r * 0.98, h - 0.12], [0.001, h - 0.12]], sides, { ...STEEL, print: "lid" });
}
function tank(b: Bench, at: Matrix4, r: number, h: number): void {
  // Legs are paper tubes, the tank is a big tin with a funnel as its hat.
  const foot = h * 0.38; for (let i = 0; i < 4; i++) { const a = (i + 0.5) * Math.PI / 2; b.place(at.clone().multiply(new Matrix4().makeTranslation(Math.cos(a) * r * 0.72, 0, Math.sin(a) * r * 0.72))).lathe([[0.24, 0], [0.24, foot]], 10, RAW); }
  b.place(at).lathe([[r * 0.98, foot], [r, foot + 0.05], [r, h * 0.82]], 32, { is: TIN, print: "tank" }).lathe([[0.001, foot], [r, foot]], 32, { ...enamel(INKS.navy), open: 0.5 }).lathe([[r * 1.08, h * 0.81], [r * 1.08, h * 0.83], [0.24, h * 0.97], [0.2, h + 0.35], [0.001, h + 0.36]], 32, enamel(INKS.green)).tube(ring(r * 1.08, h * 0.82, 30), 0.08, 6, STEEL, true).tube(ring(r * 1.01, foot, 30), 0.07, 6, STEEL, true);
}
function drum(b: Bench, at: Matrix4, r: number, h: number): void {
  b.place(at).lathe([[r, 0], [r * 1.05, 0.03], [r * 1.05, 0.22], [r, 0.25]], 30, enamel(INKS.navy)).lathe([[r, 0.22], [r, h - 0.2]], 30, { is: TIN, print: "drum" }).lathe([[r, h - 0.24], [r * 1.06, h - 0.22], [r * 1.06, h - 0.02], [r, h]], 30, enamel(INKS.navy)).lathe([[r, h - 0.01], [r * 0.5, h + 0.05], [0.001, h + 0.07]], 30, { is: TIN, print: "top" }).tube(ring(r * 1.05, h - 0.02), 0.06, 6, STEEL, true).tube(ring(r * 1.05, 0.23), 0.04, 5, STEEL, true);
}

/** Steps of glued card, from wide to narrow, and lava in a groove at the front. */
const PEAK: V3 = [15, 0, -34], STEPS = 9, STEP_HIGH = 1.25, wide = (i: number) => 11.5 * (1 - i / STEPS) ** 0.8 + 1.6;
function volcano(b: Bench): Stream[] {
  const r = dice(21), blob = (i: number) => Array.from({ length: 30 }, (_, k): [number, number] => { const a = -k / 30 * Math.PI * 2, o = 1 + 0.07 * Math.sin(a * 3 + i * 0.7) + 0.05 * Math.sin(a * 5 - i) + (r() - 0.5) * 0.03; return [Math.cos(a) * wide(i) * o, Math.sin(a) * wide(i) * o]; });
  b.place(new Matrix4().makeTranslation(...PEAK)); const tones = ["#7f8d4c", "#8d8a5c", "#857690", "#76688a", "#6d5f83", "#61547a", "#574a70", "#4d4166", "#43385b"];
  // Each step is painted at its side, and the cut edge of its thick lid sticks out a little.
  for (let i = 0; i < STEPS; i++) { const line = blob(i), y = i * STEP_HIGH, lid = STEP_HIGH - 0.4; b.hoop(line, y, y + lid, painted(tones[i], 0.95)).hoop(line.map(([x, z]): P2 => [x * 1.03, z * 1.03]), y + lid, y + STEP_HIGH, { is: CUT }, painted(tones[i], 0.95)); }
  // Smoke of cotton wool on a wire.
  const top = STEPS * STEP_HIGH; [[0.3, 2.2, 1.5], [-0.8, 3.7, 1.9], [0.7, 4.4, 1.5], [0.4, 6.2, 2.1], [-1.2, 5.9, 1.4], [1.9, 7.4, 1.6]].forEach(([x, y, s]) => { b.place(new Matrix4().makeTranslation(PEAK[0] + x, top + y, PEAK[2])); b.lathe(Array.from({ length: 7 }, (_, i): [number, number] => { const a = i / 6 * Math.PI; return [Math.max(0.001, Math.sin(a) * s * (1 + 0.08 * Math.sin(i * 5))), -Math.cos(a) * s * 0.85]; }), 11, { is: WOOL }); });
  // The lava runs from edge to edge like a cloth over stairs. At the foot of the front it ends in a puddle.
  const streams: Stream[] = [], down = (heading: number, steps: number, half: number) => {
    const dx = Math.sin(heading), dz = Math.cos(heading), edge = (i: number) => { const a = Math.PI / 2 - heading; return wide(i) * (1 + 0.07 * Math.sin(a * 3 + i * 0.7) + 0.05 * Math.sin(a * 5 - i)) * 1.03; }, line: Stream = [], at = (r: number, y: number, i: number, k: number) => { const sway = Math.sin(i * 0.9) * 0.45; line.push({ at: [PEAK[0] + dx * r + dz * sway, y, PEAK[2] + dz * r - dx * sway], half: half * k }); };
    at(0, top + 0.1, STEPS, 1.1); for (let i = STEPS - 1; i >= STEPS - steps; i--) { const y = (i + 1) * STEP_HIGH; at(edge(i) - 0.2, y + 0.12, i, 1 + 0.12 * Math.sin(i * 2)); at(edge(i) + 0.22, y - 0.35, i - 0.5, 0.92); }
    if (steps < STEPS) { const y = (STEPS - steps) * STEP_HIGH; at(edge(STEPS - steps) + 0.5, y + 0.1, 0, 1.1); at(edge(STEPS - steps) + 0.9, y + 0.02, 0, 0.7); } else { at(edge(0) + 0.9, 0.16, 0, 1.3); at(edge(0) + 2.4, 0.05, 0, 2.3); at(edge(0) + 3.9, 0.03, 0, 1.9); }
    streams.push(line);
  };
  down(-0.25, STEPS, 0.85); down(-1.15, 6, 0.5); down(0.75, 4, 0.5); return streams;
}

/** The open box: four walls painted like a sky, flaps, tape in the corners, and clouds and hills cut from card. */
function carton(b: Bench): void {
  const r = dice(33), t = 0.7;
  for (let s = 0; s < 4; s++) {
    const side = new Matrix4().makeRotationY(s * Math.PI / 2), wall = side.clone().multiply(new Matrix4().makeTranslation(0, 0, -WALL));
    b.place(wall).sheet(box(-WALL, 0, WALL * 2, HIGH), t, painted("#9a90bd", 0.97));
    b.place(wall.clone().multiply(turned(0, HIGH, 0, "x", -0.62))).sheet([[-WALL, 0], [WALL, 0], [WALL - 1.5, 9], [-WALL + 1.5, 9]], t, RAW);
    for (const [x, print, a] of [[-24, "glass", 0.06], [-3, "up", -0.04], [21, "rain", 0.05]] as const) b.place(wall.clone().multiply(turned(0, HIGH, 0, "x", -0.62)).multiply(turned(x, 4.4, t / 2 + 0.03, "z", a))).quad([-2.6, -2.6, 0], [2.6, -2.6, 0], [2.6, 2.6, 0], [-2.6, 2.6, 0], { ...RAW, paint: 1, print });
    b.place(wall).quad([-WALL, 0, t], [-WALL + 1.7, 0, t], [-WALL + 1.6, HIGH, t], [-WALL, HIGH, t], { is: TAPE }).quad([WALL - 1.7, 0, t], [WALL, 0, t], [WALL, HIGH, t], [WALL - 1.6, HIGH, t], { is: TAPE });
    // Clouds stand a little off the wall.
    for (let i = 0; i < 4; i++) { const x = -33 + i * 21 + r() * 7, y = 7 + r() * 3.4, w = 4 + r() * 3.5; b.place(wall.clone().multiply(new Matrix4().makeTranslation(x, y, 1.2 + r()))); const line: [number, number][] = [[-w, 0], [w, 0]]; for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI, o = 1 + 0.16 * Math.abs(Math.sin(a * 3.5 + i)); line.push([Math.cos(a) * w * o, Math.sin(a) * w * 0.42 * o + 0.2]); } b.sheet(line, 0.4, painted("#e9dfca", 1)); }
    // Two rows of hills with a wavy cut.
    for (const [z, high, tone, seed] of [[4.5, 4.6, "#8b8a78", 1], [9, 2.9, "#98a162", 5]] as const) { const line: [number, number][] = [[-WALL, -0.2], [WALL, -0.2]]; for (let k = 0; k <= 30; k++) { const x = WALL - k * 3; line.push([x, high * (0.62 + 0.38 * Math.sin(x * 0.13 + seed + s * 2)) + 0.5 * Math.sin(x * 0.37 + seed)]); } b.place(wall.clone().multiply(new Matrix4().makeTranslation(0, 0, z))).sheet(line, 0.4, painted(tone, 0.96)); }
  }
}
/** Small things at the edge of the town, for the size of it all: spools, a pencil fence, a row of card trees. */
function edge(b: Bench): void {
  const r = dice(8);
  for (let i = 0; i < 26; i++) {
    const a = (i + 0.5) / 26 * Math.PI * 2, d = 25 + r() * 2.4, x = Math.sin(a) * d, z = -Math.cos(a) * d; if (Math.abs(x) < 6 && z < 0) continue; const at = put(x, 0, z, a + Math.PI + (r() - 0.5));
    if (i % 3) { const h = 2.6 + r() * 1.6, w = h * 0.36, tone = [INKS.green, "#8f9a63", INKS.lilac][i % 3], line: [number, number][] = [[-0.18, 0], [0.18, 0], [0.18, 0.7]]; for (let k = 0; k <= 12; k++) { const q = -0.5 * Math.PI + 0.35 + k / 12 * (Math.PI * 2 - 0.7); line.push([Math.cos(q) * w, 0.7 + h * 0.4 + Math.sin(q) * h * 0.42]); } line.push([-0.18, 0.7]); for (const q of [0, Math.PI / 2]) b.place(at.clone().multiply(new Matrix4().makeRotationY(q))).sheet(line, 0.13, painted(tone, 0.96), painted(tone, 0.96)); }
    else can(b, at, 0.8 + r() * 0.3, 1.5 + r() * 1.3, i % 2 ? "can" : "can2", 18);
  }
}

/** Lower things never hide anybody. */
export const tallOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.h > 3.2);

/** Every corner of a tall thing knows its number in `tallOf`, from 1, so that it can vanish (see away.ts). */
export function buildTown(spec: WorldSpec): { shape: BufferGeometry; streams: Stream[] } {
  const b = new Bench(), tall = tallOf(spec), ends: number[] = []; let cans = 0;
  const make: Record<string, (s: Solid, at: Matrix4, w: number, d: number) => void> = {
    "tin-garage": (s, at, w, d) => tinHouse(b, at, w, d, s.h, "garage"), "tin-house": (s, at, w, d) => tinHouse(b, at, w, d, s.h, "house"), "card-tower": (s, at) => cardTower(b, at),
    "tin-tank": (s, at, w) => tank(b, at, w / 2, s.h), can: (s, at, w) => can(b, at, w / 2, s.h, cans++ % 2 ? "can2" : "can"), drum: (s, at, w) => drum(b, at, w / 2, s.h),
  };
  for (const s of spec.solids) { const w = s.shape.kind === "box" ? s.shape.w : s.shape.r * 2, d = s.shape.kind === "box" ? s.shape.d : s.shape.r * 2; make[s.look](s, put(s.pos[0], 0, s.pos[2], s.turn), w, d); ends.push(b.size); }
  carton(b); edge(b); const streams = volcano(b), shape = b.done(), house = new Float32Array(shape.getAttribute("position").count);
  spec.solids.forEach((s, i) => house.fill(tall.indexOf(s) + 1, ends[i - 1] ?? 0, ends[i])); shape.setAttribute("aHouse", new BufferAttribute(house, 1)); return { shape, streams };
}
/** How far the piece torn out of the upper edge reaches: half its width above and below, and its depth. The player looks through it at the robot. */
const GAP = { top: 0.86, foot: 0.42, deep: 0.5 };
/** The wall that folds up: a sheet with a painted front, a torn upper edge with a gap in the middle, tape, and its cut waves. The foot is the origin. */
export function buildCard(w: number, h: number): BufferGeometry {
  const b = new Bench(), k = w / 2, line: P2[] = [[-k, 0], [k, 0], [k, h - 0.18], ...torn([k, h - 0.12], [GAP.top, h - 0.02], 8, 0.08, 3), ...torn([GAP.top, h - 0.04], [GAP.foot, h - GAP.deep], 5, 0.07, 6), ...torn([GAP.foot, h - GAP.deep], [-GAP.foot, h - GAP.deep + 0.04], 6, 0.07, 7), ...torn([-GAP.foot, h - GAP.deep], [-GAP.top, h], 5, 0.07, 8), ...torn([-GAP.top, h], [-k, h - 0.05], 8, 0.08, 5), [-k, h - 0.1]];
  b.sheet(line, 0.2, { is: CARD, paint: 0.97, print: "cover" }, RAW);
  // The upper sheet is torn off at a corner, and the waves inside lie open.
  b.place(new Matrix4().makeTranslation(0, 0, 0.108)).sheet([[k - 1.2, h - 0.2], ...torn([k - 1.2, h - 0.27], [k - 0.08, h - 0.9], 10, 0.1, 9), [k - 0.06, h - 0.86], [k - 0.06, h - 0.2]], 0, { is: CARD, paint: 1, tint: ink("#dcc39b") });
  b.place(new Matrix4().makeTranslation(k - 0.48, h - 0.5, 0.13).multiply(new Matrix4().makeRotationZ(Math.PI / 2))).waves(0.5, 5, 0.03, (q) => ({ y: 0.5 - q, z: 0, ny: 0, nz: 1 }), { is: FLUTE });
  b.place(new Matrix4().makeTranslation(-k + 0.7, h - 0.5, 0.115)).sheet([[-0.6, 0], [0.6, 0.08], ...torn([0.6, 0.08], [0.58, 0.42], 5, 0.05, 2), [0.58, 0.42], [-0.6, 0.34], ...torn([-0.6, 0.34], [-0.6, 0], 5, 0.05, 4)], 0, { is: TAPE });
  // Flakes of ash, hidden until the wall is burned.
  const r = dice(41); for (let i = 0; i < 80; i++) { const x = (r() - 0.5) * w * 1.1, z = (r() - 0.5) * (r() < 0.4 ? 2.4 : 1.1), s = 0.07 + r() * 0.16, a = r() * 6; b.place(new Matrix4().makeTranslation(x, 0.05 + r() * 0.05, z).multiply(new Matrix4().makeRotationY(a))).quad([-s, 0, s * 0.7], [s, 0.03 * r(), s * 0.6], [s * 0.7, 0.05 * r(), -s * 0.7], [-s * 0.8, 0.02, -s * 0.5], { is: ASH }); }
  return b.done();
}
/** The bright ring of a tin can on a paper strip, with a paper tag tied to it: pull here. */
export function buildRings(spec: WorldSpec): BufferGeometry {
  const b = new Bench();
  for (const p of spec.props) {
    const [x, , z] = p.pos, at = put(x, 0, z, Math.PI), tilt = at.clone().multiply(new Matrix4().makeTranslation(0, 0.08, 0)).multiply(new Matrix4().makeRotationX(-0.72));
    b.place(at).quad([-0.6, 0.03, 0.55], [0.6, 0.03, 0.55], [0.6, 0.03, -2.3], [-0.6, 0.03, -2.3], painted(INKS.straw, 1)).lathe([[0.24, 0.03], [0.24, 0.12], [0.16, 0.2], [0.001, 0.22]], 12, STEEL);
    b.place(tilt).tube(Array.from({ length: 22 }, (_, i): V3 => { const a = i / 22 * Math.PI * 2; return [Math.cos(a) * 0.56, 0, 0.62 + Math.sin(a) * 0.66]; }), 0.115, 8, STEEL, true).tube([[-0.3, 0.02, 0.1], [0, 0.05, 0.02], [0.3, 0.02, 0.1]], 0.1, 6, STEEL);
    // The tag stands beside the ring, so that it can be read from both sides.
    b.place(at.clone().multiply(turned(0.82, 1.25, 0.5, "y", 0.35)).multiply(new Matrix4().makeRotationZ(-0.16))).sheet([[-0.3, -1.2], [0.3, -1.2], [0.3, -0.2], [0.13, 0], [-0.13, 0], [-0.3, -0.2]], 0.03, { is: CARD, paint: 1, print: "tag" }, { is: CARD, paint: 1, print: "tag" });
  }
  return b.done();
}
