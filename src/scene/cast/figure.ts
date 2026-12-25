/**
 * One clay figure of the game. Its place moves smoothly in every frame. Its body holds each pose for a twelfth of a second,
 * like an animated film, and the count starts anew with every act, so the first picture of a kick is never late.
 */
import { STEP, type Act, type GameState, type Unit } from "../../contract.ts";
import type { HeroLook, Moment } from "../heroes/types.ts";
import { held, turn, type Holder } from "./hold.ts";
import { BODY, clayOf, faceOf, isCrookBody, SMILE, mouthBit, partsOf, CLAY, type BodyInfo, type BodyName, type Side } from "./looks.ts";
import { photo } from "./photo.ts";
import type { PosePicture } from "./rig.ts";
import { centre, mix, place, sample, type Clip, type ReadyClip, type Skeleton } from "./skeleton.ts";

export const HELD = 1 / 12;
/** Hangs loose: slot of its first turn, how far it swings forward and sideways, and how late it comes (1 or 2). */
type Loose = { slot: number; lean: number; tip: number; late: number };
/** Bones and ready clips of one body. Shared by all figures that have it. */
export type Kit = { name: BodyName; skeleton: Skeleton; moves: Record<string, ReadyClip>; crookMoves: Record<string, ReadyClip>; loose: Loose[]; at: Record<string, number>; /** Only a boss hero has one. */ look?: HeroLook };
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const soft = (k: number) => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };
/** These begin on their first pose at once. */
const SNAP = new Set<Act>(["kick", "throwBomb", "squashed", "toss", "lunge", "plop", "grab", "swapIn", "flying"]);

export function makeKit(name: BodyName, skeleton: Skeleton, look?: HeroLook): Kit {
  const ready = (m?: Record<string, Clip>) => Object.fromEntries(Object.entries(m ?? {}).map(([k, c]) => [k, skeleton.clip(c)]));
  const loose: Loose[] = [], hang = (bone: string, lean: number, tip: number, late: number) => { const slot = skeleton.slot(bone); if (slot >= 0) loose.push({ slot, lean, tip, late }); };
  hang("tuft", 26, 18, 1); hang("bunchL", 30, 30, 1); hang("bunchR", 30, 30, 1); hang("skirt", 9, 8, 1);
  if (name === "sprinkle") { hang("cape1", -14, 8, 1); hang("cape2", -20, 12, 1); hang("cape3", -24, 16, 2); hang("cape4", -26, 18, 2); }
  else { hang("cape1", -30, 14, 1); hang("cape2", -36, 20, 2); }
  // The lower part of a hood sits close to the skull, so only the tip swings far.
  hang("hood1", 14, 11, 1); hang("hood2", 50, 42, 2); hang("sack", -16, 14, 1);
  const names = ["head", "chest", "body", "hips", "browL", "browR", "legL", "legR", "footL", "footR", "shinL", "shinR", "hood1", "hood2", "cape1", "cape2", "cape3", "cape4", "handL"];
  return { name, skeleton, moves: ready(BODY[name].moves), crookMoves: ready(BODY[name].crookMoves), loose, look, at: Object.fromEntries(names.map((n) => [n, skeleton.slot(n)])) };
}

/** Where somebody looks. The cast fills it in for each figure. */
export type Gaze = { x: number; y: number; z: number; far: number };

export class Figure {
  id = -1; kit!: Kit; info!: BodyInfo; row = 0; unit!: Unit; seen = 0;
  /** Its place in the world, for the draw call. */
  readonly root = new Float32Array(12);
  x = 0; y = 0; z = 0; yaw = 0; near = false; /** His height as a part of the picture. */ size = 0;
  /** Middle between his palms, seen from himself. */
  readonly hand: [number, number, number] = [0, 0, 0];
  /** Set by the cast: the one who holds him spins. */
  swinging = false;
  /** A boss hero tells it to his own files. The cast fills in `shot`. */
  moment: Moment | null = null;
  private side: Side = "hero"; private act: Act = "idle"; private before: Act = "idle"; private lastT = 0; private wound = false; private swung = false;
  private px = 0; private py = 0; private pz = 0; private dx = 0; private dy = 0; private dz = 0; private yawRate = 0;
  private cur!: Float32Array; private from!: Float32Array; private goal!: Float32Array; private full!: Float32Array; private clip!: ReadyClip;
  private clock = 0; private tick = -1; private blend = 0.13; private phase = 0; private gone = 0;
  private s1x = 0; private s1z = 0; private v1x = 0; private v1z = 0; private s2x = 0; private s2z = 0; private v2x = 0; private v2z = 0;
  private blink = 2; private shut = 0; private look = 0; private nod = 0; private flash = 0; private freeze = 0; private shake = 0; private random = 1;
  private clay!: Float32Array; private wipe = 0; private wipeFor = 0; private painted: Act | "" = "";
  private readonly lifted: [number, number, number] = [0, 0, 0]; private liftedYaw = 0;

  begin(u: Unit, kit: Kit, row: number, picture: PosePicture): void {
    this.moment = kit.look ? { unit: u, act: u.act, t: 0, k: 0, tick: 0, fresh: true, place: this.root, bone: (name) => { const at = picture.bones(this.row) + (kit.skeleton.slot(name) / kit.skeleton.per) * 12; return picture.data.subarray(at, at + 12); }, carries: false, masked: false, cracked: false, carried: false, speed: 0, ahead: 0, aside: 0, shot: null, time: 0, hand: this.hand, grip: null } : null;
    this.id = u.id; this.kit = kit; this.info = BODY[kit.name]; this.row = row; this.unit = u; const n = kit.skeleton.size;
    if (!this.cur || this.cur.length !== n) { this.cur = new Float32Array(n); this.from = new Float32Array(n); this.goal = new Float32Array(n); this.full = new Float32Array(n); }
    this.side = sideOf(u); this.act = this.before = u.act; this.lastT = u.t; this.wound = u.act === "turned" && u.t < u.dur; this.swung = false; this.clock = 0; this.tick = -1; this.blend = 0; this.random = ((u.id * 7919) % 97) / 97; this.phase = this.random; this.blink = 1 + this.random * 3;
    this.px = this.x = u.pos[0]; this.py = this.y = u.pos[1]; this.pz = this.z = u.pos[2]; this.dx = this.dy = this.dz = this.yawRate = 0; this.yaw = Math.PI - u.heading; this.look = this.nod = this.shut = 0; this.wipe = this.wipeFor = this.flash = this.freeze = this.shake = 0; this.painted = "";
    this.s1x = this.s1z = this.v1x = this.v1z = this.s2x = this.s2z = this.v2x = this.v2z = 0; this.lifted[0] = this.x; this.lifted[1] = 0; this.lifted[2] = this.z; this.liftedYaw = this.yaw;
    this.clay = clayOf(kit.name, this.side, u.look); picture.colors(row, this.clay); picture.colors(row, this.clay, true); picture.extra(row, 0, 0, 0); this.choose(u); sample(this.clip, this.clipT(u), this.cur); this.from.set(this.cur); this.full.set(this.cur);
  }
  /** A pause of the picture for the weight of a hit. The rules go on, and the figure catches up. */
  hit(seconds: number, shake: number): void { this.freeze = Math.max(this.freeze, seconds); this.shake = shake; this.flash = 0.45; }

  /** steps: steps of the rules since the last frame. Returns true when it wrote a new pose. */
  update(dt: number, state: GameState, u: Unit, alpha: number, steps: number, time: number, holder: Holder | null, gaze: Gaze, picture: PosePicture): boolean {
    this.unit = u;
    if (steps > 0) {
      this.dx = (u.pos[0] - this.px) / steps; this.dy = (u.pos[1] - this.py) / steps; this.dz = (u.pos[2] - this.pz) / steps;
      if (Math.abs(this.dx) + Math.abs(this.dy) + Math.abs(this.dz) > 1.4) { this.dx = this.dy = this.dz = 0; this.yaw = Math.PI - u.heading; } // set down somewhere else, as for the last picture
      this.px = u.pos[0]; this.py = u.pos[1]; this.pz = u.pos[2]; this.gone += Math.hypot(this.dx, this.dz) * steps;
    }
    const back = 1 - alpha; this.x = u.pos[0] - this.dx * back; this.y = u.pos[1] - this.dy * back; this.z = u.pos[2] - this.dz * back;
    // A spin and a flight turn at a known, steady pace, so they are drawn exactly between two steps.
    const wanted = Math.PI - u.heading;
    if (u.act === "spin") this.yaw = wanted + ((Math.PI * 2) / 1.7) * (state.aim?.lock ? 0.4 : 1) * STEP * back;
    else if (u.act === "flying") this.yaw = wanted + 12 * STEP * back;
    else { const k = turn(wanted - this.yaw) * ease(u.side === "hero" ? 26 : 13, dt); this.yaw += k; this.yawRate += ((dt > 0 ? k / dt : 0) - this.yawRate) * ease(20, dt); }

    // A new act, or the same one from its start.
    const wind = u.act === "turned" && u.dur > 0 && u.t < u.dur, again = u.dur > 0 && u.t < this.lastT - 0.001, changed = u.act !== this.act || again || wind !== this.wound || this.swinging !== this.swung;
    if (changed) {
      if (u.act === "carried" && this.act !== "carried") { this.lifted[0] = this.x; this.lifted[1] = Math.min(this.y, 0.3); this.lifted[2] = this.z; this.liftedYaw = this.yaw; }
      if (u.act !== this.act) this.before = this.act; this.act = u.act; this.wound = wind; this.swung = this.swinging; this.clock = 0; this.tick = -1; this.from.set(this.cur); this.blend = SNAP.has(u.act) ? 0 : 0.13; this.choose(u);
    }
    this.lastT = u.t; this.recolor(u, picture);
    this.wipe += dt; this.blink -= dt; if (this.shut > 0) this.shut -= dt; if (this.blink < 0) { this.blink = 1.6 + ((this.random * 997 + time) % 1) * 3.4; this.shut = 0.14; }
    this.shake *= Math.exp(-12 * dt); if (this.freeze > 0) { this.freeze -= dt; if (this.tick >= 0) { this.stand(state, holder, time); return false; } }

    const tick = Math.floor(this.clock / HELD + 1e-4), drawn = tick !== this.tick; this.clock += dt;
    if (drawn) { this.tick = tick; this.draw(u, gaze, time, picture, u.cracked === true && state.phase !== "won"); }
    this.stand(state, holder, time); if (this.moment) this.moment.fresh = drawn; return drawn;
  }

  private choose(u: Unit): void {
    const crook = this.side === "crook", set = crook ? this.kit.crookMoves : this.kit.moves; let name: string = u.act;
    if (u.act === "turned") name = u.dur > 0 ? (u.t < u.dur && this.wound ? "turnedWindup" : "turnedLunge") : "turned";
    else if (u.act === "carried") name = this.swinging ? "swung" : "carried";
    else if (crook && u.act === "idle" && this.kit.name === "sneak" && this.before !== "flee") name = "taunt";
    else if (!crook && u.act === "idle" && u.pos[1] < 0.35) name = "stand";
    else if (u.act === "jailed") name = `jailed${u.id % 3}`;
    this.clip = set[name] ?? this.kit.crookMoves[name] ?? set.idle;
  }
  private clipT(u: Unit): number {
    const c = this.clip, whole = u.t / Math.max(0.01, u.dur); if (u.act === "catchAndSlam") return whole;
    if (u.act === "windup" || u.act === "sorry" || u.act === "flat" || u.act === "rest") return whole * c.times[c.times.length - 1];
    return c.loop ? u.t + this.random * c.loop : u.t;
  }

  private draw(u: Unit, gaze: Gaze, time: number, picture: PosePicture, cracked: boolean): void {
    const { kit, info } = this, { at, skeleton } = kit, p = this.full, w = skeleton.whole, root = isCrookBody(kit.name) ? at.body : at.hips;
    sample(this.clip, this.clipT(u), this.goal); mix(this.from, this.goal, this.blend > 0 ? soft((this.clock + 0.02) / this.blend) : 1, this.cur); p.set(this.cur);

    // How he moves, seen from himself.
    const vx = this.dx / STEP, vz = this.dz / STEP, vy = this.dy / STEP, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), ahead = vx * sy + vz * cy, aside = vx * cy - vz * sy, speed = Math.hypot(vx, vz);
    const walks = this.side !== "hero" && !this.wound && speed > 0.3 && (u.act === "move" || u.act === "flee" || u.act === "hunt" || (u.act === "turned" && u.dur === 0));
    /** 1 while the slow rise is fastest, -1 while he sinks. Hair and cape follow it. */
    let float = 0;
    if (walks) this.gait(p, speed, root);
    else if (this.side === "hero" && (u.act === "idle" || u.act === "move" || u.act === "carry")) {
      if (this.clip !== kit.moves.stand) { const beat = time * 2 + this.random * 6.3; p[w + 4] += Math.sin(beat) * 0.042; float = Math.cos(beat); } p[root + 2] -= clamp(aside * 2.6 + this.yawRate * 3.2, -26, 26); if (u.act === "carry") p[root] += clamp(ahead * 4, -12, 20);
    }
    this.gone = 0; this.swing(p, ahead, aside, vy + float * 3.2, u, time); this.gazeAt(p, u, gaze);
    if (u.act === "dizzy") {
      // The tip of his hood runs in circles.
      if (at.hood1 >= 0) { p[at.hood1] += 7 * Math.cos(u.t * 9); p[at.hood1 + 2] += 7 * Math.sin(u.t * 9); p[at.hood2] += 62 * Math.cos(u.t * 9); p[at.hood2 + 2] += 62 * Math.sin(u.t * 9); }
      if (u.t < 0.17) { const tall = u.t < 0.08; p[w] *= tall ? 0.76 : 1.26; p[w + 1] *= tall ? 1.36 : 0.76; p[w + 2] *= tall ? 0.76 : 1.26; }
    }
    const f = photo.on && SMILE[kit.name] || faceOf(kit.name, this.side, u.act, u.t, u.dur), second = f.mouth2 && Math.floor(time * 3 + this.random * 5) % 3 === 0, lid = u.act === "dizzy" ? 0 : photo.on ? Math.min(0.1, f.lid) : this.shut > 0 ? 1 : f.lid;
    if (at.browL >= 0) { const lift = f.brow - (this.shut > 0 ? 0.5 : 0); p[at.browL] += lift; p[at.browR] += lift; p[at.browL + 1] += f.worry; p[at.browR + 1] += f.worry; }
    const m = this.moment; if (m) { m.unit = u; m.act = u.act; m.t = u.t; m.k = u.dur ? Math.min(1, u.t / u.dur) : 0; m.tick = this.tick; m.carries = u.carries !== undefined; m.carried = u.carriedBy !== undefined; m.masked = this.side === "turned"; m.cracked = cracked; m.speed = speed; m.ahead = ahead; m.aside = aside; m.time = time; kit.look!.pose?.(p, skeleton, m); }
    skeleton.solve(p, picture.data, picture.bones(this.row));
    if (u.carries !== undefined && at.handL >= 0) { skeleton.palms(this.hand); this.hand[0] *= p[w]; this.hand[1] *= p[w + 1]; this.hand[2] *= p[w + 2]; }
    picture.face(this.row, clamp(this.look / 60, -1, 1) * 0.32, clamp(this.nod / 50, -1, 1) * 0.26, lid, f.slant, f.pupil, u.act === "dizzy" ? 1 : 0, partsOf(kit.name, this.side, u.look, cracked) | mouthBit(second ? f.mouth2! : f.mouth));
    picture.extra(this.row, this.wipeAt(u), 0, this.flash); this.flash = 0;
  }

  /** Legs that follow the ground covered, so feet do not slide. */
  private gait(p: Float32Array, speed: number, root: number): void {
    const { at, skeleton } = this.kit, i = this.info; this.phase += Math.min(0.29, this.gone / (i.stride * 2)); const a = this.phase * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), big = i.swing * clamp(speed / 4, 0.45, 1.15);
    if (at.shinL >= 0) { p[at.legL] = 22 + s * big; p[at.legR] = 22 - s * big; p[at.shinL] = 26 + Math.max(0, c) * 50; p[at.shinR] = 26 + Math.max(0, -c) * 50; } else { p[at.legL] = s * big; p[at.legR] = -s * big; }
    p[at.footL] = -s * big * 0.5 + Math.max(0, c) * 34; p[at.footR] = s * big * 0.5 + Math.max(0, -c) * 34;
    p[skeleton.whole + 4] += Math.abs(c) * i.bob * 1.6; p[root + 1] += s * 8; p[root + 2] += s * 5;
  }
  /** Hair, hoods and capes: two springs, the second pulled by the first. */
  private swing(p: Float32Array, ahead: number, aside: number, vy: number, u: Unit, time: number): void {
    const spin = u.act === "spin" ? 1 : 0, wild = u.act === "flying" || u.act === "carried" ? 0.7 : 0, gx = clamp(-ahead * 0.16 - spin - vy * 0.08, -1.5, 1.5), gz = clamp(aside * 0.16 + this.yawRate * 0.07 + spin * 0.6, -1.3, 1.3);
    this.v1x = this.v1x * 0.6 + (gx + Math.sin(time * 31) * wild - this.s1x) * 0.42; this.s1x += this.v1x; this.v1z = this.v1z * 0.6 + (gz + Math.cos(time * 27) * wild - this.s1z) * 0.42; this.s1z += this.v1z;
    this.v2x = this.v2x * 0.66 + (this.s1x - this.s2x) * 0.36; this.s2x += this.v2x; this.v2z = this.v2z * 0.66 + (this.s1z - this.s2z) * 0.36; this.s2z += this.v2z;
    for (const l of this.kit.loose) { p[l.slot] += l.lean * (l.late > 1 ? this.s2x : this.s1x); p[l.slot + 2] += l.tip * (l.late > 1 ? this.s2z : this.s1z); }
    // A cape never goes into the back.
    const { at } = this.kit, big = 3 + Math.min(9, Math.abs(ahead) * 1.6), beat = time * (Math.abs(ahead) > 1 ? 12 : 3.1) + this.random * 6;
    if (at.cape3 >= 0) { p[at.cape1] = Math.max(-3, p[at.cape1] + 5); p[at.cape2] = Math.max(-6, p[at.cape2] + Math.sin(beat) * big * 0.5); p[at.cape3] = Math.max(-10, p[at.cape3] + Math.sin(beat - 1.4) * big * 0.7); p[at.cape4] = Math.max(-14, p[at.cape4] + Math.sin(beat - 2.8) * big); }
    else if (at.cape2 >= 0) { p[at.cape1] = Math.max(0, p[at.cape1] + 5); p[at.cape2] = Math.max(-6, p[at.cape2] + Math.sin(beat) * big); }
  }
  /** Head and eyes turn to what matters. The eyes go further than the head. */
  private gazeAt(p: Float32Array, u: Unit, g: Gaze): void {
    const lost = u.act === "carried" || u.act === "flying" || u.act === "squashed" || u.act === "flat" || u.act === "plop" || u.act === "dizzy"; let look = 0, nod = 0;
    if (!lost && g.far < 18) { look = turn(Math.atan2(g.x - this.x, g.z - this.z) - this.yaw) * 57.3; nod = Math.atan2(g.y - (this.y + this.info.tall * 0.85), Math.max(0.6, g.far)) * 57.3; if (Math.abs(look) > 115) look = nod = 0; }
    this.look += (look - this.look) * 0.7; this.nod += (nod - this.nod) * 0.7; const head = this.kit.at.head;
    p[head + 1] += clamp(this.look * 0.5, -42, 42); p[head] += clamp(-this.nod * 0.3, -14, 14);
  }

  /** Changes of the clay itself. The new color runs over the body, so everybody sees that he changes sides. */
  private recolor(u: Unit, picture: PosePicture): void {
    const side = sideOf(u);
    if (side !== this.side) {
      const sorry = this.before === "sorry", next = clayOf(this.kit.name, side, u.look); this.side = side; this.choose(u); this.tick = -1;
      picture.colors(this.row, sorry ? next : this.clay); picture.colors(this.row, next, true); this.clay = next; this.wipe = 0; this.wipeFor = sorry ? 0 : 0.42;
    } else if (this.wipeFor > 0 && this.wipe > this.wipeFor) { this.wipeFor = 0; picture.colors(this.row, this.clay); this.tick = -1; }
    if (this.wipeFor === 0 && this.painted !== u.act) {
      if (u.act === "stuck") picture.colors(this.row, CLAY.sticky, true); else if (u.act === "sorry") picture.colors(this.row, clayOf(this.kit.name, "hero", u.look), true);
      this.painted = u.act;
    }
  }
  private wipeAt(u: Unit): number {
    const tall = this.info.tall + 0.1, down = (k: number) => -Math.max(0.0001, tall * (1 - soft(k)));
    if (this.wipeFor > 0) return down(this.wipe / this.wipeFor);
    if (u.act === "stuck") return tall * 0.3 * Math.min(1, 0.3 + u.t * 6);
    if (u.act === "sorry") { const k = (u.t / Math.max(0.01, u.dur) - 0.22) / 0.5; return k <= 0 ? 0 : down(k); }
    return 0;
  }

  /** The whole figure in the world. */
  private stand(state: GameState, holder: Holder | null, time: number): void {
    const p = this.full, w = this.kit.skeleton.whole, r = this.root, i = this.info, jolt = this.shake > 0.002 ? Math.sin(time * 90) * this.shake : 0, s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    if (holder) held(r, holder, state, this.lifted, this.liftedYaw, i.tall, i.thick, 1, time, holder.unit.carries === this.unit.id ? null : holder.grip);
    else if (this.unit.act === "flying") { place(r, this.x, this.y, this.z, this.yaw, Math.PI / 2 - 0.3, 0, p[w] * 1.05, p[w + 1] * 1.12, p[w + 2] * 0.92); centre(r, i.tall / 2); }
    else { place(r, this.x, this.y + p[w + 4], this.z, this.yaw, 0, 0, p[w], p[w + 1], p[w + 2]); r[3] += p[w + 3] * c + p[w + 5] * s; r[11] += p[w + 5] * c - p[w + 3] * s; }
    r[3] += jolt;
  }
}
export const sideOf = (u: Unit): Side => (u.side === "crook" ? "crook" : u.act === "turned" ? "turned" : "hero");
