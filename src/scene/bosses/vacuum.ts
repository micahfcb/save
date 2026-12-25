/**
 * The chalk vacuum of the blackboard. The bag is his face and his mood: half full and calm, blown up while he sucks, empty and limp when he is dizzy. The wide floor head is his mouth, the brush his moustache.
 * Two draw calls. Shapes: vacuum/shapes.ts. Shaders: vacuum/chalk.ts. The way of the cord: sim/cord.ts, shared with the rules.
 * The line on the floor is drawn here too: at the boss with him, and in the first wave alone (one draw call), from state.trail.
 *
 * ACTS. enter: he draws himself, plugs himself in and wakes up. follow: he eats the line. swell: the warning. suck. tight: the cord is at its end, he pulls. pop: the plug comes out, the air goes out of him. dizzy, carried, flying, jailed.
 *   slip: he wipes himself off. gulp, spit: a ball goes in, and comes out again. wipe: he rubs out a peg at tx, tz. still: he waits.
 * X. sx, sz: the socket. n: at how many places the cord lies around a peg, 0 to 4. p0, d0, w0 to p3, d3, w3: number of the peg (in the order of the solids with look "peg"), side, and how far around, as in cord.ts. The same peg can come twice.
 *   gone0, gone1, gone2: how much of that peg is wiped away, 0 to 1, from the top down. The world draws the pegs.
 *   long: whole length of the cord. tight: 0 loose to 1 at its end. tx, tz: where he looks. far, wide: length (from his middle) and width of the wind in meters, as the warning.
 * PARTS. The line on the floor, oldest point first, the last one is the hero: id "line", pos, t and dur its age and its whole life.
 */
import { Euler, Group, Matrix4, Mesh, Quaternion, Vector3, Vector4 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { cordPath, type Peg, type Wrap } from "../../sim/cord.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import { lines, rub, type LineUniforms, type RubUniforms } from "./vacuum/chalk.ts";
import { BONE, BONES, CORD, floorShape, HOSE, lineShape, powerOf, rubShape, TRAIL } from "./vacuum/shapes.ts";

const UP = new Vector3(0, 1, 0), HELD = 1 / 12, BOIL = 1 / 6, STEP = 1 / 60;
/** His size in the arena. Small, he gets smaller than `size` says, because he is so wide. */
const BIG = 1.25, sizeOf = (size: number) => BIG * size ** 1.26, TALL = 3.2;
/** In jail he presses his eyes to the bars. How far behind the door, how far he then comes forward, how far beside its middle, and how large. */
const JAIL = { in: 1.85, lean: 0.35, side: -1.0, size: 0.72 };
/** Shares of `enter`: his lines, the rubbing, the plug flies into the socket, and he wakes up. */
const ENTER = { lines: 0.4, rub: [0.25, 0.55], plug: [0.55, 0.72], wake: 0.72 };
/** Loose end of the cord when the plug is out: pieces and their length. */
const TAIL = 11, PIECE = 0.26;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin;
/** What a pose sets. bagX, bagY, bagZ: half sizes of the bag. pear, flop, limp: its cloth. nod, roll, squash: the whole body. open: the jaw. up, low: edges of the lids. tilt: above 0 angry. brow, browTurn: height and slant of the brows. arm: 0 up, 1 forward, -1 hanging. press: 1 in jail, his mouth is pulled in. bulge: 1 his eyes stick out between the bars. */
type Pose = { bagX: number; bagY: number; bagZ: number; pear: number; flop: number; limp: number; lean: number; tip: number; nod: number; roll: number; squash: number; open: number; smile: number; up: number; low: number; tilt: number; pupil: number; brow: number; browTurn: number; tongue: number; gx: number; gy: number; eye: number; suck: number; arm: number; press: number; bulge: number };
const CALM: Pose = { bagX: 0.98, bagY: 0.94, bagZ: 0.84, pear: 0.16, flop: 0, limp: 0, lean: 0, tip: 0, nod: 0, roll: 0, squash: 1, open: 0.1, smile: 0.24, up: 0.92, low: 1.3, tilt: -0.1, pupil: 0.66, brow: 0.03, browTurn: -0.2, tongue: 0, gx: 0, gy: -0.2, eye: 1, suck: 0, arm: 0, press: 0, bulge: 0 };
const FULL: Partial<Pose> = { bagX: 1.32, bagY: 1.14, bagZ: 1.08, pear: -0.04, smile: -0.14, browTurn: 0.42, brow: -0.1, eye: 1.08 };
const EMPTY: Partial<Pose> = { bagX: 0.98, bagY: 0.66, bagZ: 0.72, pear: 0.42, flop: 0.55, limp: 1, arm: -1 };
/** These begin with a jump: no soft way into them. */
const SNAP = new Set(["suck", "pop", "spit", "enter"]);
/** He is wider and higher than the other bosses. */
bossSize.vacuum = { shade: 2.15, high: 3.55, wide: 1.15 };
export const vacuumStats = { calls: 0, triangles: 0 };

export function createVacuum(): ScenePart {
  const all = new Group(), root = new Group(); root.name = "vacuum"; root.matrixAutoUpdate = false; all.add(root); let fill: Mesh | null = null, drawn: Mesh | null = null, floor: Mesh | null = null, pegs: Peg[] = [], jail: WorldSpec["jail"];
  const bone = Array.from({ length: BONES }, () => new Matrix4()), own: RubUniforms & LineUniforms = {
    uBone: { value: bone }, uCloth: { value: new Vector4() }, uSmile: { value: 0 }, uGaze: { value: new Vector4() }, uEye: { value: new Vector4() }, uSwirl: { value: 0 }, uCord: { value: Array.from({ length: CORD }, () => new Vector4()) }, uTrail: { value: Array.from({ length: TRAIL }, () => new Vector3()) },
    uHose: { value: Array.from({ length: HOSE }, () => new Vector3()) }, uSuck: { value: new Vector4(0, 0, 6, 2) }, uHand: { value: 0 }, uWhole: { value: 1 }, uShow: { value: { x: 1, y: 1 } }, uPuff: { value: new Vector4(0, 0, 0, 1) }, uPuffHow: { value: new Vector4(1, 1, 0, 0) } };
  const now: Pose = { ...CALM }, p = new Vector3(), s = new Vector3(), q = new Quaternion(), e = new Euler(), back = new Matrix4(), other = new Matrix4(), carriage = new Matrix4(), v = new Vector3(), w = new Vector3(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0];
  let act = "", beat = -1, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, last = 0, yaw = 0, liftedYaw = 0, spun = 0, rolled = 0, speed = 0, puffFor = 1, fired = 0, loose = false;
  /** The loose tail: places now and before. The first one is at his back. */
  const tail = Array.from({ length: TAIL }, () => new Vector3()), old = Array.from({ length: TAIL }, () => new Vector3());
  const set = (i: number, bx: number, by: number, bz: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) => bone[i].compose(p.set(bx, by, bz), q.setFromEuler(e.set(rx, ry, rz)), s.set(sx, sy, sz));
  /** A place on the front of the bag, in the units of the bag, through the same cloth as in the shader. */
  const onBag = (bx: number, by: number, out: Vector3): Vector3 => { const n = powerOf(BONE.bag), bz = Math.max(0, 1 - Math.abs(bx) ** n - Math.abs(by) ** n) ** (1 / n), k = 1 - now.pear * by + now.limp * 0.1 * sin(by * 7 + bx * 3); return out.set(bx * k + now.flop * soft((by + 0.6) / 1.6) * (by + 0.6) * 0.5, by - (by > 0 ? now.limp * 0.16 * Math.abs(bx) : 0), bz * k); };
  function puff(at: Vector3 | V3, size: number, time = 0.6, up = 1): void { const [a, b, c] = at instanceof Vector3 ? at.toArray() : at; own.uPuff.value.set(a, b, c, 0.001); own.uPuffHow.value.set(size, up, own.uPuffHow.value.z, own.uPuffHow.value.w); puffFor = time; }
  /** Does something once in an act. */
  const once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false;

  /** The pose that he wants to have. t in seconds, k as share of the act. */
  function want(b: Boss, time: number): Pose {
    const t = b.t, k = clamp(b.t / Math.max(0.01, b.dur)), tight = b.x.tight ?? 0;
    switch (b.act) {
      // He is in a hurry for the line: nose down, he chews, and the bag pumps.
      case "follow": { const go = clamp(speed / 3), pump = sin(time * 13); const a: Pose = { ...CALM, nod: 0.05 * go, roll: 0.035 * go * sin(time * 9), open: 0.14 + go * (0.13 + 0.12 * pump), bagX: 1.0 + 0.05 * go * pump, bagY: 0.96 - 0.05 * go * pump, gy: -0.42, up: 0.86, pupil: 0.6, smile: 0.2, suck: 0.3 * go, arm: -0.5 };
        // The cord gets short: worried brows, wide eyes, and he leans into it.
        return tight > 0 ? { ...a, up: 0.92 + 0.6 * tight, pupil: 0.66 - 0.2 * tight, brow: 0.03 + 0.12 * tight, browTurn: -0.2 - 0.35 * tight, smile: 0.2 - 0.3 * tight, nod: a.nod + 0.10 * tight, gx: 0.5 * tight, eye: 1 + 0.06 * tight } : a; }
      case "gulp": return { ...CALM, bagX: 1.0 + 0.4 * sin(k * Math.PI), bagZ: 0.84 + 0.2 * sin(k * Math.PI), up: 1.6, pupil: 0.45, brow: 0.12, open: 0.05, smile: 0.05 };
      // The warning: he breathes in, and gets bigger and bigger. The mouth is shut, the cheeks are full.
      case "swell": { const g = soft(k * 1.1), n = (a: number, c: number) => a + (c - a) * g; return { ...CALM, bagX: n(0.98, 1.42), bagY: n(0.94, 1.2), bagZ: n(0.84, 1.14), pear: n(0.16, -0.1), nod: -0.16 * g, open: 0, smile: n(0.2, -0.22), up: n(0.9, 0.42), low: n(1.2, 0.62), tilt: n(0, 0.6), pupil: n(0.62, 0.46), browTurn: n(-0.1, 0.46), brow: n(0, -0.08), roll: 0.03 * g * sin(time * 40), eye: n(1, 1.06), arm: 0.5 }; }
      case "suck": return { ...CALM, ...FULL, nod: 0.09, lean: 0.1, open: 0.62, up: 0.48, low: 0.78, tilt: 0.62, pupil: 0.44, suck: 1, arm: 1 };
      case "spit": return { ...CALM, bagX: 0.86, bagY: 0.8, open: 0.75, nod: -0.16 * (1 - k), up: 0.5, tilt: 0.4, pupil: 0.5, browTurn: 0.35, smile: -0.05 };
      // He pulls with all his strength. The cord holds.
      case "tight": return { ...CALM, bagX: 1.12, bagY: 1.02, bagZ: 0.94, nod: 0.15 + 0.03 * sin(time * 31), roll: 0.03 * sin(time * 37), open: 0.16, smile: -0.2, up: 1.6, low: 1.6, pupil: 0.4, brow: 0.16, browTurn: -0.55, eye: 1.14, gx: 0.9 * sin(time * 2.2), gy: 0.05, arm: -0.62 };
      // The air goes out of him, as out of a balloon.
      case "pop": { const g = soft((k - 0.12) / 0.8), f = 0.13 * (1 - g) * sin(time * 38); return { ...CALM, bagX: 1.3 - 0.32 * g + f, bagY: 1.15 - 0.49 * g - f, bagZ: 1.05 - 0.33 * g, pear: 0.42 * g, limp: g, flop: 0.55 * g * sin(time * 9), nod: k < 0.2 ? 0.26 : 0.04, open: 0.55 - 0.25 * g, up: 1.6, low: 1.6, pupil: 0.34, brow: 0.24, browTurn: -0.5, eye: 1.2 - 0.16 * g, tongue: g, arm: k < 0.5 ? 0.6 : -1 }; }
      case "dizzy": return { ...CALM, ...EMPTY, nod: 0.03 * sin(time * 1.7), roll: 0.05 * sin(time * 2.4), open: 0.3, smile: -0.1, up: 1.6, low: 1.6, brow: 0.16, browTurn: -0.5, tongue: 1, eye: 1.02 };
      case "carried": case "flying": return { ...CALM, ...EMPTY, flop: 0.7 * sin(time * 7), open: 0.36 + 0.1 * sin(time * 9), smile: -0.1, up: 1.6, low: 1.6, brow: 0.2, browTurn: -0.5, tongue: 1, eye: 1.08, pupil: 0.36, gy: 0, arm: b.act === "flying" ? 0.8 : -0.6 };
      // In jail he sulks, and looks from side to side.
      case "jailed": return { ...CALM, bagX: 0.94, bagY: 0.78, bagZ: 0.76, pear: 0.34, limp: 0.35, open: 0.02, smile: -0.26, up: 0.5, low: 1.2, tilt: -0.35, pupil: 0.62, brow: 0.06, browTurn: -0.5, gx: 0.6 * sin(time * 1.1), gy: -0.1, eye: 1.2, arm: -0.55, press: 1, bulge: soft((t - 0.45) / 0.2) };
      case "slip": return { ...CALM, bagX: 0.9, bagY: 0.84, open: 0.12, smile: 0.34, up: 0.62, tilt: 0.3, pupil: 0.6, browTurn: 0.25, gx: 0.3, eye: 1.25, arm: -0.4, press: 1 };
      // The nozzle goes to and fro over the peg.
      case "wipe": return { ...CALM, arm: 1, roll: 0.05 * sin(time * 8), up: 0.6, tilt: 0.4, browTurn: 0.3, smile: 0.3, pupil: 0.55 };
      case "enter": { const awake = k >= ENTER.wake, g = clamp((k - ENTER.wake) / 0.12), over = awake ? 1 + 0.35 * sin(g * Math.PI) : 1; return awake ? { ...CALM, bagX: 0.98 * over, bagY: 0.94 * over, up: g < 0.5 ? 1.6 : 0.92, eye: 1 + 0.12 * (over - 1), pupil: 0.56, brow: 0.16 * (1 - g), smile: 0.3, squash: 1 + 0.14 * sin(g * Math.PI * 2) * (1 - g * 0.5), arm: 0 } : { ...CALM, ...EMPTY, flop: 0.3, open: 0.04, smile: 0, up: -1.7, brow: -0.06, browTurn: -0.1 }; }
      default: { const blink = (time * 0.31) % 1 > 0.965; return { ...CALM, low: blink ? -0.2 : 1.3, up: blink ? 0.1 : 0.92 }; }
    } void t;
  }

  /** Bones out of the pose. */
  function build(b: Boss, time: number): void {
    const B = BONE, dizzy = b.act === "dizzy" || b.act === "carried" || b.act === "flying" || (b.act === "pop" && b.t > b.dur * 0.55), sucking = now.suck > 0.5;
    const breath = sucking ? 0.03 * sin(time * 34) : b.act === "swell" ? 0.012 * sin(time * 44) : dizzy ? 0.02 * sin(time * 3) : 0.025 * sin(time * 2.6), tremble = sucking ? 0.02 * sin(time * 47) : 0, sway = dizzy ? 0.09 * sin(time * 2.4) : 0;
    const top = 0.92 + now.open * 0.34 + tremble, bx = now.bagX * (1 + breath), by = now.bagY * (1 - breath * 0.6), bz = now.bagZ * (1 + breath), bagY = top + 0.38 + by * 0.86;
    set(B.body, 0, 0, 0, 1, 1, 1); const deep = 1 - 0.62 * now.press, jaw = (jz: number) => (jz + 0.1) * deep - 0.1 - 0.35 * now.press; set(B.bag, sway * 0.5, bagY, -0.24 + now.lean + 0.3 * now.press, bx, by, bz, now.lean * 0.8, 0, now.tip + sway); set(B.collar, 0, top + 0.44, -0.05, 0.52, 0.16, 0.42);
    set(B.top, 0, top, jaw(0.72), 1.42, 0.36, 0.66 * deep, -now.open * 0.3); set(B.low, 0, 0.24 - now.open * 0.04, jaw(0.72 + now.open * 0.12), 1.24, 0.15, 0.6 * deep, now.open * 0.06); set(B.throat, 0, (top + 0.24) / 2, jaw(0.62), 1.18, Math.max(0.12, (top - 0.24) / 2), 0.56 * deep);
    set(B.nose, 0, top + 0.18, jaw(1.32), 0.19, 0.16, 0.14); const tl = now.tongue; if (tl > 0.05) set(B.tongue, 0.34, 0.36, 1.2 + 0.14 * tl, 0.3, 0.08, 0.36 * tl, 0.3); else set(B.tongue, 0, 0, 0, 0, 0, 0);
    set(B.wheelL, -1.3, 0.5, -0.36, 0.16, 0.5, 0.5, rolled); set(B.wheelR, 1.3, 0.5, -0.36, 0.16, 0.5, 0.5, rolled);
    for (const i of [0, 1]) {
      const k = i ? 1 : -1; onBag(k * 0.41, 0.2 - (dizzy ? 0.08 * k : 0), v).applyMatrix4(bone[B.bag]); const r = 0.41 * now.eye * (dizzy && i ? 0.88 : 1); set(i ? B.eyeR : B.eyeL, v.x, v.y, v.z - 0.06 + 0.42 * now.bulge, r, r * 1.12, r * 0.62, 0, k * 0.16, now.tip);
      set(i ? B.browR : B.browL, v.x + k * 0.01, v.y + r * 1.12 + 0.07 + now.brow, v.z + 0.03 + 0.42 * now.bulge, 1, 1, 1, 0, k * 0.2, k * now.browTurn + now.tip + (dizzy ? 0.3 * sin(time * 3 + i * 2) : 0));
    }
    own.uCloth.value.set(now.pear, now.flop, now.limp, 0); own.uSmile.value = now.smile; own.uGaze.value.set(now.gx, now.gy, now.tilt, 0); own.uEye.value.set(now.up, now.low, dizzy ? time * 0.7 : now.pupil, dizzy ? 1 : 0); own.uSwirl.value = soft(now.suck * 2 - 0.6);
    // The hose is his arm. Up: it waves. Forward: it points at the hero. Hanging: it drags on the floor.
    const on = clamp(now.arm), limp = clamp(-now.arm), rub_ = b.act === "wipe" ? sin(time * 8) : 0, wave = sin(time * (sucking ? 9 : 2)) * (sucking ? 0.05 : 0.12), hose = own.uHose.value as Vector3[];
    hose[0].set(1.05, 0.72, 0); hose[1].set(1.78, 0.78 - 0.3 * limp, -0.1); hose[2].set(2.22 + wave * 0.4, 1.55 - 0.85 * limp, -0.15 + 0.1 * on); hose[3].set(2.2 + wave + rub_ * 0.3, 2.32 - 1.75 * limp - 0.2 * on, 0.05 + 0.25 * on + 0.4 * limp); hose[4].set(2.05 + wave * 1.6 + 0.2 * limp + rub_ * 0.8, 2.85 - 2.55 * limp - 0.35 * on, 0.35 + 0.65 * on + 0.55 * limp);
    // The whole body turns around its wheels.
    carriage.compose(p.set(0, 0.5, -0.36), q.setFromEuler(e.set(now.nod, 0, now.roll)), s.set(1 / Math.sqrt(now.squash), now.squash, 1 / Math.sqrt(now.squash))); other.makeTranslation(0, -0.5, 0.36); carriage.multiply(other); if (now.nod < 0 || now.roll) { /* He never sinks into the floor. */ carriage.elements[13] += Math.abs(now.roll) * 0.9 + Math.max(0, now.nod) * 0.9; } else carriage.elements[13] += now.nod * 0.9;
    for (const h of hose) h.applyMatrix4(carriage); v.copy(hose[HOSE - 1]).sub(hose[HOSE - 2]).normalize(); q.setFromUnitVectors(UP, v); bone[B.nozzle].compose(p.copy(hose[HOSE - 1]).addScaledVector(v, 0.24), q, s.set(0.62 * (1 + 0.06 * (sucking ? 1 : 0) * sin(time * 40)), 0.32, 0.24));
    for (let i = 0; i < BONES; i++) if (i !== B.nozzle && i !== B.wheelL && i !== B.wheelR && i !== B.plug && i !== B.socket) bone[i].premultiply(carriage);
  }

  /** The cord while it hangs in the socket, or while the plug flies. from: share of it that is gone already. Leaves the place of the plug in `w`. */
  function wire(b: Boss, time: number, end: Vector3, from: number, whole: number): void {
    const list = own.uCord.value as Vector4[], sx = b.x.sx ?? 0, sz = b.x.sz ?? -11, wraps: Wrap[] = []; for (let i = 0; i < Math.min(4, b.x.n ?? 0); i++) wraps.push({ peg: b.x[`p${i}`], side: b.x[`d${i}`], turn: b.x[`w${i}`] });
    const l0 = Math.hypot(sx, sz) || 1, ox = -sx / l0, oz = -sz / l0, pieces = cordPath(sx + ox * 0.34, sz + oz * 0.34, wraps, pegs, end.x, end.z); let used = 0; for (const c of pieces) used += c.long;
    const tight = b.act === "tight" || b.act === "pop" ? 1 : b.x.tight ?? 0, slack = Math.max(0, (b.x.long ?? used) - used), sag = Math.min(0.65, slack * 0.11) * (1 - soft(tight * 1.6)), quake = 0.055 * soft((tight - 0.35) / 0.5) * (b.act === "pop" ? 0 : 1), points: [number, number, number, number][] = []; let at = 0;
    // How high it comes to a peg and leaves it. Where it has been before, it lies on top of itself.
    const low = wraps.map((c, i) => 0.32 + Math.min(4, wraps.slice(0, i).reduce((a, o) => a + (o.peg === c.peg ? o.turn / (Math.PI * 2) : 0), 0)) * 0.2), high = wraps.map((c, i) => low[i] + Math.min(4, c.turn / (Math.PI * 2)) * 0.2); let peg = 0;
    const add = (px: number, pz: number, py: number, run: number) => { if (run >= from * used) points.push([px, py, pz, run]); };
    pieces.forEach((c, i) => {
      if (c.peg) { const n = Math.max(1, Math.ceil(Math.abs(c.sweep) / 0.42)); for (let j = 0; j < n; j++) { const a = c.a + (c.sweep * j) / n; add(c.peg.x + Math.cos(a) * c.peg.r, c.peg.z + Math.sin(a) * c.peg.r, low[peg] + ((high[peg] - low[peg]) * j) / n, at + (c.long * j) / n); } peg++; at += c.long; return; }
      const n = Math.max(2, Math.ceil(c.long / 0.55)), nx = -(c.to[1] - c.from[1]) / Math.max(c.long, 0.01), nz = (c.to[0] - c.from[0]) / Math.max(c.long, 0.01), next = pieces[i + 1], ha = i ? high[peg - 1] : 0.42, hb = next ? low[peg] : end.y;
      for (let j = i ? 1 : 0; j <= n; j++) { const k = j / n, run = at + c.long * k, free = sin(Math.PI * k), mid = Math.min(1, free * 1.6), off = sag * mid * sin(run * 1.25 + 1) + quake * free * (((Math.floor(time / HELD) + j) % 2) * 2 - 1), line = ha + (hb - ha) * k, lie = 0.09 + (ha - 0.09) * Math.max(0, 1 - k * c.long / 0.9) + (hb - 0.09) * Math.max(0, 1 - (1 - k) * c.long / 1.1); add(c.from[0] + (c.to[0] - c.from[0]) * k + nx * off, c.from[1] + (c.to[1] - c.from[1]) * k + nz * off, lie + (line - lie) * soft((tight - 0.2) / 0.5) + Math.abs(quake * free) * 0.6, run); } at += c.long;
    });
    if (points.length < 2) points.push([end.x, end.y, end.z, used - 0.01], [end.x, end.y, end.z, used]);
    const n = points.length - 1; for (let i = 0; i < CORD; i++) { const f = (i / (CORD - 1)) * n, k = Math.min(n - 1, Math.floor(f)), g = f - k, a = points[k], c = points[k + 1]; list[i].set(a[0] + (c[0] - a[0]) * g, a[1] + (c[1] - a[1]) * g, a[2] + (c[2] - a[2]) * g, a[3] + (c[3] - a[3]) * g); }
    // While the plug flies, the end of the cord jumps up like a whip.
    if (from > 0) for (let i = 0; i < 12; i++) list[i].y += 0.9 * sin(Math.min(1, from * 1.3) * Math.PI) * (1 - i / 12) ** 2; void whole;
  }
  /** The loose tail swings and drags. */
  function swing(dt: number, whole: number, hard: boolean): void {
    const far = PIECE * whole; if (hard || tail[0].distanceTo(v) > 4) for (let i = 0; i < TAIL; i++) { if (hard && loose) break; tail[i].set(v.x, Math.max(0.08, v.y - i * far), v.z); old[i].copy(tail[i]); } loose = true;
    const h = Math.min(dt, 1 / 30); for (let i = 1; i < TAIL; i++) { const a = tail[i], o = old[i], ground = a.y < 0.12 ? 0.72 : 0.965, mx = (a.x - o.x) * ground, my = (a.y - o.y) * 0.97, mz = (a.z - o.z) * ground; o.copy(a); a.x += mx; a.y += my - 16 * h * h; a.z += mz; if (a.y < 0.08) a.y = 0.08; }
    for (let j = 0; j < 8; j++) { tail[0].copy(v); for (let i = 1; i < TAIL; i++) { const a = tail[i - 1], c = tail[i]; w.copy(c).sub(a); const l = w.length() || 1, k = (l - far) / l; if (i === 1) c.addScaledVector(w, -k); else { a.addScaledVector(w, k / 2); c.addScaledVector(w, -k / 2); } if (c.y < 0.08) c.y = 0.08; } } tail[0].copy(v);
    const list = own.uCord.value as Vector4[]; for (let i = 0; i < CORD; i++) { const f = (1 - i / (CORD - 1)) * (TAIL - 1), k = Math.min(TAIL - 2, Math.floor(f)), g = f - k, a = tail[k], c = tail[k + 1]; list[i].set(a.x + (c.x - a.x) * g, a.y + (c.y - a.y) * g, a.z + (c.z - a.z) * g, (i / (CORD - 1)) * far * TAIL); }
  }

  /** The points of the floor line with their corners rounded, as a hand draws. x, how fresh, z. */
  const soft_ = Array.from({ length: TRAIL }, () => new Vector3());
  function trace(dots: NonNullable<Boss["parts"]>, from: number): number {
    let n = 0; for (let i = from; i < dots.length; i++) { const o = dots[i], next = dots[i + 1]; if (i === dots.length - 2 && n && Math.hypot(o.pos[0] - next.pos[0], o.pos[2] - next.pos[2]) < 0.4) continue; soft_[n++].set(o.pos[0], clamp((1 - o.t / Math.max(0.01, o.dur)) * 2.2), o.pos[2]); }
    // Each point goes to the middle between itself and its neighbors, three times. Both ends stay.
    for (let round = 0; round < 3; round++) { let px = soft_[0].x, pz = soft_[0].z; for (let i = 1; i < n - 1; i++) { const a = soft_[i], c = soft_[i + 1], ax = a.x, az = a.z; a.x = (px + 2 * ax + c.x) / 4; a.z = (pz + 2 * az + c.z) / 4; px = ax; pz = az; } }
    return n;
  }

  /** Writes the line into the uniforms. */
  function lay(dots: NonNullable<Boss["parts"]>): void { const trail = own.uTrail.value as Vector3[], many = dots.length ? trace(dots, Math.max(0, dots.length - TRAIL)) : 0; for (let i = 0; i < TRAIL; i++) { if (many < 2) { trail[i].set(0, 0, 0); continue; } const f = (i / (TRAIL - 1)) * (many - 1), n = Math.min(many - 2, Math.floor(f)); trail[i].lerpVectors(soft_[n], soft_[n + 1], f - n); } }

  return {
    root: all,
    async prepare(_setup, world, tier) {
      jail = world.jail; pegs = world.solids.filter((o) => o.look === "peg").map((o) => ({ x: o.pos[0], z: o.pos[2], r: o.shape.kind === "round" ? o.shape.r : 0.5 })); act = ""; loose = false; if (fill) return;
      const low = tier === "low"; fill = new Mesh(rubShape(low), rub(own)); drawn = new Mesh(lineShape(low), lines(own)); drawn.renderOrder = 0.5; floor = new Mesh(floorShape(low), drawn.material); floor.renderOrder = 0.5; floor.frustumCulled = floor.visible = false; all.add(floor);
      vacuumStats.calls = 2; vacuumStats.triangles = 0; for (const m of [fill, drawn]) { m.frustumCulled = false; root.add(m); vacuumStats.triangles += m.geometry.index!.count / 3; }
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!fill || !drawn || !floor) return; root.visible = !!b && b.id === "vacuum"; const alone = b ? undefined : state.trail; floor.visible = !!alone && alone.length > 1;
      if (!b) own.uPuffHow.value.w = 0; if (floor.visible) { const l = alone![alone!.length - 1].pos; floor.position.set(l[0], 0, l[2]); floor.updateMatrixWorld(true); own.uHand.value = Math.floor(time / BOIL); lay(alone!); }
      if (!b || b.id !== "vacuum") { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; speed = 0; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } if (b.act === "enter") loose = false; }
      const went = Math.hypot(dx, dz) / STEP, k = clamp(b.t / Math.max(0.01, b.dur)); speed += (went - speed) * (1 - Math.exp(-8 * dt)); rolled += dt * (b.act === "tight" ? 16 : b.act === "suck" ? 3 : speed * 1.6);
      const aim = Math.PI - b.heading; yaw = yaw + turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-12 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0; const whirl = b.act === "pop" ? Math.PI * 2 * soft((k - 0.15) / 0.75) : 0;
      // Where he is.
      const caught = b.act === "jailed" || b.act === "slip", whole = caught ? BIG * JAIL.size : sizeOf(b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null; own.uWhole.value = whole;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * whole, 1.35 * whole, whole, time);
      else if (b.act === "flying") place(rows, px, py + TALL * whole * 0.35, pz, yaw + spun, -0.6, 0, whole, whole, whole);
      else if (caught) { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in + JAIL.lean * now.bulge; place(rows, n.pos[0] + nx * out + nz * JAIL.side, 0.3, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, whole, whole, whole); }
      else { const lurch = b.act === "pop" ? 0.9 * soft(k / 0.16) * (1 - 0.3 * k) : 0; place(rows, px + sin(yaw) * lurch, py + (b.act === "pop" ? 0.5 * sin(clamp(k / 0.3) * Math.PI) : 0), pz + Math.cos(yaw) * lurch, yaw + whirl, 0, 0, whole, whole, whole); }
      const r = rows; root.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); root.matrixWorldNeedsUpdate = true; root.updateMatrixWorld(true);
      // Pose and drawing are held, like in a film of single pictures.
      own.uSuck.value.y += dt * 1.5; own.uHand.value = Math.floor(time / BOIL); const tick = Math.floor(time / HELD), step = tick !== beat || fresh;
      if (step) {
        beat = tick; const goal = want(b, time); if (b.act !== "dizzy" && b.act !== "jailed" && b.act !== "tight" && b.x.tx !== undefined) goal.gx += sin(Math.atan2(b.x.tx - x, b.x.tz - z) - yaw) * 0.7; const soon = first || (fresh && SNAP.has(b.act)) ? 1 : b.act === "enter" || b.act === "pop" ? 0.75 : 0.45;
        for (const n of Object.keys(now) as (keyof Pose)[]) now[n] += (goal[n] - now[n]) * soon; act = b.act; build(b, time);
        // His own drawing comes and goes.
        const show = own.uShow.value; if (b.act === "enter") { show.x = clamp(k / ENTER.lines); show.y = clamp((k - ENTER.rub[0]) / (ENTER.rub[1] - ENTER.rub[0])); } else if (b.act === "slip") { show.x = 1 - soft((k - 0.45) / 0.5); show.y = 1 - soft((k - 0.2) / 0.5); } else show.x = show.y = 1;
      }
      // The wind is as long and as wide as the warning on the floor.
      const dots0 = (b.parts ?? []).length, eats = b.act !== "suck", wind = own.uSuck.value; wind.x = b.act === "suck" ? now.suck : b.act === "follow" && dots0 > 1 ? soft(now.suck * 3.4) * 0.55 : 0; own.uPuffHow.value.z = b.act === "follow" ? 1 : 0; /* The lesson of the partner: her line is broad. */ own.uPuffHow.value.w += ((b.x.teach ? 1 : 0) - own.uPuffHow.value.w) * Math.min(1, dt * 5); wind.z = eats ? 2.6 : (b.x.far ?? 9) / whole; wind.w = eats ? 0.9 : ((b.x.wide ?? 3.2) / 2 / whole) * 1.05;
      // The line on the floor. Its oldest end goes into his mouth.
      lay((b.parts ?? []).filter((o) => o.id === "line"));
      // The cord.
      v.set(0, 0.55, -0.95).applyMatrix4(carriage).applyMatrix4(root.matrixWorld); const out = b.act === "dizzy" || b.act === "carried" || b.act === "flying" || caught, list = own.uCord.value as Vector4[];
      if (out) swing(dt, clamp(whole, 0.55, BIG), first);
      else if (step || b.act === "pop") {
        const gone = b.act === "pop" ? soft((k - 0.04) / 0.5) : 0; wire(b, time, v, 0, whole); const used = list[CORD - 1].w; if (gone > 0) { const stay = clamp((PIECE * BIG * (TAIL - 1)) / Math.max(used, 0.1)); wire(b, time, v, gone * (1 - stay), whole); }
        if (b.act === "enter" && k < ENTER.wake) { // The plug hops from his side into the socket.
          const g = soft((k - ENTER.plug[0]) / (ENTER.plug[1] - ENTER.plug[0])), sx = list[0].x, sz = list[0].z, lx = v.x + (sx - v.x) * 0.16 + 0.9, lz = v.z + (sz - v.z) * 0.16, ax = lx + (sx - lx) * g, az = lz + (sz - lz) * g; for (let i = 0; i < CORD; i++) { const f = i / (CORD - 1), bend = sin(f * Math.PI); list[i].set(ax + (v.x - ax) * f + 0.5 * sin(f * 9) * bend * (1 - g * 0.6), k < ENTER.rub[0] ? -5 : 0.09 + Math.max(0, 1 - f * 5) * (0.33 * g + 1.6 * sin(g * Math.PI)) + (v.y - 0.09) * Math.max(0, f * 6 - 5), az + (v.z - az) * f, f * 8); }
        }
        if (b.act === "pop") { for (let i = 0; i < TAIL; i++) { const f = (1 - i / (TAIL - 1)) * (CORD - 1), c = list[Math.floor(f)]; tail[i].set(c.x, c.y, c.z); old[i].copy(tail[i]); } loose = true; } else if (b.act !== "enter") loose = false;
      }
      // Plug and socket stand in the world, whatever he does.
      back.copy(root.matrixWorld).invert(); const c0 = list[0], c1 = list[2]; p.set(c1.x - c0.x, (c1.y - c0.y) * 0.8, c1.z - c0.z); const plugged = !out && b.act !== "pop" && !(b.act === "enter" && k < ENTER.plug[1]), sx = b.x.sx ?? 0, sz = b.x.sz ?? -11, l0 = Math.hypot(sx, sz) || 1, face = Math.atan2(-sx, -sz), big = out ? clamp(whole, 0.6, BIG) : BIG, jig = plugged ? 0.05 * (b.x.tight ?? (b.act === "tight" ? 1 : 0)) * ((tick % 2) * 2 - 1) : 0;
      if (plugged) p.set(-sx / l0, 0, -sz / l0); if (p.lengthSq() < 1e-6) p.set(0, 0, 1); p.normalize(); q.setFromUnitVectors(w.set(0, 0, -1), p); other.compose(new Vector3(c0.x, Math.max(0.12, c0.y), c0.z).addScaledVector(p, jig - (plugged ? 0.02 : 0)), q, s.set(0.2 * big, 0.15 * big, 0.24 * big)); bone[BONE.plug].multiplyMatrices(back, other); if (b.act === "enter" && k < ENTER.rub[0]) bone[BONE.plug].makeScale(0, 0, 0);
      other.compose(p.set(sx, 0.44, sz), q.setFromEuler(e.set(0, face, 0)), s.set(0.55, 0.42, 0.14)); bone[BONE.socket].multiplyMatrices(back, other);
      // Dust where something happens.
      const cloud = own.uPuff.value; cloud.w = Math.min(1, cloud.w + dt / puffFor);
      if (b.act === "enter" && once(1, k >= ENTER.plug[1])) puff([sx, 0.6, sz], 1.6, 0.45); if (b.act === "enter" && once(2, k >= ENTER.wake + 0.05)) puff([x, 1.2, z], 3.2, 0.7, 0.5);
      if (b.act === "pop") { if (once(1, true)) puff([sx, 0.6, sz], 1.8, 0.3); if (once(2, k > 0.3)) puff(p.set(0, 1.9, 0).applyMatrix4(root.matrixWorld), 3, 0.7, 0.8); if (once(4, k > 0.75)) puff(p.set(0, 0.6, 0).applyMatrix4(root.matrixWorld), 2.6, 0.6, 0.4); }
      if (b.act === "slip" && once(1, k > 0.5)) puff(p.set(0, 1.1, 0.4).applyMatrix4(root.matrixWorld), 2.2, 0.7); if (b.act === "wipe" && b.x.tx !== undefined && cloud.w >= 1) { const g = pegs.findIndex((o) => Math.hypot(o.x - b.x.tx, o.z - b.x.tz) < 1); puff([b.x.tx, 0.2 + 2.5 * (1 - (b.x[`gone${g}`] ?? 0)), b.x.tz], 1.8, 0.3, 0.3); }; if (b.act === "spit" && once(1, true)) puff(p.set(0, 0.6, 1.9).applyMatrix4(root.matrixWorld), 1.6, 0.4);
    },
    clear() { for (const o of [fill, drawn, floor]) if (o) { o.geometry.dispose(); (o.material as { dispose(): void }).dispose(); } root.clear(); if (floor) all.remove(floor); fill = drawn = floor = null; act = ""; },
  };
}
