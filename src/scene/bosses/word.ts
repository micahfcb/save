/**
 * The Word: B, O, S and S of clay under a coat of comic ink, with one big nose. He reads the state of src/sim/bosses/word.ts and changes nothing.
 * Each letter is a character of its own. The nose belongs to nobody: it hops after them when they fall apart.
 * The four empty letters above the jail are his too, because only he knows how many are lit.
 */
import { Color, Group, type ShaderMaterial, type Texture } from "three";
import { STEP, type Boss, type GameState, type ScenePart, type V3 } from "../../contract.ts";
import { loadClay } from "../cast/clay.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { loadModels, type Model } from "../cast/pack.ts";
import { clayFigures, Copies, paint, PART, PosePicture, type Mouth } from "../cast/rig.ts";
import { centre, mix, place, sample, Skeleton, type ReadyClip } from "../cast/skeleton.ts";
import { loadPicture, shadeUnder } from "../kit.ts";
import { Bits } from "./word/bits.ts";
import { B, O, S, type Move } from "./word/moves.ts";

const HELD = 1 / 12, SMALL = 0.6, TALL = 2.75, NOSE = 4, SIGN = 5, UP = 0.5, HOT = "#ff5a2b";
/** Where colors and wear lie in a row of the pose picture, see ../cast/rig.ts. */
const PAL = 96 * 4, WORN = 130 * 4 + 3;
/** The color slot of the ink of a letter, those of the four letters of the sign, and the bones beside the nose. */
const COAT_SLOT = 2, PLATE = [13, 12, 14, 15], WINGS = ["wingL", "wingR"];
/** The yellow nose and its blue peg are the only things of their color on him. */
const COLORS = { hair: "#ffcf33", third: "#2f9fd0", skin: "#e8431f", main: "#23202e", trim: "#ff6a35", second: "#f3e6c8", shoe: "#f0532a", white: "#fbf3df", dark: "#17141f", mouth: "#d23a35", tongue: "#f07f86", eye: "#fbf7ec", accent: HOT, metal: HOT, cape: HOT, lining: HOT };
const INK = paint(COLORS), PINK = paint(Object.fromEntries(Object.keys(COLORS).map((k) => [k, "#ff8fbb"])));
/** How far the ink is worn off in each stage. */
const WEAR = [0.19, 0.42, 0.62];
type Files = { models: Map<string, Model>; relief: Texture };
let files: Promise<Files> | undefined;
const load = () => (files ??= Promise.all([loadModels("word"), loadPicture("models/cast/word.webp", "mid", false), loadClay()]).then(([models, relief]) => ({ models, relief })).catch((e) => { files = undefined; throw e; }));
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x), soft = (k: number) => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };

/** The coat of ink: glossy black, with a raised edge where it has chipped, and the hot clay below. The picture says where it lasts longest. */
const COAT = /* glsl */ `
  shadeNear(vWorld);
  if (vCoat > .5) {
    float ink = texture2D(uRelief, vUv).a, w = fwidth(ink) + .012, on = smoothstep(vMood.w - w, vMood.w + w, ink), rim_ = 1. - smoothstep(.0, .05 + w, abs(ink - vMood.w));
    base = mix(uHot * (.84 + .3 * grain.b) * (1. - .4 * rim_), base * (1. + .9 * rim_ + .5 * (grain.b - .5)), on); gloss = mix(.24, .34, on);
  }`;

type Look = { mouth: Mouth; lid: number; pupil: number; brow: number; worry: number };
const face = (mouth: Mouth, lid = 0, pupil = 0.58, brow = 0, worry = 0): Look => ({ mouth, lid, pupil, brow, worry });
const LOOKS: Record<string, Look> = {
  rise: face("oh", -0.05, 0.4, 6, 8), sneeze: face("wobble", 0.5, 0.4, 4, 14), march: face("grin", 0.12, 0.56, 0, -8), lift: face("grit", 0.2, 0.4, -2, -14), stamp: face("shout", 0, 0.34, 4, -20), rest: face("wobble", 0.5, 0.5, 2, 18), shiver: face("grit", 0.06, 0.3, 4, 12), shake: face("shout", 0.9, 0.4, -2, -16),
  stuck: face("grit", 0.1, 0.34, 3, 16), glued: face("wobble", 0.1, 0.34, 4, 20), hop: face("oh", -0.05, 0.28, 9, 20), call: face("shout", 0, 0.44, 5, 4), stroll: face("smile", 0.26, 0.52, 2, -14), puff: face("grit", 0.22, 0.36, -4, -26), charge: face("shout", 0.16, 0.34, -4, -28), wedged: face("wobble", 0, 0.5, 6, 22), skid: face("oh", -0.05, 0.3, 8, 20),
  back: face("wobble", 0.3, 0.5, 6, 22),
  roll: face("smile", -0.05, 0.5), wobble: face("smile", 0.3, 0.6), sway: face("smile", 0, 0.42, 5, 18), curl: face("grit", 0.16, 0.34, -2, -14), whip: face("shout", 0, 0.3, 4, -18), tangled: face("wobble", 0, 0.5, 6, 24), dizzy: face("wobble", 0, 0.5, 4, 16), carried: face("shout", -0.05, 0.26, 8, 24), flying: face("oh", -0.05, 0.22, 9, 24), jailed: face("sad", 0.4, 0.54, 0, 16),
};
const SWIRL = new Set(["dizzy", "wedged", "tangled"]), HIT = new Set(["hop", "charge", "whip", "wedged", "dizzy", "tangled", "stamp", "shake", "skid", "flying", "rise", "back"]);
/** Acts of the whole word that a letter in it plays. */
const TOGETHER = new Set(["rise", "sneeze", "march", "lift", "stamp", "shiver", "shake", "rest", "stuck", "call"]);
const LOOSE = new Set(["dizzy", "glued", "wedged", "tangled"]), HELD_IN = new Set(["carried", "flying", "jailed"]);
/** A wrong letter stands small on the bench of the jail for so long, before he jumps out again. So long he shakes his head, to and fro in poses of 1/12 s. */
const LOOK = 0.7, inside = (l: { act: string; t: number }) => l.act === "jailed" || (l.act === "back" && l.t < LOOK), small = (l: { act: string; t: number }) => HELD_IN.has(l.act) || inside(l);
const shakeOf = (l: { act: string; t: number }) => (l.act === "back" && l.t > 0.14 && l.t < 0.62 ? (Math.floor((l.t - 0.14) / (1.5 * HELD)) % 2 ? 0.6 : -0.6) : 0);
/** Both S were wrong: they stand side by side. */
const bothBack = (i: number, b: Boss) => i > 1 && b.parts![5 - i].act === "back";
/** The letter who is due and his plate above the jail are yellow and breathe together, so they belong together. */
const breath = (time: number) => 0.5 + 0.5 * Math.sin(time * 5), due = (i: number, b: Boss) => (i > 1 ? (b.x.lit ?? 0) > 1 : i === b.x.lit) && b.act === "apart" && b.parts![i].act !== "jailed";

type Clip = ReadyClip & { share: boolean };
class Letter {
  x = 0; y = 0; z = 0; dx = 0; dy = 0; dz = 0; yaw = 0; name = ""; act = ""; clock = 0; tick = -1; blink: number; size = 1; roll = 0; side = 1; spun = 0; lookX = 0; lookY = 0; from: V3 = [0, 0, 0]; fromYaw = 0; wear = WEAR[0]; warm = 0; bump = 0; hang = 0;
  readonly cur: Float32Array; readonly old: Float32Array; readonly goal: Float32Array; readonly row: number; readonly skeleton: Skeleton; readonly clips: Record<string, Clip>; readonly copies: Copies; readonly phase: number;
  constructor(row: number, skeleton: Skeleton, clips: Record<string, Clip>, copies: Copies, phase: number) { this.row = row; this.skeleton = skeleton; this.clips = clips; this.copies = copies; this.phase = phase; this.cur = skeleton.neutral(); this.old = skeleton.neutral(); this.goal = skeleton.neutral(); this.blink = 1 + phase * 3; }
}
export const wordStats = { triangles: 0, calls: 0 };

export function createWord(): ScenePart {
  const root = new Group(); root.name = "word"; const m = new Float32Array(12), nose = { x: 0, y: 1.1, z: 0, vy: 0, size: 1.2, yaw: 0, wiggle: 0, spin: 0, home: 1 }, drops = [0, 1, 2].map(() => ({ x: 0, z: 0, k: -1 })), lamp = new Color("#ff6a2c"), dull = new Color("#4a4657"), wait = new Color("#ffd23a"), ink = new Color(COLORS.main);
  let rig: { picture: PosePicture; copies: Copies[]; letters: Letter[]; noses: { skeleton: Skeleton; pose: Float32Array; copies: Copies }; sign: { skeleton: Skeleton; pose: Float32Array; copies: Copies }; material: ShaderMaterial; bits: Bits; low: boolean } | undefined;
  /** The letters make room for the nose. With an odd number of them it moves half a place to the left, and they to the right. */
  let gap = 0.34, odd = 0, /** 1 when only one letter is left: he wears the nose himself, below his eyes. */ alone = 0;
  let last = 0, act = "", lit = 0, pop = 9, bx = 0, by = 0, bz = 0, bdx = 0, bdy = 0, bdz = 0, yaw = 0, dash = 0; let jail: { pos: V3; turn: number; d: number; h: number } | undefined;

  const nameOf = (l: { act: string }, b: Boss) => (l.act === "word" ? (TOGETHER.has(b.act) ? b.act : "march") : l.act === "hop" && b.act === "call" ? "call" : LOOKS[l.act] ? l.act : "march");

  function draw(l: Letter, i: number, b: Boss, hero: V3 | null): void {
    const r = rig!, part = b.parts![i], c = l.clips[l.name] ?? l.clips.march, inWord = part.act === "word", t = inWord ? b.t : part.t, whole = Math.max(0.01, inWord ? b.dur : part.dur), p = l.goal, s = l.skeleton;
    sample(c, c.share ? clamp(t / whole, 0, 1) : l.name === "rise" ? b.t - i * 0.28 : c.loop ? l.clock + l.phase * c.loop : t, p); mix(l.old, p, HIT.has(l.name) ? 1 : soft((l.clock + 0.03) / 0.14), l.cur); p.set(l.cur);
    const f = LOOKS[l.name], cross = b.stage > 1 && (l.name === "march" || l.name === "stroll") ? 1 : 0, brow = i === 0 ? -10 : 8; let lid = f.lid;
    for (const n of ["browL", "browR"]) { const k = s.slot(n); if (k >= 0) { p[k] += f.brow; p[k + 1] += f.worry + (HIT.has(l.name) ? 0 : brow) - cross * 12; } }
    if ((l.name === "lift" || l.name === "puff" || l.name === "curl") && t > whole * 0.55) { const a = Math.floor(l.clock * 12 + i) % 2 ? 1 : -1; p[s.slot(i === 0 ? "base" : i === 1 ? "ring" : "hip", 2)] += a * 4 * (t / whole); }
    l.lookX = l.lookY = 0; if (hero && !SWIRL.has(l.name) && l.name !== "roll") { const a = turn(Math.atan2(hero[0] - l.x, hero[2] - l.z) - l.yaw); if (Math.abs(a) < 2) { l.lookX = clamp(a / 0.9, -1, 1); l.lookY = -0.7; } }
    if (l.name === "lift") l.lookY = -1; if (l.name === "shiver") l.lookY = 1; if (l.name === "sneeze") { l.lookX = (1.5 - i) * -0.7; l.lookY = -0.7; if (t > 0.7) lid = 1; } if (l.name === "sway" && Math.floor((l.clock * 12) / 11) % 2) { l.lookX = i === 2 ? 1 : -1; l.lookY = 0; }
    s.solve(p, r.picture.data, r.picture.bones(i)); const mouths = i === 1 ? 0 : 1 << PART[f.mouth], old = (b.stage > 1 ? 1 << PART.lookA : 0) | (b.stage > 2 ? 1 << PART.lookB : 0);
    r.picture.face(i, l.lookX * 0.34, l.lookY * 0.32, l.blink < 0 && !SWIRL.has(l.name) ? 1 : lid, i === 0 ? -0.24 : i === 1 ? 0 : 0.16, f.pupil, SWIRL.has(l.name) ? 1 : 0, 1 | mouths | old);
    r.picture.extra(i, l.name === "glued" || l.name === "stuck" ? 1.05 : 0, 0, 0); r.picture.data[r.picture.bones(i) + WORN] = l.wear;
  }

  function letter(l: Letter, i: number, b: Boss, state: GameState, dt: number, steps: number, back: number, time: number, hero: V3 | null): void {
    const part = b.parts![i], first = !l.act; l.clock += dt; l.blink -= dt; if (l.blink < -0.13) l.blink = 1.6 + ((time * 7.3 + i * 0.37) % 1) * 3; l.bump = Math.max(0, l.bump - dt * 4);
    l.warm = due(i, b) ? l.warm + (0.5 + 0.5 * breath(time) - l.warm) * (1 - Math.exp(-6 * dt)) : l.warm * Math.exp(-8 * dt); const d = rig!.picture.data, coat = rig!.picture.bones(i) + PAL + COAT_SLOT * 4; d[coat] = ink.r + (wait.r - ink.r) * l.warm; d[coat + 1] = ink.g + (wait.g - ink.g) * l.warm; d[coat + 2] = ink.b + (wait.b - ink.b) * l.warm;
    if (first) { l.x = part.pos[0]; l.y = part.pos[1]; l.z = part.pos[2]; l.dx = l.dy = l.dz = 0; l.yaw = Math.PI - part.heading; l.size = small(part) ? SMALL : 1; l.cur.set(l.skeleton.neutral()); l.wear = WEAR[clamp(b.stage, 1, 3) - 1]; }
    if (steps > 0) { l.dx = (part.pos[0] - l.x) / steps; l.dy = (part.pos[1] - l.y) / steps; l.dz = (part.pos[2] - l.z) / steps; if (Math.abs(l.dx) + Math.abs(l.dz) > 1) l.dx = l.dy = l.dz = 0; l.x = part.pos[0]; l.y = part.pos[1]; l.z = part.pos[2]; }
    const x = l.x - l.dx * back, y = l.y - l.dy * back, z = l.z - l.dz * back, next = nameOf(part, b);
    if (part.act !== l.act || next !== l.name) { if (part.act === "carried" && l.act !== "carried") { l.from[0] = x; l.from[1] = 0; l.from[2] = z; l.fromYaw = l.yaw; } if (next !== l.name) { if (l.name === "roll") l.roll = turn(l.roll); l.clock = 0; l.tick = -1; l.old.set(l.cur); } l.act = part.act; l.name = next; }
    l.size += ((part.act === "back" && part.t < LOOK ? 0.78 : small(part) ? SMALL : 1) - l.size) * (1 - Math.exp(-14 * dt)); l.wear += (WEAR[clamp(b.stage, 1, 3) - 1] - l.wear) * (1 - Math.exp(-2.5 * dt));
    let wanted = Math.PI - part.heading; const rolling = l.name === "roll", v = Math.hypot(l.dx, l.dz) / STEP;
    if (rolling) {
      // A wheel shows its side. He picks the one with his face to the hero.
      const nx = Math.sin(wanted - Math.PI / 2), nz = Math.cos(wanted - Math.PI / 2), to = hero ? nx * (hero[0] - x) + nz * (hero[2] - z) : 1; if (to * l.side < -0.8) l.side = -l.side; wanted -= (Math.PI / 2) * l.side; l.roll -= l.side * v * dt * 0.98;
    } else { l.roll *= Math.exp(-14 * dt); if ((l.name === "wobble" || (LOOSE.has(l.name) && l.name !== "wedged")) && hero) wanted = Math.atan2(hero[0] - x, hero[2] - z); }
    if (part.act === "flying") l.spun += 12 * dt; else { l.spun = 0; l.yaw += turn(wanted - l.yaw) * (1 - Math.exp(-13 * dt)); }
    const now = Math.floor(l.clock / HELD + 1e-4); if (now !== l.tick) { l.tick = now; draw(l, i, b, hero); }

    const p = l.goal, w = l.skeleton.whole, k = l.size, sx = k * p[w] * (1 + 0.2 * l.bump), sy = k * p[w + 1] * (1 - 0.2 * l.bump), sz = k * p[w + 2], twin = i > 1 && b.x.tangled > 0 && (part.act === "tangled" || part.act === "carried" || part.act === "flying"), holder = part.act === "carried" ? (holderOf(-2 - i) ?? (twin ? holderOf(-4) : null)) : null;
    if (holder) { held(m, holder, state, l.from, l.fromYaw, TALL * k, 0.8 * k, k, time); if (twin) { const o = i === 2 ? 0.3 : -0.3; m[3] += m[0] * o; m[7] += m[4] * o; m[11] += m[8] * o; } }
    else if (part.act === "flying") { place(m, x, y, z, l.yaw + l.spun + (twin && i === 3 ? 1.2 : 0), Math.PI / 2 - 0.3, 0, sx, sy, sz); centre(m, TALL / 2); }
    else if (rolling || Math.abs(l.roll) > 0.02) {
      const h = Math.sqrt((1.27 * Math.cos(l.roll)) ** 2 + (0.84 * Math.sin(l.roll)) ** 2); place(m, x, y + (rolling ? h : Math.max(1.41, h)) * k, z, l.yaw, 0, l.roll, sx, sy, sz); centre(m, 1.41);
    } else if (twin) {
      // Two bows through each other: one stands behind and leans the other way.
      const a = b.parts![2].pos, c = b.parts![3].pos, o = i === 2 ? -1 : 1, cos = Math.cos(l.yaw), sin = Math.sin(l.yaw); place(m, (a[0] + c[0]) / 2 + (cos * 0.26 - sin * 0.1) * o, y, (a[2] + c[2]) / 2 - (sin * 0.26 + cos * 0.1) * o, l.yaw + (i === 3 ? 0.5 : -0.25), 0, o * 0.3, sx, sy, sz);
    } else place(m, x, y + p[w + 4] * k, z, l.yaw + shakeOf(part), 0, 0, sx, sy, sz);
    // In jail they stand on the bench behind the door, close to the bars, so that all of them show over its lower half. Whoever is wrong stands in the middle of the doorway.
    const no = part.act === "back";
    l.hang = no && inside(part) ? 1 : l.hang + ((inside(part) ? 1 : 0) - l.hang) * (1 - Math.exp(-7 * dt)); if (l.hang > 0.01 && jail) { const ox = Math.sin(jail.turn), oz = -Math.cos(jail.turn), u = ((x - jail.pos[0]) * oz - (z - jail.pos[2]) * ox) * (no ? -1 : -0.28) + (no && bothBack(i, b) ? (i - 2.5) * 0.9 : 0), out = no ? 1.75 : 1.1; m[3] += (ox * out + oz * u) * l.hang; m[7] += (no ? 0.1 : 0.48) * l.hang + Math.sin(l.hang * Math.PI) * 0.4; m[11] += (oz * out - ox * u) * l.hang; }
    if (part.act === "word" || next === "call") { const cos = Math.cos(yaw), sin = Math.sin(yaw), u = (x - bx) * cos - (z - bz) * sin, push = odd + (u + odd > -odd ? 1 : -1) * gap; m[3] += cos * push; m[11] -= sin * push; }
    l.copies.add(i, m); if (part.act !== "carried" && y < 2.5) shadeUnder([x, 0, z], 1.15 * k, 0.9 * (1 - y / 3));
  }

  /** The nose. He points up a little (UP), so that both nostrils show to the camera. In the word he hangs before the middle. Else he hops after the others, small and worried, and at the end he jumps up at the locked door, because he wants to be with them. */
  function sniff(b: Boss, dt: number, time: number, x: number, z: number): void {
    const n = rig!.noses, p = n.pose, s = n.skeleton, open = (b.x.nose ?? 0) > 0.5, word = b.act !== "apart" && b.act !== "jailed", fx = Math.sin(yaw), fz = Math.cos(yaw), rest = b.act === "rest"; nose.wiggle = Math.max(0, nose.wiggle - dt * 1.6); p.fill(0); for (let i = 0; i < s.n; i++) p.fill(1, i * 9 + 6, i * 9 + 9); p.fill(1, s.whole, s.whole + 3);
    const shy = word && !open && b.act !== "sneeze" && b.act !== "call" && b.act !== "rise" ? 1 : 0;
    if (b.act === "rise") { const t = b.t - 1.0, k = clamp(t / 0.4, 0, 1); nose.size = 1.05; nose.home = 1; nose.x = x + fx * 0.5 - fz * odd; nose.z = z + fz * 0.5 + fx * odd; nose.y = 1.0 + 8 * (1 - k * k); nose.yaw = yaw; if (k >= 1) nose.wiggle = Math.max(nose.wiggle, 1 - (t - 0.4) * 2); }
    else if (word) {
      nose.home = Math.min(1, nose.home + dt * (b.act === "call" ? 1.1 : 6)); const h = soft(nose.home), y = 1.0 + 0.42 * alone + by - (rest ? 0.2 : 0), e = nose.home < 1 ? 1 - Math.exp(-7 * dt) : 1, front = 0.5 + 0.12 * alone, gx = x + fx * front - fz * odd, gz = z + fz * front + fx * odd;
      nose.x += (gx - nose.x) * e; nose.z += (gz - nose.z) * e; nose.y += (y - nose.y) * (nose.home < 1 ? e : 1 - Math.exp(-22 * dt)); nose.yaw += turn(yaw - nose.yaw) * (1 - Math.exp(-14 * dt)); nose.vy = 0; nose.spin *= Math.exp(-8 * dt); nose.size += ((open ? 1.16 : shy ? 0.92 : 1.05) * (1 - 0.2 * alone) * (0.6 + 0.4 * h) - nose.size) * (1 - Math.exp(-9 * dt));
    } else {
      nose.home = 0; let tx = b.pos[0], tz = b.pos[2]; if (b.act === "jailed" && jail) { tx = jail.pos[0] + Math.sin(jail.turn) * (jail.d / 2 + 0.8); tz = jail.pos[2] - Math.cos(jail.turn) * (jail.d / 2 + 0.8); }
      const ex = tx - nose.x, ez = tz - nose.z, d = Math.hypot(ex, ez), v = b.act === "jailed" ? 15 : 3.4, floor = 0.3; if (d > 0.5) { nose.x += (ex / d) * Math.min(d, v * dt); nose.z += (ez / d) * Math.min(d, v * dt); nose.yaw += turn(Math.atan2(ex, ez) - nose.yaw) * (1 - Math.exp(-9 * dt)); }
      else if (b.act === "jailed" && jail) nose.yaw += turn(Math.PI - jail.turn - nose.yaw) * (1 - Math.exp(-6 * dt)); nose.vy -= 24 * dt; nose.y += nose.vy * dt; if (nose.y < floor) { nose.y = floor; nose.spin = 0; nose.vy = b.act === "jailed" ? 7.4 : d > 0.5 ? 4.6 : 2.6; nose.wiggle = Math.max(nose.wiggle, 0.25); } nose.size += (0.62 - nose.size) * (1 - Math.exp(-6 * dt)); nose.spin *= Math.exp(-1.2 * dt); if (nose.y < 1.2) shadeUnder([nose.x, 0, nose.z], 0.55, 0.8);
    }
    const beat = Math.floor(time * 12) / 12, sniffing = open ? Math.sin(beat * 11) : 0, itch = b.act === "sneeze" && b.t < 0.7 ? b.t / 0.7 : 0, blow = b.act === "sneeze" && b.t > 0.7 && b.t < 1.0 ? 1 : 0, wig = Math.sin(time * 38) * nose.wiggle;
    // Wide and swinging when a kick counts. Pinched and drawn in when it does not.
    const wing = open ? 0.12 + 0.14 * sniffing : shy ? -0.14 : 0.05, flare = 1 + wing + itch * 0.5 + blow * 0.7; for (const side of WINGS) { const k = s.slot(side, 6); p[k] = flare; p[k + 1] = 1 + wing * 0.6 + itch * 0.4; p[k + 2] = 1 + wing * 0.5; p[s.slot(side, 3)] = (side === "wingL" ? 1 : -1) * wing * 0.3; }
    const swell = 1 + (open ? 0.05 * sniffing : 0) + 0.25 * itch + 0.2 * blow, bulb = s.slot("bulb", 6); p[bulb] = swell * (1 - 0.1 * shy); p[bulb + 1] = swell * (rest ? 1.12 : 1); p[bulb + 2] = swell * (1 + blow * 0.4); p[s.slot("bulb")] = rest ? 6 : itch * -16; p[s.slot("bulb", 2)] = open ? Math.sin(beat * 5.5) * 9 : 0; p[s.slot("bridge", 7)] = 1 + (rest ? 0.18 : 0) - shy * 0.12;
    s.solve(p, rig!.picture.data, rig!.picture.bones(NOSE)); rig!.picture.extra(NOSE, 0, open ? 0.1 + 0.06 * sniffing : 0, 0); rig!.picture.face(NOSE, 0, 0, 0, 0, 0.5, 0, 1 | (shy ? 1 << PART.prop : 0) | (b.stage > 2 ? 1 << PART.lookB : 0));
    const air = 1 + clamp(nose.vy * 0.03, -0.12, 0.2), q = nose.size * (1 + Math.abs(wig) * 0.08); place(m, nose.x, nose.y, nose.z, nose.yaw + wig * 0.3, nose.spin - UP, wig * 0.35, q / Math.sqrt(air), q * air, q / Math.sqrt(air)); n.copies.add(NOSE, m);
  }

  /** The sign above the jail: dull plates that light up. The next one breathes, so the order can be read there. */
  function light(b: Boss, dt: number, time: number): void {
    const g = rig!.sign, n = b.x.lit ?? 0, p = g.pose, s = g.skeleton, d = rig!.picture.data, o = rig!.picture.bones(SIGN) + PAL; pop += dt; if (n !== lit) { if (n > lit) pop = 0; lit = n; }
    for (let i = 0; i < 4; i++) {
      const on = i < n, fresh = i === n - 1 ? Math.exp(-pop * 4) : 0, party = b.act === "jailed" && n === 4 ? Math.max(0, Math.sin(time * 12 - i * 1.3)) : 0, next = i === n ? breath(time) : 0, no = i === n && b.parts!.some((l) => l.act === "back" && l.t < 1.2) ? 1 : 0, z = s.slot(`l${i}`, 6), k = 1 + fresh * 0.5 * Math.abs(Math.cos(pop * 14)) + party * 0.1 + next * 0.1 + no * 0.22; p[z] = p[z + 1] = k; p[s.slot(`l${i}`, 4)] = party * 0.2; p[s.slot(`l${i}`, 2)] = fresh * Math.sin(pop * 22) * 16 + no * Math.sin(time * 20) * 9;
      const c = on ? lamp : i === n ? wait : dull, gain = on ? 1.7 + fresh * 2 + party : i === n ? 0.75 + next * 1.1 + no * 0.6 : 0.8, slot = o + PLATE[i] * 4; d[slot] = c.r * gain; d[slot + 1] = c.g * gain; d[slot + 2] = c.b * gain;
    }
    s.solve(p, d, rig!.picture.bones(SIGN)); if (!jail) return; const sin = Math.sin(jail.turn), cos = -Math.cos(jail.turn); place(m, jail.pos[0] + sin * (jail.d / 2 + 0.1), jail.h + 0.15, jail.pos[2] + cos * (jail.d / 2 + 0.1), Math.PI - jail.turn, 0, 0, 1.1, 1.1, 1.1); g.copies.add(SIGN, m);
  }

  /** Ink above the three rings: it hangs, gets heavy, falls in time and splashes. And the way of O on the ground. */
  function marks(b: Boss, state: GameState, dt: number, time: number): void {
    const n = rig!.bits, low = rig!.low;
    for (let i = 0; i < 3; i++) {
      const id = i === 0 ? b.x.m0 : i === 1 ? b.x.m1 : b.x.m2, w = b.act === "shiver" ? state.warnings.find((q) => q.id === id && q.shape.kind === "ring") : undefined, d = drops[i];
      if (w) { const k = clamp(w.t / w.dur, 0, 1), down = clamp((k - 0.84) / 0.16, 0, 1), grow = soft(k * 2.4), wob = Math.sin(Math.floor(time * 12) * 2.1 + i) * 0.06; d.x = w.pos[0]; d.z = w.pos[2]; d.k = k; n.pin(i, d.x, 5.2 - 0.5 * k - 4.4 * down * down, d.z, i, (0.72 + wob) * grow, (0.8 - wob + 0.5 * down + 0.25 * k) * grow, (0.72 + wob) * grow, 0); }
      else if (d.k >= 0) { d.k = -1; n.pin(i, 0, -9, 0, 0, 0, 0, 0, 0); if (b.act === "shake") { n.burst(0, d.x, 0.3, d.z, low ? 7 : 12, 5, 6.5, 0.17, 1.3); for (let j = 0; j < 3; j++) n.throw(0, d.x + Math.sin(j * 2.1) * 0.8, 0.2, d.z + Math.cos(j * 2.1) * 0.8, 0, -1, 0, 0.55, 1.6, 0); } }
    }
    const o = b.parts![1], on = b.act === "apart" && (o.act === "roll" || o.act === "wobble") ? 1 : 0, seen = dash > 0.02 || on; dash += (on - dash) * (1 - Math.exp(-9 * dt)); if (!seen) return; const many = low ? 16 : 26, r = b.x.or, dir = b.x.od;
    for (let i = 0; i < many; i++) { if (dash < 0.02) { n.pin(3 + i, 0, -9, 0, 0, 0, 0, 0, 1); continue; } const a = (i / many) * Math.PI * 2 + dir * time * 0.5, ahead = turn(a - Math.atan2(o.pos[2] - b.x.oz, o.pos[0] - b.x.ox)) * dir, near = ahead > 0 ? 1 - ahead / Math.PI : 0, q = dash * (0.55 + 0.75 * near); n.pin(3 + i, b.x.ox + Math.cos(a) * r, 0.03, b.x.oz + Math.sin(a) * r, -a, 0.13 * q, 0.03, 0.42 * q, 1); }
  }

  return {
    root,
    async prepare(_setup, world, tier) {
      const { models, relief } = await load(), low = tier === "low", picture = new PosePicture(6), uHot = { value: new Color(HOT) }; jail = world.jail;
      for (let i = 0; i < 6; i++) { picture.colors(i, INK); picture.colors(i, PINK, true); picture.extra(i, 0, 0, 0); picture.face(i, 0, 0, 0, 0, 0.5, 0, 1); }
      const material = clayFigures(picture.texture, relief, { rim: 1.15, iris: "#8a2f1d", uniforms: { uHot }, vertexHead: "varying float vCoat;", vertexMain: "vCoat = abs(aPart.x - 2.) < .5 && !wiped ? 1. : 0.;", fragmentHead: "varying float vCoat; uniform vec3 uHot;", fragmentColor: COAT });
      const copies = (n: string, most: number) => { const x = models.get(n)!, c = new Copies(low ? x.far : x.near, material, most); root.add(c.mesh); return c; }, b = copies("b", 1), o = copies("o", 1), s = copies("s", 2), n = copies("nose", 1), g = copies("sign", 1);
      const make = (row: number, name: string, moves: Record<string, Move>, c: Copies, phase: number) => { const k = new Skeleton(models.get(name)!); return new Letter(row, k, Object.fromEntries(Object.entries(moves).map(([key, x]) => [key, { ...k.clip(x), share: x.share ?? false }])), c, phase); };
      const nk = new Skeleton(models.get("nose")!), gk = new Skeleton(models.get("sign")!), bits = new Bits(low ? 34 : 80, ["#1d1a28", "#fff4dc"], false, 0.75, 29); root.add(bits.mesh);
      rig = { picture, copies: [b, o, s, n, g], letters: [make(0, "b", B, b, 0), make(1, "o", O, o, 0.25), make(2, "s", S, s, 0.5), make(3, "s", S, s, 0.62)], noses: { skeleton: nk, pose: nk.neutral(), copies: n }, sign: { skeleton: gk, pose: gk.neutral(), copies: g }, material, bits, low };
      m.set([0.001, 0, 0, 0, 0, 0.001, 0, -9, 0, 0, 0.001, 0]); rig.copies.forEach((c, i) => { c.clear(); c.add([0, 1, 2, NOSE, SIGN][i], m); c.done(); }); act = "";
    },
    frame(dt, state, events, alpha, time) {
      if (!rig) return; const b = state.boss, r = rig; for (const c of r.copies) c.clear(); if (!b?.parts) { for (const c of r.copies) c.done(); act = ""; for (const l of r.letters) l.act = l.name = ""; r.bits.frame(dt); last = state.time; return; }
      const steps = Math.round((state.time - last) / STEP), back = 1 - alpha; last = state.time;
      const lastAct = act; if (!act) { bx = b.pos[0]; by = b.pos[1]; bz = b.pos[2]; bdx = bdy = bdz = 0; yaw = Math.PI - b.heading; lit = b.x.lit ?? 0; nose.x = bx; nose.z = bz; } if (steps > 0) { bdx = (b.pos[0] - bx) / steps; bdy = (b.pos[1] - by) / steps; bdz = (b.pos[2] - bz) / steps; if (Math.abs(bdx) + Math.abs(bdz) > 1) bdx = bdy = bdz = 0; bx = b.pos[0]; by = b.pos[1]; bz = b.pos[2]; } yaw += turn(Math.PI - b.heading - yaw) * (1 - Math.exp(-14 * dt)); act = b.act;
      let hero: V3 | null = null; for (const u of state.units) if (u.id === state.active) hero = u.pos;
      for (const e of events) {
        if (e.type === "ballHit" && e.unit <= -2 && r.letters[-2 - e.unit]) { r.letters[-2 - e.unit].bump = 1; r.bits.burst(0, e.pos[0], 1.3, e.pos[2], 7, 4, 4, 0.13, 1); }
        if (e.type !== "boss") continue; const [x, y, z] = e.pos, bits = r.bits, what = e.what;
        if (what === "nose") nose.wiggle = 1; else if (what === "apart") { nose.vy = 9; nose.spin = 9; nose.wiggle = 1; bits.burst(0, x, 1.4, z, r.low ? 14 : 24, 6, 6, 0.17, 1.4); } else if (what === "stamp") bits.burst(0, x, 0.15, z, r.low ? 12 : 22, 7, 5, 0.18, 1.3); else if (what === "crash") { r.letters[0].bump = 1; bits.burst(0, x, 1.4, z, 14, 4, 5, 0.17, 1.4); }
        else if (what === "together") { bits.burst(0, x, 1.2, z, 12, 4, 6, 0.13, 1); for (const l of r.letters) l.bump = 0.8; } else if (what === "whip" || what === "turnback" || what === "skid") bits.burst(0, x, y + 0.2, z, 5, 2.6, 2.4, 0.11, 0.9); else if (what === "tangle") { r.letters[2].bump = r.letters[3].bump = 1; }
      }
      let n = 0; for (const p of b.parts) if (!HELD_IN.has(p.act)) n++; const even = n === 3 ? 0.46 : 0, one = n === 1 ? 1 : 0; alone = lastAct ? alone + (one - alone) * (1 - Math.exp(-6 * dt)) : one; odd += (even - odd) * (act === "call" || act === "march" ? 1 - Math.exp(-6 * dt) : 0); if (!lastAct) odd = even; gap = b.act === "apart" || n === 1 ? 0 : b.act === "call" ? 0.34 * soft(b.t / 1.2) : 0.34;
      for (let i = 0; i < 4; i++) letter(r.letters[i], i, b, state, dt, steps, back, time, hero); sniff(b, dt, time, bx - bdx * back, bz - bdz * back); light(b, dt, time); marks(b, state, dt, time); r.bits.frame(dt);
      r.picture.texture.needsUpdate = true; wordStats.calls = 1; wordStats.triangles = r.bits.triangles; for (const c of r.copies) { c.done(); if (c.count) { wordStats.calls++; wordStats.triangles += c.triangles * c.count; } }
    },
    clear() { if (rig) { for (const c of rig.copies) c.dispose(); rig.bits.dispose(); rig.material.dispose(); rig.picture.texture.dispose(); rig = undefined; } root.clear(); act = ""; },
  };
}
