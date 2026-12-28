/**
 * The Swing King. He rides his tire with his whole body: legs forward when he comes, legs back when he goes, one hand on the rope and the other one for showing off. Pushed too far he is a parcel that hangs head down.
 * Two draw calls: he, and small bits that fly. The body: swinger/body.ts, the ropes: worlds/playground/moving.ts, what the acts mean: sim/bosses/swinger.ts.
 */
import { Group, Matrix4, Mesh, Quaternion, Vector3, type ShaderMaterial } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { BAR, HOOKS } from "../../sim/bosses/swinger-swing.ts";
import { held, holderOf } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { spot } from "../worlds/racetrack/forge.ts";
import { yardStuff } from "../worlds/playground/yard.ts";
import { ARM, BODY, BOW, BROW, CROWN, EYES, FOOT, FORE, GRIN, HAND, HEAD, HIP, LEG, LID, LIPS, MOUTH, NECK, PARTS, PUPIL, REACH, RUMP, SHIN, SHOULDER, TAIL, TOP, WRAP, buildSwinger } from "./swinger/body.ts";
import { inverted, seat, yawOf } from "./swinger/seat.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.42, TALL = 2.6, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 12); };
const JAIL = { in: 1.7, side: -1.05, up: 0.5, size: 0.78 };
/** He is on the rope, so his up is along it. */
const ROPED = new Set(["enter", "hang", "swoosh", "round", "over", "look"]);
const FREE = new Set(["carried", "flying", "jailed"]);
export const view: BossView = {
  slim: { back: 4, lean: 0.45 },
  stage: { at: [1.4, 4.3, -1.5], headings: [0, 0.25, -0.25], keep: [[6, 0, -1.5], [0, 0, -1.5], [9, 0, -1]], climb: 0, fit: [15.5, 11], go: 0.9, back: 1.1, until: 5.9 },
  /** He is on one side now and on the other one a moment later. So the camera looks to the jail all the time and leans to the end that is nearer to the hero. */
  sheet(b, hero, upright) {
    if (FREE.has(b.act) || b.act === "dizzy" || (upright && b.act === "flop")) return null; const [p, q] = b.parts ?? []; if (!p || !q) return null; const d = (o: typeof p) => Math.hypot(o.pos[0] - hero.x, o.pos[2] - hero.z), near = d(p) < d(q) ? p : q, on = near.act !== "off", hx = HOOKS[b.x.hook], end: [number, number] = on ? [mix(near.pos[0], hx, 0.4), mix(near.pos[2], BAR.z, 0.4)] : [b.pos[0], b.pos[2]];
    const flies = b.act === "over"; if (flies) return { turn: 0, back: upright ? 12 : 7, climb: 0, at: [hx, BAR.z], lean: 0.7, most: 7 };
    // Upright the picture is narrow: whoever hangs there tied up comes into its middle.
    if (upright && b.act === "knot") return { turn: 0, back: 11, climb: 0.1, at: [b.pos[0], b.pos[2]], lean: 0.6, most: 9 };
    if (b.stage === 3) {
      // When the rider changes ropes, the far end can lie beyond the hand button.
      // Frame the span between him and the child before the next push.
      const span = soft((Math.abs(hero.x-b.pos[0]) - 5) / 14);
      const x = mix(b.pos[0] * (upright ? .75 : .35), b.pos[0], span);
      return { turn: 0, back: upright ? 13 + 43*span : 10.6 + 5*span, high: 2.6,
        climb: upright ? .1 : .05, at: [x, mix(BAR.z, hero.z, .4)],
        lean: upright ? .55 : .72 - .15*span, most: 16 };
    }
    // Swinging to the far end: ease the camera across the rail. This keeps the lesson
    // to the left of him and leaves the player's mat in view.
    const cross = !upright && on && b.stage===1 ? soft((Math.abs(near.pos[0]-b.pos[0])-5)/6) : 0;
    end[0] = mix(end[0],b.pos[0]*.47,cross);
    return { turn: 0, back: upright ? 12.8 : 8.25+cross*3.1, high: upright ? 1.96 : 2.94,
      climb: upright ? 0.12 : 0.06, at: end, lean: upright ? 0.72 : 0.69, most: upright ? 6.5 : 9.8 };
  },
};
/** gx, gy: where he looks. lid: 0 open, 1 shut. slant: brows, plus is grim. up: brows up. jaw: how far the mouth is open. pupil: size. nod, tilt: head. lean: the body, plus is back. rise: he stands up. legs: plus is forward. kick: how much they paddle. */
type Pose = { gx: number; gy: number; lid: number; slant: number; up: number; jaw: number; pupil: number; nod: number; tilt: number; lean: number; rise: number; legs: number; kick: number; swirl: number; shake: number; squash: number; /** The two hands: 1 on the rope, 0 where hx, hy, hz says. */ grip0: number; grip1: number; wave: number; spread: number; sit: number };
const CALM: Pose = { gx: 0, gy: 0, lid: 0.18, slant: 0.18, up: 0, jaw: 0.12, pupil: 1, nod: 0, tilt: 0, lean: 0, rise: 0, legs: 0.3, kick: 0.15, swirl: 0, shake: 0, squash: 0, grip0: 1, grip1: 0, wave: 0.3, spread: 0, sit: 1 };
const SNAP = new Set(["leap", "flop", "hit", "over"]), HARD = new Set<string>(["shake", "swirl", "sit"]);
bossSize.swinger = { shade: 1.5, high: 3, wide: 1 };
export const swingerStats = { calls: 0, triangles: 0 };

function want(b: Boss, time: number, beat: number): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, o: Pose = { ...CALM, tilt: 0.06 * sin(time * 2.1) }; if ((time * 0.31) % 1 > 0.96) o.lid = 0.95;
  switch (b.act) {
    // The higher the better: legs forward on the way down, back on the way up.
    case "enter": case "swoosh": { const down = k < 0.5, glad = b.x.pushed || b.act === "enter"; Object.assign(o, { legs: down ? 1 : -0.5 + k * 0.4, lean: down ? 0.3 : -0.2, jaw: glad ? 0.75 + 0.1 * odd : 0.4, slant: glad ? -0.2 : 0.3, up: glad ? 0.35 : 0, lid: glad ? 0 : 0.15, pupil: glad ? 0.8 : 1, kick: 0.05, wave: 1, nod: -0.1 }); break; }
    // He hangs there, wobbles and shows off. This is the moment.
    case "hang":
      if (b.x.pushed) Object.assign(o, { up: 0.6, slant: -0.4, lid: 0, pupil: 0.55, jaw: 0.95, legs: 1, grip1: 1, shake: 0.5, squash: 0.18 * (1 - spring(clamp(t * 0.8))) });
      else Object.assign(o, { gx: 0.6 * sin(time * 2.6), gy: -0.5, jaw: 0.22 + 0.12 * odd, legs: 0.2, kick: 1, wave: 0.6 + 0.4 * sin(time * 8), slant: 0.25, tilt: 0.16 * sin(time * 4), nod: 0.12 }); break;
    case "round": Object.assign(o, { legs: 0.7, lean: 0.25, jaw: 0.6, up: 0.25, wave: 1, tilt: 0.25 * Math.sign(b.x.turn ?? 1), gx: 0.8 * Math.sign(b.x.turn ?? 1), kick: 0.7 }); break;
    case "hop": Object.assign(o, { sit: 0, legs: -0.4, lean: -0.3, grip0: 0, wave: 1, spread: 0.6, jaw: 0.7, up: 0.3, slant: -0.1, kick: 0.6 }); break;
    // The warning: he stands up in the tire, spreads his arms and looks at somebody.
    case "look": { const g = soft(t / 0.35); Object.assign(o, { rise: g, slant: 0.7, lid: 0.32, pupil: 0.75, gy: -0.6, nod: 0.32, jaw: 0.30 + 0.12 * odd * k, wave: 0.2 + 0.8 * Math.abs(sin(time * 6)), spread: 0.5, legs: 0, kick: 0, shake: k * 0.8, lean: -0.15 * g - 0.12 * soft((k - 0.75) / 0.25) }); break; }
    case "leap": Object.assign(o, { sit: 0, grip0: 0, wave: 0.55, spread: 1, legs: -0.9, jaw: 1, up: 0.4, slant: 0.1, lid: 0, pupil: 0.7, nod: -0.5, kick: 0.2 }); break;
    case "flop": Object.assign(o, { sit: 0, grip0: 0, wave: 0.42, spread: 1, legs: -0.9, jaw: k < 0.4 ? 0.5 : 0.15, lid: k < 0.35 ? 0.97 : 0.5, slant: -0.4, up: 0.1, nod: k < 0.35 ? 0.1 : -0.45, tilt: 0.14 * sin(time * 5), pupil: 0.7, squash: 0.3 * (1 - spring(k * 1.4)) }); break;
    case "climb": Object.assign(o, { sit: 0, wave: 0.1, grip0: 1, grip1: 0, legs: -0.3 + 0.5 * odd * 0.4, kick: 0.9, jaw: 0.1, slant: 0.4, lid: 0.3, gy: 0.6, nod: -0.3 }); break;
    case "over": Object.assign(o, { up: 0.7, slant: -0.6, lid: 0, pupil: 0.45, jaw: 1, grip1: 1, legs: 0.9, shake: 0.6 }); break;
    // Tied up, head down. He cannot believe it.
    case "knot": Object.assign(o, { grip0: 0, legs: 0, kick: 0, wave: 0, up: 0.45, slant: -0.6, lid: 0.05, pupil: 0.7, jaw: 0.45 + 0.15 * sin(time * 7), gx: 0.7 * sin(time * 2.6), tilt: 0.16 * sin(time * 3.4), nod: 0.1 * sin(time * 2.2) }); break;
    case "hit": Object.assign(o, { grip0: 0, wave: 0.6, spread: 1, legs: 0.2, up: 0.6, slant: -0.6, lid: k < 0.25 ? 0.95 : 0, pupil: 0.4, jaw: 0.95 * (1 - k * 0.4), squash: 0.3 * (1 - spring(k * 1.4)) }); break;
    case "free": Object.assign(o, { shake: 1, slant: 0.3, lid: 0.5, jaw: 0.2, tilt: 0.3 * odd * (1 - k), legs: 0.1 }); break;
    case "dizzy": Object.assign(o, { sit: 0, grip0: 0, wave: 0.02, spread: 0.3, legs: 1, kick: 0.05, swirl: 1, slant: -0.4, lid: 0, jaw: 0.35 + 0.1 * sin(time * 3), tilt: 0.28 * sin(time * 2.4), nod: 0.14 * sin(time * 1.9), lean: 0.08 * sin(time * 1.7) }); break;
    case "carried": case "flying": Object.assign(o, { sit: 0, grip0: 0, swirl: 1, wave: 0.5 + 0.4 * odd, spread: 1, legs: -0.4 + 0.4 * odd, kick: 0.5, jaw: 0.7, slant: -0.5, lid: 0 }); break;
    // Sorry. Large eyes look up through the bars, and he holds on to one with each hand.
    case "jailed": Object.assign(o, { sit: 0, grip0: 0, wave: 0.12, spread: -0.2, legs: 1, kick: 0.03, slant: -0.75, up: 0.25, lid: 0.12, gy: 0.35, gx: 0.6 * sin(time * 1.1), pupil: 1.2, jaw: 0.02, nod: 0.14, tilt: 0.12 + 0.05 * sin(time * 1.3), squash: 0.03 + 0.02 * sin(time * 2) }); break;
  }
  return o;
}

export function createSwinger(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "swinger"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him); const now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], at: V3 = [0, 0, 0], whole = new Matrix4(), chest = new Matrix4(), skull = new Matrix4(), more = new Matrix4(), size3 = new Vector3();
  const a = new Vector3(), b2 = new Vector3(), mid = new Vector3(), way = new Vector3(), bend = new Vector3(), q = new Quaternion(), UP = new Vector3(0, 1, 0), ONE = new Vector3(1, 1, 1);
  let body: Mesh | null = null, part: Matrix4[] = [], bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, liftedYaw = 0, spun = 0, fired = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false;
  const once = (bit: number, when: boolean) => (when && !(fired & bit) ? ((fired |= bit), true) : false);
  function throwBits(b: Boss, t: number, k: number): void {
    if (!bits) return; const n = (v: number) => Math.round(v * (low ? 0.6 : 1));
    if (b.act === "hang" && b.x.pushed && once(1, true)) bits.burst(1, x, y + 0.8, z, n(10), 4, 3.5, 0.13, 0.9, 1); if (b.act === "flop" && once(1, true)) bits.burst(1, x, 0.3, z, n(18), 5.5, 3.2, 0.17, 1.1, 2);
    if (b.act === "over" && once(1 << Math.min(20, Math.floor(t * 9)), true)) bits.throw(1, x, y, z, sin(t * 90) * 2, 1, Math.cos(t * 70) * 2, 0.12, 0.8, Math.floor(t * 9) % 3); if (b.act === "hit" && once(1, true)) bits.burst(1, x, 1.3, z, n(16), 5, 5, 0.16, 1.2, 1); if (b.act === "hit" && once(2, b.stage === 3 && k > 0.78)) bits.burst(1, x, 0.3, z, n(12), 4.5, 3, 0.15, 1, 2);
  }
  /** A limb of rope from `a` to `to`, with an elbow that goes toward `bend`. */
  function limb(first: number, second: number, tip: number, base: Matrix4, from: V3, s: number, to: Vector3, half: number, ex: number, ey: number, ez: number, twist: number): void {
    a.set(from[0] * s, from[1], from[2]).applyMatrix4(base); way.subVectors(to, a); const d = way.length(), side = Math.sqrt(Math.max(0, half * half - (d / 2) * (d / 2))); bend.set(ex, ey, ez); bend.addScaledVector(way, -bend.dot(way) / Math.max(1e-4, d * d)); if (bend.lengthSq() < 1e-6) bend.set(0, 0, 1); bend.normalize(); mid.copy(a).addScaledVector(way, 0.5).addScaledVector(bend, side);
    b2.subVectors(mid, a); let l = b2.length(); q.setFromUnitVectors(UP, b2.divideScalar(l || 1)); part[first].compose(a, q, size3.set(1, l, 1)); b2.subVectors(to, mid); l = b2.length(); q.setFromUnitVectors(UP, b2.divideScalar(l || 1)); part[second].compose(mid, q, size3.set(1, l, 1)); if (tip < FOOT) part[tip].compose(to, q, ONE).multiply(more.makeRotationY(twist)); else part[tip].makeRotationX(twist).setPosition(to.x, to.y, to.z);
  }
  const to = new Vector3();
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; body = new Mesh(buildSwinger(low), yardStuff({ parts: PARTS, figure: true })); part = (body.material as ShaderMaterial).uniforms.uPart.value as Matrix4[]; body.frustumCulled = false; body.name = "swinger"; him.add(body); bits = new Bits(low ? 24 : 40, ["#d98a2b", "#ffd98a", "#8a5a2e", "#e3b044"], false, 0.2); root.add(bits.mesh); swingerStats.calls = 2; swingerStats.triangles = body.geometry.index!.count / 3 + bits.triangles;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); him.visible = !!b && b.id === "swinger"; if (!b || b.id !== "swinger") { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.hypot(dx, dy, dz) > 1.3) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yawOf(b); } act = b.act; }
      const caught = b.act === "jailed", size = caught ? JAIL.size : Math.max(SMALL, b.size); at[0] = x - dx * rest; at[1] = y - dy * rest; at[2] = z - dz * rest; const holder = b.act === "carried" ? holderOf(-1) : null, sq = clamp(1 - now.squash, 0.55, 1.2), fat = 1 / Math.sqrt(sq); bossSize.swinger!.shade = b.act === "over" ? 0.6 : 1.5;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.8 * size, size, time);
      else if (b.act === "flying") { spun += 11 * dt; place(rows, at[0], at[1] + 0.5 * size, at[2], spun, -0.5, 0.4, size, size, size); }
      else if (caught) { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn + 0.16, 0, 0, size, size * sq, size); }
      else if (ROPED.has(b.act)) { spun = 0; seat(whole, b.x.hook, at, yawOf(b));
        if (b.act === "over") {
          const roll = inverted(b);
          whole.multiply(more.makeTranslation(0,.57*roll,0)).multiply(more.makeRotationZ(Math.PI*roll));
        }
        whole.multiply(more.makeScale(size * fat, size * sq, size * fat)); }
      else {
        spun = 0; let yaw = yawOf(b), pitch = 0, roll = 0, up = 0; const face = 0.35 * sin(yaw);
        // Head down in his rope, and he turns slowly. A kick spins him, and at the end he is the right way up again.
        if (b.act === "knot") { roll = Math.PI + 0.10 * sin(time * 2.4); yaw = face + 0.35 * sin(time * 1.1); up = .57; }
        else if (b.act === "hit") { yaw = face + Math.PI * 8 * soft(k * 1.05); roll = Math.PI * inverted(b); up = .57 * inverted(b) + (b.stage === 3 ? .35 * soft((k - .8) / .2) : 0); }
        else if (b.act === "free") yaw = face + 0.3 * sin(time * 20) * (1 - k);
        else if (b.act === "leap") { pitch = 1.45 * soft(k * 1.5); up = 0.4 * soft(k); } else if (b.act === "flop") { const u = soft((k - 0.72) / 0.28); pitch = 1.5 * (1 - u); up = 0.42; } else if (b.act === "climb") { roll = 0.25 * sin(time * 9) * (1 - k); up = 0.35 * (1 - k); } else if (b.act === "hop") pitch = Math.PI * 2 * soft(k); else if (b.act === "dizzy") { yaw = face; up = 0.06; }
        place(rows, at[0], at[1] + up, at[2], yaw, pitch, roll, size * fat, size * sq, size * fat);
      }
      const r = rows; if (ROPED.has(b.act) && !holder) him.matrix.copy(whole); else him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; throwBits(b, b.t, k);

      if (tick === beat && !fresh) return; beat = tick; const goal = want(b, time, tick), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 0.5; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon; const p = now, jolt = p.shake * 0.035 * (tick % 2 ? 1 : -1);
      chest.copy(spot(jolt, p.rise * 0.42, 0, 0, 1, -p.lean, 0)); part[BODY].copy(chest); skull.copy(spot(NECK[0], NECK[1], NECK[2], 0, 1, p.nod, p.tilt)).premultiply(chest); part[HEAD].copy(skull); const inHead = (m: Matrix4) => m.premultiply(skull);
      inHead(part[GRIN].copy(spot(LIPS[0], LIPS[1] - 0.06, LIPS[2] - 0.03))); const open = clamp(p.jaw, 0.02, 1); inHead(part[MOUTH].copy(spot(LIPS[0], LIPS[1] - 0.01, LIPS[2] + .143 + .02 * open, 0, [0.85 + 0.2 * open, 0.11 + .48 * open, 1], -.12)));
      for (const i of [0, 1]) {
        const [ex, ey, ez] = EYES[i], s = i ? -1 : 1, c = time * 7 + i * 2, gx = p.swirl ? 0.55 * Math.cos(c) : p.gx * 0.5, gy = p.swirl ? 0.55 * sin(c) : p.gy * 0.42, w = 0.55 + 0.45 * p.pupil; inHead(part[PUPIL + i].copy(spot(ex, ey, ez - 0.06, gx - s * 0.08, 1, -gy)).multiply(more.makeScale(w, w, 1)));
        inHead(part[LID + i].copy(spot(0, 0, 0, 0, 1, -0.95 + 2.2 * p.lid)).premultiply(more.makeRotationZ(-s * p.slant * 0.6)).premultiply(more.makeTranslation(ex, ey, ez - 0.05))); inHead(part[BROW + i].copy(spot(ex, ey + 0.36 + 0.15 * p.up - 0.10 * p.lid, ez + 0.14, 0, 1, 0, s * p.slant * 0.7)));
        // One hand holds the rope above his head. The other one waves: 0 down, 1 up. `spread`: how far from the body.
        const tied = b.act === "knot", g = i ? p.grip1 : p.grip0, high = 0.35 + 2.0 * p.wave, wide = 0.95 + 0.55 * p.spread - 0.25 * Math.abs(p.wave - 0.5); to.set(s * wide, high + (i && p.wave > 0.5 ? 0.12 * sin(time * 11) : 0), 0.45 - 0.15 * p.spread); if (caught) to.set(s * 0.62, 0.95, 0.98); if (g > 0.01) { b2.set(s * 0.05, 2.95 - i * 0.35 + p.rise * 0.2, -0.02); to.lerp(b2, g); } if (tied) to.set(s * 0.42, 0.42, 0.78);
        limb(ARM + i, FORE + i, HAND + i, chest, SHOULDER, s, to, REACH.arm, s, -0.4, tied ? -0.2 : -0.5 + 0.6 * p.wave, s * 0.4);
        const swing = p.legs + p.kick * 0.55 * sin(time * 8 + i * Math.PI), f = clamp(swing, -1.2, 1.2); to.set(s * (0.52 + 0.15 * p.spread), 0.02 - 0.72 * Math.cos(f * 1.35) + p.rise * 0.0 + 0.1, 0.34 + 0.86 * sin(f * 1.35)); if (p.rise > 0.01) { b2.set(s * 0.26, 0.10, 0.12); to.lerp(b2, p.rise); } if (tied) to.set(s * 0.16, -0.42, 0.18); limb(LEG + i, SHIN + i, FOOT + i, chest, HIP, s, to, REACH.leg, s * 0.4, 0.5, 1, -0.5 * f * 1.35 + (tied ? 0.9 : 0));
      }
      part[TAIL].copy(spot(RUMP[0], RUMP[1], RUMP[2], 0.35 * sin(time * 3.1) * (1 + p.kick), 1, 0.2 * sin(time * 2.2) - 0.25 * p.legs)).premultiply(chest);
      const lost = b.x.lost ?? 0, flown = (n: number) => (lost < n ? -1 : lost === n && b.act === "hit" ? k * b.dur : 9), sky = b.act === "hit" && k < 0.6 ? -1 : 1, u1 = flown(1), u2 = flown(2);
      if (u1 > 1.1) part[CROWN].makeScale(0, 0, 0); else inHead(part[CROWN].copy(u1 < 0 ? spot(TOP[0], TOP[1] - 0.05 + 0.03 * Math.max(0, sin(time * 8)) * p.kick, TOP[2], 0, 1, -0.12, 0.10) : spot(u1 * 2.4, TOP[1] + sky * (3 * u1 - 3 * u1 * u1), u1 * 2, u1 * 8, 1, u1 * 9)));
      if (u2 > 1.1) part[BOW].makeScale(0, 0, 0); else part[BOW].copy(u2 < 0 ? spot(0, 1.12, 0.72, 0, 0.9, -0.2, 0.06 * sin(time * 3)) : spot(-u2 * 2.6, 1.12 + sky * (3 * u2 - 3 * u2 * u2), 0.7 + u2 * 2, u2 * 9, 1, u2 * 7)).premultiply(chest);
      const wound = b.act === "over" ? soft((k - 0.45) / 0.4) : b.act === "knot" ? 1 : b.act === "hit" ? 1 - soft(k / 0.35) : 0; if (wound < 0.03) part[WRAP].makeScale(0, 0, 0); else part[WRAP].makeScale(1 + 0.35 * (1 - wound), wound, 1 + 0.35 * (1 - wound)).setPosition(0, 0.1, 0).premultiply(chest);
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } bits?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; act = ""; },
  };
}
