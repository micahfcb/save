/**
 * Turbo, a race car of die-cast metal. He drives, brakes, grins and sulks with his whole body: he squats before he starts, leans out of the curves, and his helmet slides over his eyes when he is dizzy.
 * Two draw calls: he, and small bits that fly. The body: turbo/body.ts, the paint: worlds/racetrack/toy.ts. What the acts mean is written in sim/bosses/turbo.ts.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { FORKS } from "../../sim/bosses/turbo-track.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { spot } from "../worlds/racetrack/forge.ts";
import { toy } from "../worlds/racetrack/toy.ts";
import { BROW, EAR, ENGINE, EYES, FIRE, HATCH, HEAD, HELMET, HINGE, JAW, LID, MOTOR, PARTS, PUFF, PUPIL, SHUT, TAIL, TONGUE, WHEEL, WHEELS, WING, buildTurbo } from "./turbo/body.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.42, TALL = 1.9, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin;
const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 12); };
const JAIL = { in: 1.7, side: -1.05, up: 0.95, size: 0.72 };
/** Lying on his roof: how high his wheels are above the ground then. */
const ROOF = 2.08;
/** What he does now has to be seen. */
const LIES = new Set(["flat", "hit", "roll", "crash", "wash", "dizzy"]), LOOK = new Set([...LIES, "rev", "dash"]), FREE = new Set(["carried", "flying", "jailed"]);
/** He drives around everybody. So the camera never turns after him: it looks to the far straight with both switches, from a little higher, and its middle leans to what counts next. An upright screen is too narrow for that while he lies there: then it turns to him as always. */
export const view: BossView = {
  slim: { back: 3.6, lean: 0.45 },
  stage: { at: [-0.8, 1.75, -4.6], headings: [0, 0.25, -0.25], keep: [[-4.6, 0, -6.1], [-2, 0, -3], [0, 0, -4]], climb: 0.2, fit: [15, 9.4], go: 0.9, back: 1.1, until: 5.8 },
  sheet(b, hero, upright) {
    if (FREE.has(b.act) || (upright && LIES.has(b.act))) return null; const i = b.x.fork ?? -1, him = LOOK.has(b.act), [x, z] = him ? [b.pos[0], b.pos[2]] : i >= 0 ? FORKS[i].at : [0, -3], behind = Math.max(0, z - hero.z);
    return { turn: 0, back: (upright ? 9 + (him ? Math.min(6, Math.abs(x - hero.x)) : 0) : 2.8) + (him ? Math.min(upright ? 14 : 8, behind * (upright ? 1.05 : 0.85)) : 0), climb: upright ? 0.24 : 0.18, at: [x, him ? z : Math.min(z, hero.z - 2)], lean: him ? 0.55 : upright ? 0.5 : 0.42, most: upright ? 3.6 : him ? 6 : 4.4 };
  },
};
/** gx, gy: where he looks, -1 to 1. lid: 0 open, 1 shut. slant: brows, plus is grim, minus is sad. up: brows up. jaw: how far the mouth is open. pupil: size. hat: 0 on his roof, 1 over his eyes. nose: plus is down. squash: plus is low. */
type Pose = { gx: number; gy: number; lid: number; slant: number; up: number; jaw: number; pupil: number; hat: number; tilt: number; nose: number; roll: number; squash: number; tongue: number; swirl: number; shake: number };
const CALM: Pose = { gx: 0, gy: 0, lid: 0.22, slant: 0.22, up: 0, jaw: 0.1, pupil: 1, hat: 0, tilt: 0.1, nose: 0, roll: 0, squash: 0, tongue: 0, swirl: 0, shake: 0 };
const SNAP = new Set(["crash", "hit", "wash", "dash", "roll"]), HARD = new Set<string>(["shake", "swirl"]);
bossSize.turbo = { shade: 1.9, high: 2.5, wide: 0.95 };
export const turboStats = { calls: 0, triangles: 0 };

function want(b: Boss, time: number, beat: number): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, o: Pose = { ...CALM, squash: 0.02 * sin(time * 9), tilt: 0.08 + 0.05 * sin(time * 5) }; if ((time * 0.33) % 1 > 0.96) o.lid = 0.95;
  switch (b.act) {
    // He grins at whoever looks at him, and looks into the curve.
    case "enter": case "lap":
      if (b.x.hold > 0) { Object.assign(o, { squash: 0.10 + 0.03 * odd, shake: 1, lid: 0.32, slant: 0.4, jaw: 0.25 + 0.12 * odd, gx: 0.5 * sin(time * 1.7) }); break; }
      Object.assign(o, { nose: -0.05 * clamp((b.x.v ?? 0) / 9), jaw: 0.16 + 0.10 * (0.5 + 0.5 * sin(time * 2.3)), gx: -0.45, slant: 0.24, lid: 0.18, up: 0.06 }); break;
    // The warning: he crouches at the back, shakes, and bares his teeth.
    case "rev": { const g = soft(t / 0.35); Object.assign(o, { squash: 0.16 * g, nose: 0.10 * g, shake: 0.4 + 0.9 * k, slant: 0.6, lid: 0.34, jaw: 0.34 * g + 0.06 * odd, pupil: 0.8, hat: 0.08 }); break; }
    case "dash": Object.assign(o, { nose: -0.13, jaw: 0.7, slant: 0.55, lid: 0.2, pupil: 0.75, squash: -0.05, tongue: 0.4 }); break;
    case "join": case "back": Object.assign(o, { slant: -0.15, lid: 0.3, jaw: 0.06, gx: 0.5 * sin(time * 2), tilt: 0.3 }); break;
    // Oh no: this is the wrong road.
    case "turnoff": Object.assign(o, { up: 0.5, slant: -0.4, lid: 0, pupil: 0.55, jaw: 0.7, shake: 0.7, squash: -0.082 * sin(k * Math.PI), nose: 0.147 * sin(k * Math.PI) }); break;
    case "crash": Object.assign(o, { up: 0.5, slant: -0.4, lid: 0, pupil: 0.45, jaw: 0.95, squash: t < 0.16 ? 0.4 : -0.12, tongue: 0.6, hat: 0.3 }); break;
    case "wash": Object.assign(o, { up: 0.4, slant: -0.5, lid: 0.95, jaw: 0.4, shake: 1, squash: 0.08 * odd, hat: 0.4 }); break;
    // On his roof: he looks at his wheels and cannot believe it.
    case "flat": Object.assign(o, { up: 0.3, slant: -0.55, lid: 0.08, pupil: 0.7, jaw: 0.42 + 0.12 * sin(time * 7), tongue: 0.7, gx: 0.7 * sin(time * 2.6), gy: -0.4, hat: 0.15, squash: 0.03 * sin(time * 8), roll: 0.07 * sin(time * 5), nose: -0.2 }); break;
    case "hit": Object.assign(o, { up: 0.6, slant: -0.6, lid: k < 0.3 ? 0.95 : 0, pupil: 0.4, jaw: 0.9 * (1 - k * 0.5), tongue: 0.4, squash: 0.35 * (1 - spring(k * 1.4)), hat: 0.3 + 0.7 * (b.stage === 3 ? k : 0) }); break;
    case "roll": Object.assign(o, { slant: 0.1, lid: 0.3, jaw: 0.2, squash: 0.2 * sin(k * Math.PI) }); break;
    case "dizzy": Object.assign(o, { hat: 1, tilt: 0.12 * sin(time * 2.4), swirl: 1, slant: -0.4, lid: 0, jaw: 0.36 + 0.08 * sin(time * 3), tongue: 1, roll: 0.10 * sin(time * 2.2), nose: 0.05 * sin(time * 1.7) }); break;
    case "carried": case "flying": Object.assign(o, { hat: 0.6, swirl: 1, slant: -0.5, lid: 0, jaw: 0.6 + 0.15 * odd, tongue: 0.9, tilt: 0.2 * odd }); break;
    // Sorry. Large eyes look up through the bars.
    case "jailed": Object.assign(o, { slant: -0.7, up: 0.2, lid: 0.16, gy: 0.35, gx: 0.6 * sin(time * 1.1), pupil: 1.18, jaw: 0.03, tilt: 0.45, squash: 0.06 + 0.02 * sin(time * 2), nose: 0.05 }); break;
  }
  // He checks the fork with a glance. Both eyes pop open once he realizes his mistake.
  if (b.act === "lap" && !b.x.hold) {
    o.gx = clamp(-0.39 + 0.78 * sin(time * 1.52), -1, 1);
    if ((time * 0.41) % 1 > 0.96) o.lid = 1;
  }
  return o;
}

export function createTurbo(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "turbo"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him); const now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], more = new Matrix4(), pivot = new Matrix4();
  let lamps: number[] = [], body: Mesh | null = null, part: Matrix4[] = [], bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, fired = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false, bank = 0, spin = 0, frontSpin = 0, run = 0, from = 0, puff = 0;
  const once = (bit: number, when: boolean) => (when && !(fired & bit) ? ((fired |= bit), true) : false);
  function throwBits(b: Boss, t: number, k: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1));
    if (b.act === "crash" && once(1, true)) bits.burst(1, x, 1.2, z, n(14), 5, 4.5, 0.16, 1.2, 3); if (b.act === "crash" && once(2, k > 0.93)) bits.burst(1, x, 0.3, z, n(12), 4.5, 3, 0.14, 0.9, 2);
    if (b.act === "wash") { for (const [bit, from, high] of [[1, 0, 1.2], [2, 0.65, 2], [4, 1.32, 1]]) if (once(bit, t >= from)) for (let i = 0; i < n(15); i++) bits.throw(0, x - 1.4, high + (i % 4) * 0.2, z + sin(i * 2.4), -2 - (i % 5) * 1.1, 1.5 + (i % 3) * 1.4, sin(i * 2.4) * 3.6, 0.13 + (i % 4) * 0.04, 1.4, i % 3 ? 0 : 3); }
    if (b.act === "hit" && once(1, true)) bits.burst(1, x, 1.3, z, n(16), 5, 5.5, 0.17, 1.3, 3); if (b.act === "hit" && once(2, b.stage === 3 && k > 0.62)) bits.burst(1, x, 0.3, z, n(12), 4, 3, 0.14, 1, 2); if (b.act === "roll" && once(1, k > 0.8)) bits.burst(1, x, 0.2, z, n(8), 3.4, 2, 0.12, 0.7, 2);
    if (b.act === "dash" && once(1 << Math.min(20, Math.floor(t * 10)), true)) bits.throw(1, x, 0.2, z, sin(t * 90) * 2, 2, Math.cos(t * 70) * 2, 0.12, 0.6, Math.floor(t * 10));
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; body = new Mesh(buildTurbo(low), toy({ parts: PARTS, figure: true })); lamps = (body.material as ShaderMaterial).uniforms.uLit.value; part = (body.material as ShaderMaterial).uniforms.uPart.value as Matrix4[]; body.frustumCulled = false; body.name = "turbo"; him.add(body); bits = new Bits(low ? 26 : 44, ["#fff4d6", "#ffc93c", "#e0194f", "#dff4ff"], false, 0.3); root.add(bits.mesh); turboStats.calls = 2; turboStats.triangles = body.geometry.index!.count / 3 + bits.triangles;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); him.visible = !!b && b.id === "turbo"; if (!b || b.id !== "turbo") { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; from = yaw; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      const speed = Math.hypot(dx, dz) / STEP, caught = b.act === "jailed", size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      // When he lies there he shows his face to the camera, a little from the side.
      const shown = b.act === "flat" || b.act === "hit" || b.act === "dizzy" ? (sin(from) < 0 ? -0.55 : 0.55) : Math.PI - b.heading, before = yaw; if (b.act !== "crash" && b.act !== "wash") yaw += turn(shown - yaw) * (first ? 1 : 1 - Math.exp(-(b.act === "lap" || b.act === "turnoff" || b.act === "dash" ? 16 : 7) * dt));
      const curve = dt > 0 ? turn(yaw - before) / dt : 0; bank += (clamp(curve * 0.075, -0.2, 0.2) * clamp(speed / 6) - bank) * (1 - Math.exp(-7 * dt));
      // How far he is rolled over, how high he hangs, and how he spins.
      let over = 0, hop = 0, whirl = 0; const three = b.stage === 3 && b.act === "hit";
      if (b.act === "crash") { const q = clamp((b.t - 0.12) / (b.dur - 0.12)); over = Math.PI * 3 * q; hop = ROOF * Math.min(1, q * 1.6); whirl = 1.6 * sin(q * Math.PI); }
      else if (b.act === "wash") { const q = clamp((b.t - 1.3) / 0.7), g = soft((q - 0.4) / 0.5); whirl = q > 0 ? Math.PI * 4 * q : 0.12 * sin(time * 30); over = Math.PI * g; hop = ROOF * g + 0.7 * sin(q * Math.PI); }
      else if (b.act === "flat") { over = Math.PI; hop = ROOF; } else if (three) { const q = soft((k - 0.12) / 0.5); over = Math.PI * (1 - q); hop = ROOF * (1 - q) + 1.5 * sin(q * Math.PI) - 0.105 * q; } else if (b.act === "hit") { over = Math.PI; hop = ROOF + 0.75 * Math.abs(sin(k * Math.PI * 2)) * (1 - k); whirl = Math.PI * 2 * soft(k * 1.1); } else if (b.act === "roll") { const q = soft(k * 1.15); over = Math.PI * (1 - q); hop = ROOF * (1 - q) + 0.9 * sin(q * Math.PI); }
      const lost = b.x.lost ?? 0, sit = caught || (b.act === "dizzy" && lost >= 3) ? -0.105 : 0; bossSize.turbo!.shade = b.act === "wash" && b.t < 1.4 ? 0.1 : 1.9;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.7 * size, size, time);
      else if (b.act === "flying") { spun += 11 * dt; place(rows, px, py + 0.6 * size, pz, yaw + spun, -0.5, 0.4, size, size, size); }
      else if (caught) { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up + sit * size, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn + 0.16, 0, 0, size, size, size); }
      else { spun = 0; const q = now.shake * 0.02 * sin(time * 70), air = b.pos[1] > 0.05 && b.act === "lap" ? clamp(-dy * 9, -0.45, 0.45) : 0, sq = clamp(1 - now.squash, 0.5, 1.2); place(rows, px + q, py + (over ? hop * sq : hop) + sit * size + 0.03 * Math.abs(sin(time * 23)) * clamp(speed / 8), pz, yaw + whirl, now.nose - 0.2 * now.jaw + air, over + now.roll + bank, size / Math.sqrt(sq), size * sq, size / Math.sqrt(sq)); }
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; throwBits(b, b.t, k);
      // Wheels turn with the road. In the air they go on by themselves, and in `rev` they burn.
      const drive = b.act === "rev" ? 26 : b.x.hold > 0 && b.act === "lap" ? 20 : b.act === "flat" ? 14 * Math.exp(-b.t * 0.5) + 2.5 : b.act === "crash" ? 24 : b.act === "wash" ? 12 : speed / WHEELS[2].r;
      run += (drive - run) * (1 - Math.exp(-9 * dt));
      spin = (spin + run * dt) % (Math.PI * 2);
      frontSpin = (frontSpin + run * dt * WHEELS[2].r / WHEELS[0].r) % (Math.PI * 2);
      const steer = clamp(curve * 0.22, -0.5, 0.5) + (b.act === "rev" ? 0.12 * sin(time * 8) : 0) + (b.act === "flat" ? 0.3 * sin(time * 3) : 0), sky = Math.cos(over);
      const planted = !over && !FREE.has(b.act) && py < 0.051 && b.act !== "hit" && b.act !== "dizzy";
      WHEELS.forEach((w, i) => {
        const s = i % 2 ? -1 : 1, off = part[WHEEL + i], [wx, wy, wz] = w.at;
        const u = lost < 3 || (three && k < 0.2) ? -1 : three ? (k - 0.2) * b.dur : 9;
        if (u > 0.9) off.makeScale(0, 0, 0);
        else if (u >= 0) off.copy(spot(wx + s * u * 5.5, wy + sky * (4.2 * u - 7 * u * u),
          wz + (i < 2 ? 1 : -1) * u * 3.5, u * 7, 1, spin * 2, s * u * 6));
        else {
          // Solve for the contact point in world Y. The suspension has limited travel,
          // so a hard launch still lifts the front tires. A small hop unloads both axles.
          const clearance = r[4] * wx + r[5] * (wy - w.r) + r[6] * wz + r[7] - py;
          const spring = planted ? clamp(-clearance / r[5], -0.142, 0.164) : 0;
          off.copy(spot(wx, wy + spring, wz, i < 2 ? steer : 0, 1, i < 2 ? frontSpin : spin));
        }
      });
      // Puffs behind him.
      puff += dt; const smoke = b.act === "rev" || (b.act === "lap" && b.x.hold > 0) ? 1 : b.act === "dash" || b.act === "turnoff" ? 0.9 : speed > 4 && b.pos[1] < 0.1 && !over ? 0.4 : 0; for (let i = 0; i < 4; i++) { const u = (puff * 2.6 + i / 4) % 1, s = smoke * sin(u * Math.PI) * (0.7 + 0.5 * u); if (s < 0.03) part[PUFF + i].makeScale(0, 0, 0); else part[PUFF + i].copy(spot((i % 2 ? -1 : 1) * (0.33 + 0.5 * u), 0.64 + 0.4 * u, -1.8 - 1.7 * u, i * 2 + u * 2, s)); }
      if (tick === beat && !fresh) return; beat = tick; const goal = want(b, time, tick), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 0.5; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon; const p = now;
      part[JAW].copy(spot(HINGE[0], HINGE[1], HINGE[2], 0, 1, p.jaw * 0.36)).multiply(pivot.makeTranslation(-HINGE[0], -HINGE[1], -HINGE[2])); part[TONGUE].copy(spot(0.12 * sin(time * 6) * p.tongue, 0.53 - 0.16 * p.jaw - 0.028 * p.tongue, 0.677 + 0.62 * p.tongue, 0.2 * sin(time * 5) * p.tongue, 1, 0.25 * p.jaw + 0.35 * p.tongue));
      for (const i of [0, 1]) {
        const [ex, ey, ez] = EYES[i], s = i ? -1 : 1, a = time * 7 + i * 2, gx = p.swirl ? 0.55 * Math.cos(a) : p.gx * 0.5, gy = p.swirl ? 0.55 * sin(a) : p.gy * 0.4, q = 0.65 + 0.35 * p.pupil; part[PUPIL + i].copy(spot(ex, ey, ez, gx + s * -0.06, 1, -gy + 0.02)).multiply(more.makeTranslation(0, 0, 0.427 * (1 - q * q))).multiply(more.makeScale(q, q, q * q));
        // The lid: a half ball that turns from behind to the front. Its edge leans with the brows.
        part[SHUT + i].copy(spot(0, 0, 0, 0, 1, -1.15 + 2.6 * p.lid)).premultiply(more.makeRotationZ(s * p.slant * 0.7)).premultiply(more.makeTranslation(ex, ey, ez)); part[BROW + i].copy(spot(ex, ey + 0.358 + 0.131 * p.up - 0.15 * p.lid - 0.24 * p.hat, ez + 0.222, 0, 1, 0, s * p.slant * 0.87));
        // The feathers fold back under acceleration and spring upright in alarm.
        const flick = 0.047 * sin(time * 10 + i) + 0.087 * p.shake * (tick % 2 ? -1 : 1);
        const lift = b.act === "turnoff" ? 0.61 : b.act === "wash" ? -0.42 : b.act === "dash" ? -0.23 : 0;
        part[EAR + i].copy(spot(s * 0.893, 1.374, 0.666, -s * 0.159, 1, lift + flick - 0.4 * p.hat + p.up * 0.26, s * 0.11));
        lamps[FIRE + i] = b.act === "dash" ? 1 : b.act === "rev" ? 0.5 + k * 0.4 + 0.2 * sin(time * 23) : 0.09;
      }
      const h = p.hat; part[HELMET].copy(spot(HEAD[0], HEAD[1] + 0.02 + 0.10 * Math.max(0, sin(clamp(h) * Math.PI)) - 0.008 * h, HEAD[2] + 0.656 * h, 0, 1 + 0.21 * h, 0.41 * h, p.tilt * (1 + h * 0.7)));
      const flown = (n: number) => (lost < n ? -1 : lost === n && b.act === "hit" ? k * b.dur : 9), u1 = flown(1), u2 = flown(2);
      if (u1 > 1.05) part[WING].makeScale(0, 0, 0); else if (u1 < 0) part[WING].copy(spot(TAIL[0], TAIL[1], TAIL[2], 0, 1, 0.05 * sin(time * 17) * clamp(speed / 8) + (b.act === "rev" ? 0.47 * soft(k * 3) : b.act === "dash" ? -0.21 : 0))); else part[WING].copy(spot(u1 * 2.6, TAIL[1] + sky * (6 * u1 - 7 * u1 * u1), TAIL[2] - u1 * 3, u1 * 8, 1, u1 * 9));
      if (u2 > 1.05) part[LID].makeScale(0, 0, 0); else if (u2 < 0) part[LID].copy(spot(HATCH[0], HATCH[1] - 0.06, HATCH[2], 0, 1, -0.04 * now.shake * (tick % 2))); else part[LID].copy(spot(-u2 * 2.4, HATCH[1] + sky * (6.5 * u2 - 7 * u2 * u2), HATCH[2] - u2 * 2.4, u2 * 7, 1, -u2 * 10));
      const shaken = 0.03 * (lost >= 2 ? 1 : 0) * (tick % 2 ? 1 : -1); part[ENGINE].copy(spot(MOTOR[0] + shaken, MOTOR[1], MOTOR[2], shaken * 2, [1, 1 + shaken * 2, 1]));
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } bits?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; act = ""; },
  };
}
