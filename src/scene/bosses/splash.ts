/**
 * Captain Splash, a blown-up duck with the teeth and the fins of a shark. He acts with his air: he swells and giggles, shoots off like a balloon, and lies on the water like a towel with a face.
 * Two draw calls: he with his jet and his water balloons, and drops that fly. The body: splash/body.ts, the vinyl: worlds/pool/vinyl.ts. What the acts mean is written in sim/bosses/splash.ts.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { vinyl } from "../worlds/pool/vinyl.ts";
import { spot } from "../worlds/racetrack/forge.ts";
import { BALLOON, BALL_R, BELLY, BROW, CAP, EGG, EYES, FIN, FOOT, HAT, HEAD, HINGE, JAW, MID, NECK, PARTS, PLUG, PUPIL, SHUT, SPOUT, SPOUT_LONG, TAIL, TAPE, TONGUE, WING, blown, buildSplash, skinAt } from "./splash/body.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.5, TALL = 3.1, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin;
const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 12); };
const JAIL = { in: 1.7, side: -1.05, up: 0.62, size: 0.54 };
/** At the start both pumps and he are in the picture, and there everybody sees the whole trick once. */
export const view: BossView = { slim: { back: 4.2, lean: 0.45 }, wide: 1.2, stage: { at: [3.11, 2.48, 0.12], headings: [0, 0.12, -0.12], keep: [[-4.7, 0, 3.4], [4.7, 0, 3.4], [0, 0, -2.4]], climb: 0.3, fit: [30.9, 15.28], go: 0.8, back: 1, until: 5.6 } };
bossSize.splash = { shade: 1.9, high: 3.4, wide: 1.5 };
/** gx, gy: where he looks. lid: 1 is shut. slant: brows, plus is grim. up: brows up. jaw: how far the bill is open. cheek: how full his head is. flat: 1 is a towel. nod: head, plus is down. lean: the whole of him, plus is forward. roll. wings: 0 hang, 1 stick out. salute: the right one at his hat. squash. swirl. shake. hat: how high it hops. slack: wrinkles. */
type Pose = { gx: number; gy: number; lid: number; slant: number; up: number; pupil: number; jaw: number; tongue: number; cheek: number; flat: number; nod: number; tilt: number; lean: number; roll: number; wings: number; salute: number; squash: number; swirl: number; shake: number; hat: number; slack: number };
const CALM: Pose = { gx: 0, gy: 0, lid: 0.16, slant: 0.3, up: 0, pupil: 1, jaw: 0.12, tongue: 0, cheek: 0, flat: 0, nod: 0, tilt: 0, lean: 0, roll: 0, wings: 0.25, salute: 0, squash: 0, swirl: 0, shake: 0, hat: 0, slack: 0 };
const SNAP = new Set(["full", "fly", "flop", "boing", "squirt"]), HARD = new Set<string>(["swirl", "shake"]);
export const splashStats = { calls: 0, triangles: 0 };

function want(b: Boss, time: number, tick: number): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = tick % 2 ? 1 : -1, air = b.x.air ?? 0, o: Pose = { ...CALM, squash: 0.025 * sin(time * 3.2), roll: 0.04 * sin(time * 1.7), tilt: 0.06 * sin(time * 1.3) }; if ((time * 0.31) % 1 > 0.96) o.lid = 0.95;
  switch (b.act) {
    case "rise": Object.assign(o, { jaw: 0.5, wings: 0.8, slant: 0.35, up: 0.2, squash: -0.10 * sin(k * Math.PI), hat: k < 0.6 ? 0.25 : 0 }); break;
    case "proud": Object.assign(o, { salute: 1, slant: 0.45, lid: 0.3, jaw: 0.3, lean: -0.12, squash: -0.05, nod: -0.12 }); break;
    case "still": Object.assign(o, { wings: 0.3 + 0.1 * sin(time * 2), slant: 0.35 }); break;
    case "waddle": Object.assign(o, { roll: 0.13 * sin(time * 7), wings: 0.45, squash: 0.03 * sin(time * 14), jaw: 0.2 }); break;
    // It tickles, and he cannot stop it.
    case "gulp": Object.assign(o, { cheek: 0.25 + 0.5 * air, jaw: 0.35 + 0.25 * (0.5 + 0.5 * sin(time * 9)), up: 0.45 + 0.3 * air, slant: -0.3, lid: air > 0.3 ? 0.02 : 0.55, pupil: 1 - 0.4 * air, wings: 0.5 + 0.5 * air + 0.12 * odd, shake: 0.3 + 0.5 * air, tongue: 0.3, squash: 0.05 * sin(time * 12), roll: 0.06 * sin(time * 8) }); break;
    // The warning: he sucks in water, his cheeks get fat, he leans back. Then all of it comes out.
    case "aim": { const g = soft(t / 0.5); Object.assign(o, { cheek: 0.9 * soft(k * 1.2), lean: -0.24 * g, nod: -0.1 * g, jaw: 0, slant: 0.65, lid: 0.3, pupil: 0.8, shake: 0.2 + 0.9 * k, wings: 0.7 * g, squash: 0.06 * g, hat: 0.1 * k }); break; }
    case "squirt": Object.assign(o, { cheek: 0.7 * (1 - k), lean: 0.2, nod: 0.05, jaw: 0.75, slant: 0.6, lid: 0.45, pupil: 0.75, wings: 1, shake: 0.6, squash: -0.05 }); break;
    case "lob": { const g = t < 0.75; Object.assign(o, g ? { wings: 1.5, lean: -0.18, jaw: 0.2, slant: 0.6, cheek: 0.2, gy: 0.4, squash: 0.08 } : { wings: 1.1 + 0.3 * odd * (1 - k), lean: 0.12, jaw: 0.7, slant: 0.4, tongue: 0.5, gy: 0.5, up: 0.2 }); break; }
    case "full": Object.assign(o, { cheek: 1, jaw: 0, up: 0.8, slant: -0.5, lid: 0, pupil: 0.42, wings: 1.2 + 0.15 * odd, shake: 1.3, hat: 0.35, gx: 0.6 * odd }); break;
    case "fly": Object.assign(o, { cheek: 0.7 * (1 - k), jaw: 0.95, tongue: 1, up: 0.8, slant: -0.5, lid: 0, pupil: 0.4, wings: 1.2, shake: 0.6, flat: 0.25 * k, slack: 2 * k }); break;
    case "flop": { const sigh = sin(time * 2.6); Object.assign(o, { flat: 1, slack: 3, jaw: 0.28 + 0.16 * sigh, tongue: 0.9, slant: -0.6, up: 0.25, lid: 0.35 + 0.1 * sigh, pupil: 0.85, wings: 1.15, nod: 0.02 + 0.05 * sigh, tilt: 0.16 * sin(time * 1.5), gx: 0.5 * sin(time * 1.2), hat: 0, squash: 0 }); break; }
    case "boing": Object.assign(o, { flat: 1 - spring(k * 1.2) * 0.75, slack: 2, jaw: 0.9, up: 0.7, slant: -0.6, lid: k < 0.25 ? 0.95 : 0, pupil: 0.4, wings: 1.4, tongue: 0.8, hat: 0.7 * sin(k * Math.PI), roll: 0.4 * sin(k * 9) }); break;
    case "puff": { const g = soft((t - 0.45) / 0.8); Object.assign(o, { flat: 0.75 * (1 - g), slack: 2.4 * (1 - g), cheek: 0.6 * Math.max(0, sin(t * 16)), jaw: 0.25, slant: 0.4 * g - 0.2, lid: 0.4, wings: 0.6, salute: t < 0.5 ? 0.6 : 0, squash: 0.08 * sin(t * 16) }); break; }
    case "dizzy": Object.assign(o, { flat: 0.34 + 0.05 * sin(time * 2), slack: 1.6, swirl: 1, slant: -0.4, lid: 0, jaw: 0.35 + 0.1 * sin(time * 3), tongue: 1, tilt: 0.22 * sin(time * 2.1), roll: 0.12 * sin(time * 2.1 + 0.8), wings: 0.9, nod: 0.05 }); break;
    case "carried": case "flying": Object.assign(o, { flat: 0.15, slack: 1.4, swirl: 1, slant: -0.5, lid: 0, jaw: 0.7 + 0.15 * odd, tongue: 0.9, wings: 1.3 + 0.2 * odd, tilt: 0.15 * odd }); break;
    // Sorry. Air goes out of him, and large eyes look through the bars.
    case "jailed": Object.assign(o, { flat: 0.10 + 0.12 * k, slack: 1.2, slant: -0.75, up: 0.2, lid: 0.16, gy: 0.35, gx: 0.6 * sin(time * 1.1), pupil: 1.2, jaw: 0.04, tilt: 0.24, wings: 0.05, nod: 0.08, squash: 0.02 * sin(time * 2) }); break;
  }
  return o;
}

export function createSplash(): ScenePart {
  const root = new Group(); root.name = "splash"; const now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], base = new Matrix4(), head = new Matrix4(), more = new Matrix4(), pivot = new Matrix4();
  let body: Mesh | null = null, part: Matrix4[] = [], bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, fired = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false, air = 0, trail = 0;
  const once = (bit: number, when: boolean) => (when && !(fired & bit) ? ((fired |= bit), true) : false), hide = (i: number) => part[i].makeScale(0, 0, 0);
  function drops(b: Boss, dt: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1)); trail += dt;
    if (b.act === "rise" && once(1, true)) bits.burst(0, x, 0.2, z, n(22), 4.5, 6, 0.16, 1.1, 2); if (b.act === "flop" && once(1, true)) bits.burst(0, x, 0.15, z, n(24), 6, 4.5, 0.17, 1.1, 2); if (b.act === "boing") { if (once(1, true)) bits.burst(0, x, 0.4, z, n(16), 5, 6, 0.16, 1.1, 2); if (once(2, b.t > b.dur * 0.93)) bits.burst(0, x, 0.1, z, n(14), 5, 3.5, 0.14, 0.9, 2); }
    if (b.act === "fly") { if (once(1, true)) bits.throw(1, x, y + 1.4, z, 3, 7, 4, 0.3, 1.4, 3); while (trail > (low ? 0.06 : 0.035)) { trail -= low ? 0.06 : 0.035; const q = b.t * 40; bits.throw(0, x - dx * 6, y + 1.2, z - dz * 6, sin(q) * 2 - dx * 40, 1 + sin(q * 1.7), Math.cos(q) * 2 - dz * 40, 0.13, 0.7, 0); } } else if (trail > 1) trail = 0;
    if (b.act === "squirt" && b.t < 0.5) { const to = [b.x.tx - x, b.x.tz - z], l = Math.hypot(...to) || 1; if (once(1 << Math.min(12, Math.floor(b.t * 16)), true)) for (let i = 0; i < n(6); i++) { const q = 3 + ((i * 7 + b.t * 90) % 13); bits.throw(0, x + (to[0] / l) * q, 0.4, z + (to[1] / l) * q, sin(i * 2.4 + b.t * 30) * 3, 3.5 + (i % 3), Math.cos(i * 2.4 + b.t * 30) * 3, 0.14, 0.7, i % 3); } }
    if (b.act === "puff" && once(1, b.t > 0.5)) bits.burst(0, x, 0.2, z, n(12), 4, 2.5, 0.13, 0.8, 2);
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; body = new Mesh(buildSplash(low), vinyl({ parts: PARTS, figure: true, belly: { at: MID, r: BALL_R, egg: EGG } })); part = (body.material as ShaderMaterial).uniforms.uPart.value as Matrix4[]; body.frustumCulled = false; body.name = "splash"; root.add(body); bits = new Bits(low ? 44 : 80, ["#dffaff", "#8fe6f7", "#ffffff", "#ff5347"], false, 0.5); root.add(bits.mesh); splashStats.calls = 2; splashStats.triangles = body.geometry.index!.count / 3 + bits.triangles;
    },
    frame(dt, state, events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); body.visible = !!b && b.id === "splash"; if (!b || b.id !== "splash") { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, tick = Math.floor(time / HELD); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      for (const e of events) if (e.type === "boss" && e.what === "burst" && e.pos) bits.burst(0, e.pos[0], 0.3, e.pos[2], low ? 7 : 13, 4.5, 5, 0.16, 1, 2);
      const caught = b.act === "jailed", size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null, k = clamp(b.t / Math.max(0.01, b.dur));
      // Whoever lies there looks at the player.
      const me = state.units.find((u) => u.id === state.active), lies = b.act === "flop" || b.act === "boing" || b.act === "dizzy", shown = lies && me ? Math.atan2(me.pos[0] - x, me.pos[2] - z) : Math.PI - b.heading; yaw += turn(shown - yaw) * (first ? 1 : 1 - Math.exp(-(b.act === "fly" ? 14 : lies ? 7 : 8) * dt));
      const full = b.act === "full" ? 1 : b.act === "fly" ? 1 - k : b.act === "puff" ? 0.25 * Math.max(0, sin(k * 3.1)) : (b.x.air ?? 0); air += (full - air) * (1 - Math.exp(-12 * dt)); (body.material as ShaderMaterial).uniforms.uAir.value = clamp(air + now.shake * 0.02 * sin(time * 44) * air, 0, 1.08);
      if (tick !== beat || fresh) { beat = tick; const goal = want(b, time, tick), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 0.5; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon; }
      const p = now; (body.material as ShaderMaterial).uniforms.uSlack.value = p.slack;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 2.4 * size, size, time);
      else if (b.act === "flying") { spun += 11 * dt; place(rows, px, py + 0.9 * size, pz, yaw + spun, -0.5, 0.4, size, size, size); }
      else if (caught) { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn + 0.16, 0, 0, size, size, size); }
      else {
        spun = 0; const q = p.shake * 0.02 * sin(time * 70), sq = clamp(1 - p.squash, 0.5, 1.2), up = b.act === "rise" ? -3.6 * (1 - spring(k * 1.15)) : 0.05 * sin(time * 2.1) * (b.pos[1] > 0.1 ? 0 : 1);
        // A balloon that lost its plug: head first, and round and round.
        const wild = b.act === "fly" ? sin(Math.min(1, b.t * 5) * 1.57) * (1 - soft((k - 0.86) / 0.14)) : 0; place(rows, px + q, py + up, pz, yaw, p.lean + 0.95 * wild, p.roll + (wild ? b.t * 13 * wild : 0), size / Math.sqrt(sq), size * sq, size / Math.sqrt(sq)); if (wild) { more.set(rows[0], rows[1], rows[2], rows[3], rows[4], rows[5], rows[6], rows[7], rows[8], rows[9], rows[10], rows[11], 0, 0, 0, 1).multiply(pivot.makeTranslation(0, -1.3 * wild, 0)); const e = more.elements; rows[3] = e[12]; rows[7] = e[13] + 1.3 * wild; rows[11] = e[14]; }
      }
      const r = rows; base.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); drops(b, dt);
      // The belly, and what is fixed on its skin.
      const wide = 1 + 0.34 * p.flat, high = 1 - 0.78 * p.flat, on = (u: number, w: number, q = 1): V3 => { const [a, c, d] = blown(skinAt(u, w, q), air); return [a * wide, c * high, d * wide]; }; part[BELLY].copy(base).multiply(more.makeScale(wide, high, wide));
      const fix = (i: number, at: V3, turnBy: number, s: number | V3 = 1, pitch = 0, roll = 0) => part[i].copy(base).multiply(spot(at[0], at[1], at[2], turnBy, s, pitch, roll));
      for (const i of [0, 1]) {
        const s = i ? -1 : 1, flap = p.wings + 0.35 * air, up = s > 0 ? 0 : p.salute; fix(WING + i, on(s * 1.42, 0.42 - 0.2 * p.flat, 0.94), s * (0.15 - up * 0.9), [1, 1 - 0.2 * p.flat, 1], -up * 0.6, s * (flap * 1.0 + up * 1.7 + 0.05 * sin(time * 5 + i)));
        const step = b.act === "waddle" ? sin(time * 7 + i * Math.PI) : 0; fix(FOOT + i, [s * 0.52 * wide, 0.02 + (b.pos[1] > 0.4 ? 0.1 : 0) + 0.12 * Math.max(0, step), 0.72 * wide], s * 0.3, 1, b.pos[1] > 0.4 ? 0.7 + 0.4 * sin(time * 22 + i * 3) : -0.3 * Math.max(0, step));
      }
      fix(TAIL, on(Math.PI, -0.05, 0.98), 0.25 * sin(time * (b.act === "fly" ? 30 : 4)) , 1 - 0.2 * p.flat, p.flat * 0.2); fix(FIN, on(Math.PI, 0.86, 0.98), 0, [1, 1 - 0.35 * p.flat, 1], -0.5 - 0.75 * p.flat, 0.5 * p.flat);
      const out = b.act === "fly" || b.act === "flop" || b.act === "boing" || (b.act === "puff" && b.t < 0.5); if (out) hide(PLUG); else fix(PLUG, on(-0.92, 0.3, 1.0), -0.92, 1 + 0.35 * air * (0.5 + 0.5 * sin(time * 26)), -0.3);
      const lost = 3 - (b.x.left ?? 3) - (b.act === "boing" || (b.act === "puff" && b.t < 0.45) ? 1 : 0); [[0.95, 0.32], [-0.92, -0.28], [1.05, -0.3]].forEach(([u, w], i) => { if (lost <= i) hide(TAPE + i); else fix(TAPE + i, on(u, w, 1.0), u, 0.95, -w, 0.3 * i); });
      // Head, hat, bill.
      const neck: V3 = [NECK[0], (NECK[1] + 0.98 * air) * (1 - 0.70 * p.flat) + 0.05 * p.flat, NECK[2] + 0.05 * air + 0.72 * p.flat], fat = 1 + 0.16 * p.cheek; head.copy(base).multiply(spot(neck[0], neck[1], neck[2], 0, [fat * (1 + 0.12 * p.flat), 1 - 0.14 * p.flat + 0.04 * p.cheek, fat], p.nod - 0.12 * p.flat, p.tilt)); part[HEAD].copy(head);
      const jump = Math.max(0, p.hat), lap = p.flat; part[HAT].copy(head).multiply(spot(CAP[0] + 0.12 * lap, CAP[1] + jump * 0.9 - 0.03 * lap, CAP[2] - 0.06 * lap, 0.1, 1, -0.16 - 0.2 * lap, 0.12 + 0.28 * lap + jump * 0.5));
      part[JAW].copy(head).multiply(spot(HINGE[0], HINGE[1] - 0.05, HINGE[2], 0, 1, 0.06 + p.jaw * 0.62)); part[TONGUE].copy(head).multiply(spot(HINGE[0] + 0.1 * sin(time * 6) * p.tongue, HINGE[1] - 0.02 - 0.12 * p.jaw, HINGE[2] + 0.05 + 0.5 * p.tongue, 0.25 * sin(time * 5) * p.tongue, [1, 1, 0.7 + 0.5 * p.tongue], 0.2 + 0.55 * p.jaw + 0.2 * p.tongue));
      for (const i of [0, 1]) {
        const [ex, ey, ez] = EYES[i], s = i ? -1 : 1, a = time * 7 + i * 2, gx = p.swirl ? 0.5 * Math.cos(a) : p.gx * 0.5, gy = p.swirl ? 0.5 * sin(a) : p.gy * 0.4, q = 0.55 + 0.45 * p.pupil; part[PUPIL + i].copy(head).multiply(spot(ex, ey, ez, gx + s * 0.1, 1, -gy + 0.02)).multiply(more.makeScale(q, q, 1));
        part[SHUT + i].copy(head).multiply(more.makeTranslation(ex, ey, ez)).multiply(more.makeRotationZ(s * p.slant * 0.6)).multiply(spot(0, 0, 0, s * 0.12, 1, -1.2 + 2.6 * p.lid)); part[BROW + i].copy(head).multiply(spot(ex, ey + 0.38 + 0.13 * p.up - 0.1 * p.lid, ez + 0.14, s * 0.2, 1, 0, s * p.slant * 0.9));
      }
      // The jet: out of the bill, over the line on the ground.
      if (b.act === "squirt") { const g = clamp(b.t / 0.16), far = Math.hypot(b.x.tx - x, b.x.tz - z) - 1.4, thin = Math.sqrt(1 - soft((b.t - 0.42) / 0.28)); part[SPOUT].copy(spot(x + ((b.x.tx - x) / (far + 1.4)) * 1.3, 1.95, z + ((b.x.tz - z) / (far + 1.4)) * 1.3, Math.atan2(b.x.tx - x, b.x.tz - z), [thin, thin, (g * far) / SPOUT_LONG], Math.atan2(1.6, far) / Math.max(0.3, g))); } else hide(SPOUT);
      for (let i = 0; i < 3; i++) { const m = b.parts?.[2 + i]; if (m?.act !== "fly") { hide(BALLOON + i); continue; } const w = b.act === "lob" && b.t < 0.75; if (w) { const s = i - 1; part[BALLOON + i].copy(base).multiply(spot(s * 1.5, 3.1 + 0.1 * sin(time * 20 + i), 0.5, 0, 0.25 + 0.75 * clamp(b.t / 0.6))); } else part[BALLOON + i].copy(spot(m.pos[0], m.pos[1] + 0.4, m.pos[2], time * 3, [1.1 + 0.08 * sin(time * 25), 1.1 - 0.08 * sin(time * 25), 1.1], time * 5 + i)); }
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } bits?.dispose(); root.clear(); body = null; bits = null; act = ""; },
  };
}
