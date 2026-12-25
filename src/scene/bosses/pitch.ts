/**
 * The Pitch: a soccer field of cardboard and cut paper that stands up. He reads the state of src/sim/bosses/pitch.ts and
 * changes nothing. Poses are held for a twelfth of a second. Travel, pokes and the ball move in every frame.
 */
import { DataTexture, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, DynamicDrawUsage, Vector3, type BufferAttribute, type BufferGeometry, type ShaderMaterial, type Texture } from "three";
import { STEP, type Boss, type GameState, type ScenePart, type V3 } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { loadModels, type Model } from "../cast/pack.ts";
import { centre, place } from "../cast/skeleton.ts";
import { loadPicture, look, shadeUnder } from "../kit.ts";
import { BONE, BONES, paper } from "./pitch/material.ts";
import { FIELDS, PITCH, REST, type Clip, type Field } from "./pitch/moves.ts";
import { CARD, FOLD_LOW, paperAt } from "./pitch/paper.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, RAD = Math.PI / 180, FLAGS = 4, GROUND = 0.1;
/** His size when he is folded up. The rules say 0.3 then, and mean the room that he needs. */
const SMALL = 0.58, LETTER = 2.7;
/** Where the arms sit on the card: low corners, high corners. Seen from the front, his left is x above 0. */
const SHOULDER: readonly (readonly [number, number])[] = [[4.1, 1.05], [-4.1, 1.05], [3.5, 5.05], [-3.5, 5.05]];
const at = Object.fromEntries(FIELDS.map((f, i) => [f, i])) as Record<Field, number>, N = FIELDS.length;
type Ready = { times: number[]; poses: Float32Array[]; loop: number; share: boolean };
const ready = (c: Clip): Ready => ({ times: c.keys.map((k) => k[0]), poses: c.keys.map((k) => Float32Array.from(FIELDS, (f) => k[1][f] ?? REST[f])), loop: c.loop ?? 0, share: c.share ?? false });
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x), soft = (k: number) => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };
/** These begin on their first pose at once. */
const SNAP = new Set(["rise", "poke", "shoot", "gulp", "gulpUp", "fall", "slip", "flying"]);

type Files = { models: Map<string, Model>; color: Texture; relief: Texture };
const files = new Map<string, Promise<Files>>();
function load(small: boolean): Promise<Files> {
  const key = small ? "-s" : "", found = files.get(key); if (found) return found;
  const p = Promise.all([loadModels("pitch"), loadPicture(`models/cast/pitch-color${key}.webp`, "mid", true), loadPicture(`models/cast/pitch-relief${key}.webp`, "mid", false)]).then(([models, color, relief]) => ({ models, color, relief })).catch((e) => { files.delete(key); throw e; });
  files.set(key, p); return p;
}

/** Copies of one shape, each with four rows of numbers for its shader (see pitch/material.ts). */
class Copies {
  readonly mesh: Mesh; readonly rows: Float32Array[]; private g = new InstancedBufferGeometry(); private a: InstancedBufferAttribute[]; n = 0; readonly triangles: number;
  constructor(shape: BufferGeometry, material: ShaderMaterial, most: number) {
    for (const k in shape.attributes) this.g.setAttribute(k, shape.attributes[k] as BufferAttribute); this.g.setIndex(shape.index); this.triangles = shape.index!.count / 3;
    this.a = ["iA", "iB", "iC", "iD"].map((name) => { const x = new InstancedBufferAttribute(new Float32Array(most * 4), 4); x.setUsage(DynamicDrawUsage); this.g.setAttribute(name, x); return x; }); this.rows = this.a.map((x) => x.array as Float32Array);
    this.g.instanceCount = 0; this.mesh = new Mesh(this.g, material); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false;
  }
  put(row: number, x: number, y: number, z: number, w: number): void { const r = this.rows[row], i = this.n * 4; r[i] = x; r[i + 1] = y; r[i + 2] = z; r[i + 3] = w; }
  done(): void { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const x of this.a) x.needsUpdate = true; this.n = 0; }
  dispose(): void { this.g.dispose(); }
}
/** A flag as it is drawn: its tip, where the pole points, how it trembles. */
class Flag { tip = new Vector3(); up = new Vector3(0, 1, 0); hand = new Vector3(); from = new Vector3(); act = ""; since = 9; wob = 0; size = 1; fresh = true; blow = 0; }

type Rig = { card: Mesh; arms: Copies; flags: Copies; balls: Copies; bits: Bits; materials: ShaderMaterial[]; flat: DataTexture; bone: Float32Array; uniforms: Record<string, { value: unknown }>; clips: Record<string, Ready> };
export const pitchStats = { triangles: 0, calls: 0 };

export function createPitch(): ScenePart {
  const root = new Group(), m = new Float32Array(12), world = new Matrix4(), cur = new Float32Array(N), from = new Float32Array(N), goal = new Float32Array(N), card = new Float32Array(CARD.length), lump = new Float32Array(3), flags = Array.from({ length: FLAGS }, () => new Flag());
  const uFold = new Float32Array(4), uBend = new Float32Array(4), uEar = new Float32Array(4), uLump = new Float32Array(4), uTongue = new Float32Array([0, 0, 0, 0.13]), uLook = new Float32Array(8), uMood = new Float32Array(4), uLid = new Float32Array([0.1, 0.28, 0.12]);
  let rig: Rig | undefined, act = "", name = "", clock = 0, tick = -1, last = 0, px = 0, pz = 0, py = 0, dx = 0, dy = 0, dz = 0, yaw = 0, spun = 0, blink = 2, walked = 0, sway = 0, swayV = 0, gaze = 0, nod = 0, ballTurn = 0, puff = 0, heroX = 0, heroZ = 0, hang = 0, late = 9, size = 1, open = 0; const lifted: V3 = [0, 0, 0]; let liftedYaw = 0; let jail: { pos: V3; turn: number; d: number } | undefined;
  const p0 = [0, 0, 0], p1 = [0, 0, 0], p2 = [0, 0, 0], v = new Vector3(), w = new Vector3(), o = new Vector3(), side = new Vector3(), ahead = new Vector3();

  function pose(c: Ready, t: number, out: Float32Array): void {
    const { times, poses, loop } = c, end = times.length - 1; if (loop) t = ((t % loop) + loop) % loop; let i = end; while (i > 0 && times[i] > t) i--; if (i === end && !loop) { out.set(poses[end]); return; }
    const n = i === end ? 0 : i + 1, to = i === end ? loop : times[n], k = clamp((t - times[i]) / Math.max(1e-6, to - times[i]), 0, 1), e = k * k * (3 - 2 * k), a = poses[i], b = poses[n]; for (let j = 0; j < N; j++) out[j] = a[j] + (b[j] - a[j]) * e;
  }
  /** Puts a stiff part on the card: at the point (x, y), turned by `lean` around the line across him and by `tip` in the plane. */
  function sit(bone: number, x: number, y: number, z: number, lean: number, tip: number, sx: number, sy: number, sz: number, moveY = 0, moveX = 0, on = y): void {
    paperAt(p0, x, on, 0, card, uEar[2], lump); paperAt(p1, x + 0.05, on, 0, card, uEar[2], lump); paperAt(p2, x, on + 0.05, 0, card, uEar[2], lump);
    v.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]).normalize(); w.set(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]).normalize(); o.crossVectors(v, w).normalize(); w.crossVectors(o, v);
    const cl = Math.cos(lean), sl = Math.sin(lean), ct = Math.cos(tip), st = Math.sin(tip), b = rig!.bone, i = bone * 12;
    // Columns of the turned part, in the frame of the card: first tip, then lean.
    const ax = ct * sx, ay = st * cl * sx, az = st * sl * sx, bx = -st * sy, by = ct * cl * sy, bz = ct * sl * sy, cy = -sl * sz, cz = cl * sz;
    const V = [v.x, v.y, v.z], W = [w.x, w.y, w.z], O = [o.x, o.y, o.z];
    for (let r = 0; r < 3; r++) { const X = V[r] * ax + W[r] * ay + O[r] * az, Y = V[r] * bx + W[r] * by + O[r] * bz, Z = W[r] * cy + O[r] * cz; b[i + r * 4] = X; b[i + r * 4 + 1] = Y; b[i + r * 4 + 2] = Z; b[i + r * 4 + 3] = p0[r] + O[r] * z + (X * moveX) / sx + (Y * moveY) / sy - X * x - Y * y; }
  }

  function draw(b: Boss, time: number, state: GameState): void {
    const r = rig!, c = r.clips[name], p = goal, whole = Math.max(0.01, b.dur); pose(c, c.share ? clamp(b.t / whole, 0, 1) : c.loop ? clock : name === "fold" || name === "rise" || name === "show" ? clock : b.t, p);
    const k = SNAP.has(name) ? 1 : soft((clock + 0.03) / 0.16); for (let i = 0; i < N; i++) cur[i] = p[i] = from[i] + (p[i] - from[i]) * k;
    const s = Math.sin(yaw), q = Math.cos(yaw), fwd = (dx * s + dz * q) / STEP, aside = (dx * q - dz * s) / STEP, speed = Math.hypot(fwd, aside), small = p[at.low] > 90;
    // Paper drags behind, and swings through when he stops.
    swayV = swayV * 0.66 + (clamp(-fwd / 7, -1, 1) - sway) * 0.4; sway += swayV; p[at.lean] += sway * 24; p[at.twist] += clamp(aside * 3, -12, 12);
    if (name === "drift" && speed > 0.2) { const a = (walked / 1.5) * Math.PI, t = Math.sin(a); p[at.roll] += t * 4.5; p[at.up] += Math.abs(t) * 0.12; p[at.turn] += t * 7; p[at.twist] -= t * 8; }
    if (name === "aim" || name === "wind") { const a = (b.t / whole) ** 3, x = Math.floor(clock * 12) % 2 ? 1 : -1; p[at.roll] += x * a * 1.4; p[at.twist] += x * a * 5; }
    // Older and older: waves in the paper, and corners that stay folded.
    const old = clamp(b.stage, 1, 3) - 1; for (let i = 0; i < 4; i++) card[i] = p[i] * RAD; card[4] = p[at.lean] * RAD / 6; card[5] = p[at.curl] * RAD / 4.5; card[6] = p[at.twist] * RAD / 6; card[7] = (p[at.earL] + (small ? 0 : [0, 38, 118][old])) * RAD; card[8] = (p[at.earR] + (small ? 0 : [0, 0, 64][old])) * RAD; card[9] = p[at.dent];
    const flutter = name === "fall" || name === "flying" ? 0.1 : 0; uEar[2] = small ? 0 : [0.015, 0.055, 0.12][old] + flutter * Math.sin(time * 40);
    // The ball inside him: up from the mouth, then it rests as a lump and gets smaller.
    puff += HELD; const gone = name === "burp" ? clamp(b.t / whole, 0, 1) : 0; if (name === "burp") { lump[0] = 0; lump[1] = 2.9 - 0.7 * soft(gone / 0.6); lump[2] = gone < 0.6 ? 0.55 + 0.5 * soft(gone / 0.55) + (Math.floor(clock * 12) % 2) * 0.08 : 0; } else { lump[0] = Math.sin(puff * 5) * 0.3 * clamp(puff - 0.6, 0, 1); lump[1] = 0.9 + 2.1 * soft(puff / 0.55); lump[2] = Math.max(0, 0.85 * (1 - clamp((puff - 0.7) / 2.2, 0, 1))); if (puff > 9) puff = 9; }
    for (let i = 0; i < 4; i++) uFold[i] = card[i]; uBend[0] = card[4]; uBend[1] = card[5]; uBend[2] = card[6]; uEar[0] = card[7]; uEar[1] = card[8]; uEar[3] = card[9]; uLump[0] = lump[0]; uLump[1] = lump[1]; uLump[2] = lump[2];

    // Face.
    const act_ = state.units.find((u) => u.id === state.active); let a = 0, up = 0; const lost = name === "dizzy" || name === "fold" || name === "flying" || name === "carried"; if (act_ && !lost) { const big = state.boss!.parts?.[4], t = name === "gape" && big && (big.act === "fly" || big.act === "lies") ? big.pos : act_.pos; a = clamp(turn(Math.atan2(t[0] - px, t[2] - pz) - yaw) / 0.9, -1, 1); up = name === "lying" || name === "gulp" ? -0.4 : -0.75; }
    gaze += (a - gaze) * 0.7; nod += (up - nod) * 0.7; const swim = name === "lying" ? Math.sin(time * 5) * 0.2 : 0, wide = p[at.lid], shut = blink < 0 && !lost ? 1.05 : wide, slant = p[at.slant] - [0, 5, 10][old] * (p[at.slant] < 0 ? 1 : 0);
    for (let i = 0; i < 2; i++) { uLook[i * 4] = gaze * 0.36 + swim * (i ? 1 : -1); uLook[i * 4 + 1] = nod * 0.32; uLook[i * 4 + 2] = shut; uLook[i * 4 + 3] = clamp(slant * 0.014, -0.4, 0.4); } uMood[0] = p[at.pupil]; uMood[1] = lost && name !== "carried" && clock > (name === "fold" ? 0.3 : 0) ? 1 : 0; uMood[2] = p[at.squint];
    const g = p[at.goal] * RAD, up_ = p[at.brow] - (blink < 0 ? 0.05 : 0); sit(BONE.goal, 0, 0, 0, g, 0, 1, 1, p[at.deep]);
    open = clamp((b.x.mouth ?? 0) + p[at.open], 0, 1); if (name === "gulp") open = b.t < 0.12 ? 1 : 0; const chew = (name === "gulp" || puff < 1.6) && puff > 0.2 && open < 0.5 ? (Math.floor(clock * 6) % 2 ? 0.16 : 0) : 0; if (name === "stuck") open = 0.42 + (Math.floor(clock * 12) % 2) * 0.04;
    // The upper teeth slide up behind the card, the lower ones sink into the ground.
    const stands = clamp(g / 1.2, 0, 1), short = 1 - 0.86 * open * stands; sit(BONE.teethT, 0, 0, 0, g, 0, 1, short, 1, 1.2 * open * (1 - stands) + 2 * (1 - short) + chew, chew * 0.6); sit(BONE.teethB, 0, 0, 0, g, 0, 1, short, 1, -1.0 * open * (1 - stands) - chew * 0.5, -chew);
    uTongue[0] = p[at.tongue]; uTongue[1] = -0.12 - p[at.tongueDown] * RAD * 0.4; uTongue[2] = p[at.tongue] > 2 ? 0.05 : -0.5; if (p[at.tongue] > 0.05) sit(BONE.tongue, 0, 0.5, -0.25, g, 0, 1, 1, 1, 0.5); else sit(BONE.tongue, 0, 0.5, -0.4, g, 0, 0.001, 0.001, 0.001, 0.5);
    const pop = p[at.pop] * RAD, spinEye = name === "dizzy" || name === "fold" ? 1.06 : 1; for (let i = 0; i < 2; i++) { const n = i ? -1 : 1, swell = (p[at.lid] < 0 ? 1.1 : 1) * spinEye; sit(i ? BONE.eyeR : BONE.eyeL, n * 0.6, 4.12, pop * 0.9, pop, 0, swell, swell, 1); sit(i ? BONE.browR : BONE.browL, n * 0.62, 4.94, 0.02 + pop * 0.9, pop, -n * slant * RAD * 0.9 + (i ? 0.03 : -0.02), 1, 1, 1, up_ + 0.82, 0, 4.12); }
    (r.uniforms.uParts as { value: number }).value = 1 | (old > 0 ? 16 : 0) | (old > 1 ? 32 : 0);
  }

  /** The acts of the rules, with one that only the picture knows: folding up, before he is dizzy. */
  const nameOf = (b: Boss) => (b.act === "dizzy" && act !== "carried" && act !== "flying" && (name === "fold" ? clock < 1.3 : act !== "dizzy") ? "fold" : b.act === "gulp" && b.x.upright ? "gulpUp" : PITCH[b.act] ? b.act : "drift");

  /** A place on the card, in the world. */
  function onCard(out: Vector3, x: number, y: number, z: number): Vector3 { paperAt(p0, x, y, z, card, uEar[2], lump); return out.set(p0[0], p0[1], p0[2]).applyMatrix4(world); }

  function wave(b: Boss, dt: number, time: number): void {
    const r = rig!, parts = b.parts, four = b.stage === 2, hidden = cur[at.low] > 60 || cur[at.left] > 50 || cur[at.right] > 50 || name === "carried" || name === "jailed" || name === "flying" || (name === "rise" && clock < 1.05); ahead.set(Math.sin(yaw), 0, Math.cos(yaw)); side.set(ahead.z, 0, -ahead.x);
    for (let i = 0; i < FLAGS; i++) {
      const f = flags[i], part = parts?.[i], a = part?.act ?? "held", s = i % 2 ? -1 : 1, high = i > 1; f.since += dt; if (a !== f.act) { f.act = a; f.since = 0; f.from.copy(f.tip); f.blow = s; if (a === "stuck") { f.wob = 1; const u = (part!.pos[0] - heroX) * side.x + (part!.pos[2] - heroZ) * side.z; f.blow = u < 0 ? -1 : 1; r.bits.burst(1, part!.pos[0], 0.1, part!.pos[2], 5, 2.2, 3, 0.12, 0.9, 3); } if (a === "pulled") f.wob = 1; }
      if (hidden || (high && !four && a === "held") || a === "none") { f.fresh = true; continue; }
      const [sx, sy] = SHOULDER[i], from_ = onCard(v, sx, sy, 0.1), out = w, up = o; let follow = 16, big_ = 1; f.wob *= Math.exp(-2.4 * dt);
      if (a === "poke") big_ = 1.3; else if (a === "stuck") big_ = 1.02; if (a === "poke" && part) {
        const dirX = part.pos[0] - from_.x, dirZ = part.pos[2] - from_.z, d = Math.hypot(dirX, dirZ) || 1, k = clamp(part.t / Math.max(0.01, part.dur || b.dur), 0, 1); out.set(part.pos[0], part.pos[1] + (part.pos[1] < 0.02 ? 1.1 * (1 - k * k) : 0), part.pos[2]); up.set(-dirX / d, 0.42 + 0.3 * k, -dirZ / d).normalize(); follow = 60;
      } else if (a === "stuck" && part) {
        const dirX = part.pos[0] - from_.x, dirZ = part.pos[2] - from_.z, d = Math.hypot(dirX, dirZ) || 1, pull = clamp(-cur[at.tilt] / 14, 0, 1) * 0.35, wob = Math.sin(f.since * 34) * f.wob * 0.34; out.set(part.pos[0], -0.1, part.pos[2]); up.set(-dirX / d * (0.55 + pull) + side.x * wob, 1, -dirZ / d * (0.55 + pull) + side.z * wob).normalize(); follow = 90;
      } else if (a === "pulled") {
        // Out it comes, turns twice in the air, and he grows a new one.
        const t = f.since, k = clamp(t / 0.8, 0, 1), spin = t * 13; out.copy(f.from); out.x += side.x * s * 2.6 * k; out.z += side.z * s * 2.6 * k; out.y = f.from.y + 6.4 * t - 8 * t * t + 0.1; up.set(Math.sin(spin) * side.x, Math.cos(spin), Math.sin(spin) * side.z); follow = 90;
      } else {
        const aim = a === "aim" && part, sw = Math.sin(time * 2.3 + i * 1.7) * 0.06, stiff = clamp(cur[at.tilt] / -90, 0, 1); let ax = 0, az = 0; if (aim) { ax = Math.sin(part.heading); az = -Math.cos(part.heading); }
        if (aim) {
          // Like a spear before the throw: over his head, so that no stand hides it, and larger than before. The tip looks at its aim. At the end it trembles.
          // Close to him the picture ends below his upper edge, so the flags stay lower there.
          const k = soft(part.t / 0.4), far = clamp(part.t / Math.max(0.01, part.dur || b.dur), 0, 1); up.set(-ax * 0.72 + side.x * s * 0.3, 0.78, -az * 0.72 + side.z * s * 0.3).normalize(); out.copy(from_).addScaledVector(side, s * (0.5 - 0.6 * k * (high ? 0 : 1))); out.x -= ax * (0.5 * far - 0.9); out.z -= az * (0.5 * far - 0.9);
          const near = clamp((Math.hypot(heroX - px, heroZ - pz) - 5) / 4, 0, 1); out.y = from_.y + (high ? -2.6 + 1.2 * near : 0.2 + 1.3 * near) * k + 0.3 * far; if (far > 0.65) out.y += (Math.floor(time * 12) % 2 ? 1 : -1) * 0.07; follow = 14; big_ = 1 + 0.4 * k;
        }
        else { out.copy(from_).addScaledVector(side, s * (1.0 - 0.4 * stiff)).addScaledVector(ahead, 0.35 * (1 - stiff)); out.y = Math.max(0.25, out.y - (high ? 0.5 : 0.75)); up.copy(side).multiplyScalar(s * (0.2 + sw) + 0.5 * stiff * s).addScaledVector(ahead, 0.1); up.y = 1;
          // While another flag aims, this one hangs its cloth, so that only the dangerous ones stand up.
          if (b.act === "aim") { up.addScaledVector(side, s * 0.9); up.y = -0.35; out.y = Math.max(1.9, out.y + 0.3); big_ = 0.8; } up.normalize(); }
      }
      const e = f.fresh ? 1 : 1 - Math.exp(-follow * dt); f.fresh = false; f.tip.lerp(out, e); f.up.lerp(up, e).normalize(); f.size += (big_ - f.size) * (1 - Math.exp(-12 * dt)); f.hand.copy(f.tip).addScaledVector(f.up, 1.35 * f.size);
      const cloth = 6 + time * (a === "poke" ? 30 : 7), bend = a === "stuck" ? 0.3 + 0.5 * clamp(-cur[at.tilt] / 14, 0, 1) + Math.sin(f.since * 34) * f.wob * 0.8 : a === "poke" ? -0.3 : 0; r.flags.put(0, f.tip.x, f.tip.y, f.tip.z, size * f.size); r.flags.put(1, f.up.x, f.up.y, f.up.z, bend * -1); r.flags.put(2, side.x * f.blow - ahead.x * 0.3, 0.1, side.z * f.blow - ahead.z * 0.3, Math.floor(cloth * 1.7) / 1.7 + i); r.flags.n++;
      // The arm: an accordion of paper. The longer it gets, the flatter its folds.
      if (a === "pulled") { f.hand.copy(from_).addScaledVector(side, s * (0.5 + 0.7 * Math.exp(-f.since * 5) * Math.abs(Math.cos(f.since * 22)))); }
      const d = f.hand.distanceTo(from_), folds = r.arms.triangles / 4, depth = clamp(0.5 * Math.sqrt(Math.max(0, 0.3 - (d / folds) ** 2)), 0.02, 0.17), slack = clamp(1.6 - d * 0.35, 0, 0.8); r.arms.put(0, from_.x, from_.y, from_.z, 0.34 * size); r.arms.put(1, f.hand.x, f.hand.y, f.hand.z, depth); r.arms.put(2, side.x * s * slack * 0.4, -slack * 0.35, side.z * s * slack * 0.4, d / folds); r.arms.put(3, 0.25 * side.x * s, 1, 0.25 * side.z * s, 0); r.arms.n++;
      if (f.tip.y < 3) shadeUnder([f.tip.x, Math.max(0, f.tip.y), f.tip.z], 0.35, 0.7);
    }
    r.arms.done(); r.flags.done();
    const big = parts?.[4]; if (big && big.act !== "none") {
      const [x, y, z] = big.pos, grow = big.act === "wait" ? soft(big.t / 0.3) : 1, moving = big.act === "fly" || big.act === "back"; if (moving) ballTurn += dt * 13; const R = 1.2 * Math.max(0.05, grow), h = big.heading, c = Math.cos(ballTurn), t = Math.sin(ballTurn), fx = Math.sin(h), fz = -Math.cos(h), land = big.act === "wait" ? 1 - 0.18 * Math.exp(-big.t * 7) * Math.cos(big.t * 26) : 1;
      r.balls.put(0, x, Math.max(y, R * land), z, R); r.balls.put(1, -fz, 0, fx, land); r.balls.put(2, fx * t, c, fz * t, 0); r.balls.n++;
    }
    r.balls.done();
  }

  return {
    root,
    async prepare(_setup, spec, tier) {
      jail = spec.jail; hang = 0;
      const low = tier === "low", { models, color, relief } = await load(low), pick = (n: string) => { const x = models.get(n)!; return low ? x.far : x.near; }, flat = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); flat.needsUpdate = true;
      const bone = new Float32Array(BONES * 12), uniforms = { uBone: { value: bone }, uRoot: { value: world }, uFold: { value: uFold }, uBend: { value: uBend }, uEar: { value: uEar }, uLump: { value: uLump }, uTongue: { value: uTongue }, uLook: { value: uLook }, uMood: { value: uMood }, uLid: { value: uLid }, uParts: { value: 1 } };
      const materials = (["card", "arm", "flag", "ball"] as const).map((k) => paper(k, color, relief, flat, uniforms)), body = new Mesh(pick("body"), materials[0]); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "pitch"; body.visible = false;
      rig = { card: body, arms: new Copies(pick("arm"), materials[1], FLAGS), flags: new Copies(pick("flag"), materials[2], FLAGS), balls: new Copies(pick("ball"), materials[3], 1), bits: new Bits(low ? 26 : 64, ["#4aa257", "#f7edd3", "#ef5b3a", "#b98a5c"], true, 0.15), materials, flat, bone, uniforms, clips: Object.fromEntries(Object.entries(PITCH).map(([k, c]) => [k, ready(c)])) };
      root.add(body, rig.arms.mesh, rig.flags.mesh, rig.balls.mesh, rig.bits.mesh); for (const c of [rig.arms, rig.flags, rig.balls]) { for (let i = 0; i < 4; i++) c.put(i, 0, i === 1 ? -8 : -9, 0, i ? 0.1 : 0.001); c.n = 1; c.done(); } act = ""; for (const f of flags) f.fresh = true;
    },
    frame(dt, state, events, alpha, time) {
      if (!rig) return; const b = state.boss, r = rig; if (!b) { r.card.visible = false; r.arms.done(); r.flags.done(); r.balls.done(); r.bits.frame(dt); act = ""; last = state.time; return; }
      const steps = Math.round((state.time - last) / STEP), back = 1 - alpha; last = state.time; clock += dt; late += dt; blink -= dt; if (blink < -0.13) blink = 2 + ((time * 7.3) % 1) * 3.4; look.uTime.value = look.uTime.value;
      if (!act) { px = b.pos[0]; py = b.pos[1]; pz = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; puff = 9; for (let i = 0; i < N; i++) from[i] = cur[i] = REST[FIELDS[i]]; }
      if (steps > 0) { dx = (b.pos[0] - px) / steps; dy = (b.pos[1] - py) / steps; dz = (b.pos[2] - pz) / steps; if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 1.4) dx = dy = dz = 0; px = b.pos[0]; py = b.pos[1]; pz = b.pos[2]; walked += Math.hypot(dx, dz) * steps; }
      const x = px - dx * back, y = py - dy * back, z = pz - dz * back; if (b.act === "flying") spun += 12 * dt; else { spun = 0; yaw += turn(Math.PI - (b.act === "jailed" ? jail!.turn : b.heading) - yaw) * (1 - Math.exp(-14 * dt)); }
      const next = nameOf(b); if (next !== name || b.act !== act) { if (b.act === "carried" && act !== "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } if (next !== name) { clock = 0; tick = -1; from.set(cur); } act = b.act; name = next; }
      for (const e of events) if (e.type === "boss") {
        const n = r.bits; if (e.what === "gulp") { puff = 0; n.burst(1, x, 0.8, z, 8, 3, 4, 0.13, 1, 2); } else if (e.what === "fall") late = 0; else if (e.what === "clang") n.burst(1, e.pos[0], 1.2, e.pos[2], 6, 3, 3, 0.11, 0.9, 2); else if (e.what === "burp") { ahead.set(Math.sin(yaw), 0, Math.cos(yaw)); for (let i = 0; i < 12; i++) n.throw(1, x + ahead.x, 1.1, z + ahead.z, ahead.x * (4 + i % 5) + (i % 3 - 1) * 1.6, 1.5 + (i % 4), ahead.z * (4 + i % 5) + (i % 2) * 1.4, 0.13, 1.3, i); } else if (e.what === "full" || e.what === "slip" || e.what === "rise") n.burst(1, x, 0.5, z, 12, 3.6, 5, 0.15, 1.4, 4);
      }
      const beat = Math.floor(clock / HELD + 1e-4); if (beat !== tick) { tick = beat; draw(b, time, state); }
      // He meets the ground with a clap: scraps fly from all of his edges.
      if (name === "fall" && late < 5 && b.t > b.dur * 0.8) { late = 9; for (let i = -4; i <= 4; i++) r.bits.throw(1, x + Math.cos(yaw) * i - Math.sin(yaw) * 3, 0.2, z - Math.sin(yaw) * i - Math.cos(yaw) * 3, Math.cos(yaw) * i * 0.9, 3.4 + (i & 1), -Math.sin(yaw) * i * 0.9, 0.15, 1.3, i + 8); }

      const p = cur, folded = clamp((p[at.low] - 20) / 150, 0, 1), rules = clamp((b.size - 0.3) / 0.7, 0, 1), holder = b.act === "carried" ? holderOf(-1) : null; size = b.act === "rise" ? 1 : b.act === "jailed" ? SMALL * (1 + 0.1 * hang) : name === "fold" ? 1 - (1 - SMALL) * soft((clock - 0.2) / 1.0) : SMALL + (1 - SMALL) * rules;
      const drop = -FOLD_LOW * folded, tilt = p[at.tilt] * RAD;
      if (holder) { held(m, holder, state, lifted, liftedYaw, LETTER * SMALL, 0.42 * SMALL, SMALL, time); centre(m, FOLD_LOW); }
      else if (b.act === "flying") { place(m, x, y, z, yaw + spun, Math.PI / 2 - 0.3, 0, size, size, size); centre(m, FOLD_LOW + LETTER / 2); }
      else {
        // In jail he stands on the bench beside the lock. He leans on the bars, so his eyes come through and his lower half stays behind.
        hang += ((b.act === "jailed" ? 1 : 0) - hang) * (1 - Math.exp(-7 * dt)); const j = jail!, in_ = j.d / 2 - 0.8, aside = 1.12, hx = x + (j.pos[0] + Math.sin(j.turn) * in_ - Math.cos(j.turn) * aside - x) * hang, hz = z + (j.pos[2] - Math.cos(j.turn) * in_ - Math.sin(j.turn) * aside - z) * hang, hy = y + (1.3 - y) * hang;
        const sin = Math.sin(yaw), cos = Math.cos(yaw), step = p[at.ahead]; place(m, hx + sin * step, hy + p[at.up] * size + (tilt < -1 ? GROUND : 0), hz + cos * step, yaw + p[at.turn] * RAD, tilt, 0, size * p[at.wide], size * p[at.tall], size);
        // He rolls over the lower corner that stays on the ground.
        const a = p[at.roll] * RAD, wideHalf = folded > 0.5 ? 1.8 : 4.4, pivot = a > 0 ? -wideHalf : wideHalf, ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i < 12; i += 4) { const X = m[i], Y = m[i + 1]; m[i + 3] += X * (pivot - pivot * ca) + Y * (-pivot * sa); m[i] = X * ca + Y * sa; m[i + 1] = -X * sa + Y * ca; m[i + 3] += m[i + 1] * drop; }
      }
      world.set(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[11], 0, 0, 0, 1); r.card.visible = true; if (blink < 0 !== uLook[2] > 1) tick = -1;
      // The cloth of a stuck flag blows away from the hero, so that it does not cover the picture.
      for (const u of state.units) if (u.id === state.active) { heroX = u.pos[0]; heroZ = u.pos[2]; }
      wave(b, dt, time); r.bits.frame(dt);
      if (!folded && b.act !== "jailed") { const lying = tilt < -1, sin = Math.sin(yaw), cos = Math.cos(yaw); for (let i = -1; i <= 1; i += 2) for (let j = 0; j < (lying ? 3 : 1); j++) shadeUnder([x + cos * i * 2.7 - sin * j * 2.2, 0, z - sin * i * 2.7 - cos * j * 2.2], 1.5, 0.8); }
      pitchStats.calls = 1; pitchStats.triangles = r.card.geometry.index!.count / 3; for (const c of [r.arms, r.flags, r.balls]) if (c.mesh.visible) { pitchStats.calls++; pitchStats.triangles += c.triangles * (c.mesh.geometry as InstancedBufferGeometry).instanceCount; } pitchStats.calls++; pitchStats.triangles += r.bits.triangles;
    },
    clear() { if (rig) { for (const c of [rig.arms, rig.flags, rig.balls]) c.dispose(); rig.bits.dispose(); rig.flat.dispose(); for (const x of rig.materials) x.dispose(); rig = undefined; } root.clear(); act = name = ""; },
  };
}
