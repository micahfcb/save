/**
 * Dough Don, a donut who thinks he is the coolest in the shop. He poses with his sunglasses, and when he is kicked he pulls in his arms and legs and rolls like a wheel.
 * What sticks to him swells out of the dough: glaze from the top, then sprinkles. Shaking he loses all of it. His cap, his glasses and his pride go one after the other.
 * Two draw calls: he, and crumbs that fly. The body: dough/body.ts, the paint: worlds/donutdrive/stuff.ts. What the acts mean: sim/bosses/dough.ts.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial, type Vector2 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { spot } from "../worlds/donutdrive/forge.ts";
import { PINK, SPRINKLES } from "../worlds/donutdrive/light.ts";
import { stuff } from "../worlds/donutdrive/stuff.ts";
import { ARM, BODY, BOW, BROW, CAP, EYES, FORE, FORE_ARM, HAND, HIP, LEG, LIPS, MID, MOUTH, PARTS, PUPIL, RIBBON, SHADES, SHOULDER, SHUT, TEETH, TONGUE, TOP, UPPER_ARM, WHEEL, buildDon } from "./dough/body.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.5, TALL = 3.0, TAU = Math.PI * 2, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin, cos = Math.cos;
const JAIL = { in: 1.55, side: -1.05, up: 0.42, size: 0.72 }, FREE = new Set(["carried", "flying", "jailed"]), WHEELS = new Set(["roll", "dash"]);
/** He does not show his front while he rolls: he turns so that one sees his face from the south as well as possible. */
const edge = (yaw: number) => { const a = yaw + Math.PI / 2, b = yaw - Math.PI / 2; return cos(a) >= cos(b) ? a : b; };

export const view: BossView = {
  tall: true, slim: { back: 3, lean: 0.4 },
  stage: { at: [-1.6, 1.8, 0.2], headings: [0, 0.24, -0.24], keep: [[0, 0, 3], [-5.6, 0, -4.2], [-2.8, 0, -0.6]], climb: 0.16, fit: [10.5, 8], go: 0.7, back: 1.0, until: 5.9 },
  /** Three machines and he: the camera looks straight at them, so "behind him" is always the same place in the picture. */
  sheet(b, hero, upright) {
    if (FREE.has(b.act) || b.act === "dizzy" || b.x.show) return null; const away = b.act === "dash" || b.act === "rev" || b.act === "hop" || b.act === "aimhop" || (b.act === "tumble" && b.pos[2] > 5), x = away ? (b.pos[0] + hero.x) / 2 : hero.x * 0.35, z = away ? Math.min(b.pos[2], hero.z - 1) : -0.5;
    return { turn: 0, back: upright ? 8.5 : 2.4, climb: upright ? 0.24 : 0.15, at: [x, z], lean: upright ? 0.7 : 0.5, most: upright ? 5 : 4.5 };
  },
};
/**
 * gx, gy: where he looks. lid: 0 open, 1 shut. slant: brows, plus is grim, minus is sad. up: brows up. open: the mouth, 0 to 1.3. wide: its width. pupil: size. cool: 1 the glasses on his eyes, 0 pushed up.
 * out, fore, bend: arms, left and right: away from the body, to the front, and the elbow. step: legs swing. legs: he stands wide. squash: plus is low. nose: he leans forward. roll: to the side. tuck: 1 arms and legs are pulled in. tongue, swirl, shake.
 */
type Pose = { gx: number; gy: number; lid: number; slant: number; up: number; open: number; wide: number; pupil: number; cool: number; outL: number; outR: number; foreL: number; foreR: number; bendL: number; bendR: number; step: number; legs: number; squash: number; nose: number; roll: number; tuck: number; tongue: number; swirl: number; shake: number };
const CALM: Pose = { gx: 0, gy: 0, lid: 0.3, slant: 0.2, up: 0, open: 0.3, wide: 1, pupil: 1, cool: 1, outL: 0.5, outR: 0.5, foreL: 0.2, foreR: 0.2, bendL: 0.9, bendR: 0.9, step: 0, legs: 0.05, squash: 0, nose: 0, roll: 0, tuck: 0, tongue: 0, swirl: 0, shake: 0 };
const SNAP = new Set(["roll", "hurt", "bonk", "dash", "ribbon"]), HARD = new Set<string>(["shake", "swirl", "step"]);
bossSize.dough = { shade: 1.25, high: 3.7, wide: 1.2 };

function want(b: Boss, time: number, beat: number): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, o: Pose = { ...CALM, squash: 0.03 * sin(time * 4.4) }; if ((time * 0.31) % 1 > 0.96) o.lid = 0.95;
  switch (b.act) {
    case "enter": Object.assign(o, { tuck: k < 0.8 ? 1 : 0, open: 0.6, outL: 2.2, outR: 0.7, bendR: 1.6 }); break;
    // Four poses, one after the other: hands on the hips, a wink over the glasses, muscles, he blows on his nails.
    case "stand": case "pose": {
      const p = Math.floor(time / 1.5) % 4; Object.assign(o, { roll: 0.05 * sin(time * 4.2), step: 0.05 * sin(time * 4.2), open: 0.34, wide: 1.1, slant: 0.3 });
      if (p === 0) Object.assign(o, { outL: 0.95, foreL: 0.1, bendL: 2.0, outR: 0.95, foreR: 0.1, bendR: 2.0, legs: 0.16 }); if (p === 1) Object.assign(o, { cool: 0.25, up: 0.5, lid: 0.15, outL: 0.9, bendL: 2.0, outR: 1.5, foreR: 0.9, bendR: 1.9, roll: 0.12, gx: 0.4, open: 0.45 });
      if (p === 2) Object.assign(o, { outL: 1.75, foreL: 0, bendL: -1.9, outR: 1.75, foreR: 0, bendR: -1.9, open: 0.6, legs: 0.2, squash: 0.06 * odd }); if (p === 3) Object.assign(o, { outL: 0.9, bendL: 2.0, outR: 0.6, foreR: 1.3, bendR: 1.7, roll: -0.1, lid: 0.7, open: 0.22, wide: 0.6 }); break;
    }
    case "roll": case "dash": Object.assign(o, { tuck: 1, open: 1.0, lid: 0, up: 0.8, slant: b.act === "dash" ? 0.7 : -0.5, tongue: 0.9, shake: 0.4 }); break;
    case "out": Object.assign(o, b.x.bow ? { tuck: 0, open: 1.1, lid: 0, up: 1, slant: -0.7, step: 0.6 * odd } : { tuck: 1, open: 0.5, lid: 0.4 }); break;
    // The glaze runs over him, and it tickles.
    case "coat": Object.assign(o, { open: 0.5 + 0.25 * odd, lid: 0.95, slant: -0.4, up: 0.7, outL: 1.5 + 0.2 * odd, outR: 1.5 - 0.2 * odd, foreL: 0, foreR: 0, bendL: 0.4, bendR: 0.4, shake: 0.7, squash: 0.08, wide: 1.2, cool: 0.9 }); break;
    case "pack": Object.assign(o, { tuck: 1, open: 0.7, lid: 0, up: 1, slant: -0.6, squash: 0.2 }); break;
    case "refuse": Object.assign(o, { open: 0.28, wide: 0.7, lid: 0.55, slant: 0.7, outL: 1.0, bendL: 2.0, outR: 1.0, bendR: 2.0, shake: 0.5 * (1 - k) }); break;
    case "bonk": Object.assign(o, { swirl: 1, lid: 0.05, slant: -0.6, up: 0.6, open: 0.5, tongue: 1, outL: 1.2, outR: 1.2, bendL: 0.3, bendR: 0.3, roll: 0.18 * sin(t * 11) * (1 - k), cool: 0.5 }); break;
    case "tumble": Object.assign(o, { open: 0.7, lid: 0.1, up: 0.7, slant: -0.4, outL: 1.9, outR: 1.9, bendL: 0.3, bendR: 0.3, step: 0.5 * odd * (1 - k), nose: k < 0.6 ? 1.35 * soft(k * 5) : 1.35 * (1 - soft((k - 0.6) / 0.3)) }); break;
    case "whirl": Object.assign(o, { tuck: 0.6, open: 0.8, lid: 0, swirl: 1, up: 0.8, tongue: 0.6 }); break;
    // Tied up with a bow. He is deeply offended, and he smells wonderful.
    case "ribbon": { const huff = 0.5 + 0.5 * sin(time * 7); Object.assign(o, { cool: b.stage > 2 ? 0 : 0.35, lid: 0.42 + 0.1 * huff, slant: 0.85, up: 0.15, open: 0.24 + 0.24 * huff, wide: 0.75, outL: 0.06, outR: 0.06, foreL: 0, foreR: 0, bendL: 0.1, bendR: 0.1, squash: -0.05 + 0.09 * huff, roll: 0.07 * sin(time * 9), step: 0.16 * sin(time * 9), gx: 0.7 * sin(time * 1.4) }); break; }
    case "untie": Object.assign(o, { open: 0.7, slant: 0.6, outL: 2.2 * k, outR: 2.2 * k, bendL: 0.3, bendR: 0.3, shake: 1.2 * (1 - k) }); break;
    case "hurt": Object.assign(o, { up: 1, slant: -0.7, lid: k < 0.14 ? 0.95 : 0, pupil: 0.5, open: 1.05 * (1 - 0.4 * k), squash: 0.34 * Math.exp(-t * 6) * cos(t * 17), outL: 1.8, outR: 1.8, foreL: 0, foreR: 0, bendL: 0.5, bendR: 0.5 }); if (b.stage === 1 && k > 0.4) Object.assign(o, { outL: 2.75, outR: 2.75, bendL: 0.7, bendR: 0.7, gy: 0.8 }); if (b.stage === 2 && k > 0.4) Object.assign(o, { outL: 1.5, outR: 1.5, foreL: 0.9, foreR: 0.9, bendL: 1.9, bendR: 1.9, lid: 0.6 }); break;
    case "shake": Object.assign(o, { shake: 0, open: 0.7, lid: 0.95, slant: 0.3, outL: 1.1, outR: 1.1, bendL: 0.3, bendR: 0.3, legs: 0.25, roll: 0.28 * sin(t * 42) * (1 - k * 0.6) }); break;
    // On his edge, and the wheel spins.
    case "rev": Object.assign(o, { tuck: soft(t / 0.35), open: 0.55, slant: 0.9, lid: 0.35, shake: 0.4 + k }); break;
    case "aimhop": Object.assign(o, { squash: 0.34 * soft(k * 1.2), slant: 0.8, open: 0.3, outL: 0.9, outR: 0.9, foreL: -0.8, foreR: -0.8, bendL: 0.6, bendR: 0.6, legs: 0.3, shake: 0.4 * k }); break;
    case "hop": Object.assign(o, { squash: -0.16, open: 1, up: 0.5, slant: 0.5, outL: 2.4, outR: 2.4, bendL: 0.2, bendR: 0.2, nose: 1.2 * soft((k - 0.4) / 0.6), step: 0.3 }); break;
    case "dizzy": Object.assign(o, { cool: 0, swirl: 1, lid: 0.12, slant: -0.65, up: 0.4, open: 0.42 + 0.1 * sin(time * 3), tongue: 0.9, roll: 0.14 * sin(time * 2.4), outL: 0.08, outR: 0.08, bendL: 0.1, bendR: 0.1, step: 0.1 * sin(time * 2.4) }); break;
    case "carried": case "flying": Object.assign(o, { cool: 0, swirl: 1, lid: 0, slant: -0.6, up: 0.6, open: 0.8 + 0.15 * odd, tongue: 0.9, step: 0.5 * odd, outL: 0.1, outR: 0.1, bendL: 0.1, bendR: 0.1 }); break;
    // Sorry. He looks up with large eyes, a present that nobody has unwrapped.
    case "jailed": Object.assign(o, { cool: 0, slant: -0.75, up: 0.3, lid: 0.12, gy: 0.45, gx: 0.6 * sin(time * 1.1), pupil: 1.2, open: 0.18, wide: 0.7, outL: 0.05, outR: 0.05, bendL: 0.1, bendR: 0.1, squash: 0.04 + 0.02 * sin(time * 2) }); break;
  }
  return o;
}

export function createDough(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "dough"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him); const now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], A = new Matrix4(), B = new Matrix4(), R = new Matrix4();
  let body: Mesh | null = null, part: Matrix4[] = [], coat: Vector2 | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, wheel = 0, fired = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false, bow = 0;
  const once = (bit: number) => (!(fired & bit) ? ((fired |= bit), true) : false);
  function crumbs(b: Boss, k: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1));
    if (b.act === "hurt" && once(1)) bits.burst(1, x, 1.9, z, n(16), 5, 5.5, 0.15, 1.3, 7);
    if (b.act === "shake" && k > 0.3 && once(2)) { bits.burst(1, x, 1.8, z, n(22), 6.5, 5, 0.13, 1.3, 7); if (b.x.lost || b.x.show) bits.burst(0, x, 1.8, z, n(9), 5, 4, 0.15, 1.6, 1); }
    if ((b.act === "roll" || b.act === "dash" || b.act === "rev") && once(1 << (2 + (Math.floor(b.t * 12) % 26)))) bits.throw(0, x, 0.12, z, sin(b.t * 90) * 1.6 - sin(b.heading) * 2.5, 2.2, cos(b.t * 70) * 1.6 + cos(b.heading) * 2.5, 0.09, 0.6, 7);
    if (b.act === "refuse" && once(4)) bits.burst(1, x, 3, z, n(14), 5, 3, 0.13, 1.1, 7); if ((b.act === "bonk" || (b.act === "tumble" && k > 0.1)) && once(8)) bits.burst(0, x, 0.4, z, n(9), 4, 2.5, 0.12, 0.9, 1);
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; body = new Mesh(buildDon(low), stuff({ parts: PARTS, coat: true, figure: true })); const u = (body.material as ShaderMaterial).uniforms; part = u.uPart.value as Matrix4[]; coat = u.uCoat.value as Vector2; body.frustumCulled = false; body.name = "dough"; him.add(body); bits = new Bits(low ? 24 : 42, [PINK, ...SPRINKLES], false, 0.4); root.add(bits.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits || !coat) return; bits.frame(dt); him.visible = !!b && b.id === "dough"; if (!b || b.id !== "dough") { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { [x, y, z] = b.pos; dx = dy = dz = 0; yaw = Math.PI - b.heading; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; [x, y, z] = b.pos; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      // What sticks to him comes slowly and goes at once.
      coat.x = b.x.glaze ? (first ? 1 : Math.min(1, coat.x + dt / 0.9)) : Math.max(0, coat.x - dt / 0.3); coat.y = b.x.sprinkle ? (first ? 1 : Math.min(1, coat.y + dt / 0.9)) : Math.max(0, coat.y - dt / 0.25); bow = b.x.bow ? Math.min(1, first ? 1 : bow + dt / 0.35) : Math.max(0, bow - dt / 0.2); if (b.act === "hurt" && b.stage < 3) bow = Math.max(0, bow - dt / 0.12);
      const caught = b.act === "jailed", size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null, p = now, rolls = WHEELS.has(b.act) || (b.act === "out" && !b.x.bow) || (b.act === "enter" && k < 0.86) || b.act === "rev", inside = b.act === "coat" || b.act === "refuse" || b.act === "pack";
      // As a wheel he shows his side to the way, else his face to the hero, and in a machine to the player.
      const aim = rolls ? edge(Math.PI - b.heading) : inside ? 0 : Math.PI - b.heading, side = sin(aim) * sin(Math.PI - b.heading + Math.PI / 2) + cos(aim) * cos(Math.PI - b.heading + Math.PI / 2) > 0 ? 1 : -1; yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-(rolls ? 26 : 9) * dt));
      const pace = b.act === "rev" ? 9 + 12 * k : Math.hypot(dx, dz) / STEP; if (rolls) wheel += side * (pace / WHEEL) * dt; else { const goal = Math.round(wheel / TAU) * TAU; wheel += (goal - wheel) * (1 - Math.exp(-14 * dt)); }
      let hop = 0, whirl = 0; if (b.act === "hurt") { hop = 0.8 * Math.abs(sin(k * Math.PI * 2)) * (1 - k); whirl = TAU * soft((k - 0.6) / 0.4); } else if (b.act === "whirl") whirl = TAU * 4 * (1 - (1 - k) ** 2); else if (b.act === "out" && b.x.bow) whirl = TAU * soft(k); else if (b.act === "stand") hop = 0.05 * Math.abs(sin(time * 4.2)); else if (b.act === "pack") hop = -0.25;
      const sq = clamp(1 - p.squash, 0.6, 1.25), shiver = p.shake * 0.022 * sin(time * 71), tuck = p.tuck, lying = p.nose > 0.5 ? (p.nose / 1.35) * 1.15 : 0, sit = -0.39 * tuck * size - lying * size;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.6 * size, size, time);
      else if (b.act === "flying") { spun += 11 * dt; place(rows, px, py + 0.9 * size, pz, yaw + spun, -0.5, 0.4, size, size, size); }
      else if (caught) { const n = jail, nx = sin(n.turn), nz = -cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn + 0.12, 0, 0, size, size, size); }
      else { spun = 0; place(rows, px + shiver, py + hop + sit, pz, yaw + whirl, 0, p.roll, size / Math.sqrt(sq), size * sq, size / Math.sqrt(sq)); }
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; crumbs(b, k);
      // Everything hangs on the middle of the hole, and turns round it. Rolling is smooth, his face moves 12 times a second.
      R.copy(spot(0, MID, 0, 0, 1, p.nose)).multiply(A.makeRotationZ(wheel)); const on = (m: Matrix4) => m.premultiply(R); part[BODY].copy(R);
      if (tick !== beat || fresh) { beat = tick; const goal = want(b, time, tick), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 0.5; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon; }
      const open = clamp(p.open, 0.12, 1.3), high = 0.22 + 0.9 * open; on(part[MOUTH].copy(spot(LIPS[0], LIPS[1], LIPS[2], 0, [p.wide * (1.05 - 0.12 * open), high, 1], 0.06))); on(part[TEETH].copy(spot(0, LIPS[1] + 0.17 * high, LIPS[2], 0, [p.wide * 0.95, clamp(0.4 + open * 0.7, 0.4, 1), 1]))); on(part[TONGUE].copy(spot(0.04 * sin(time * 6) * p.tongue, LIPS[1] - 0.13 * high - 0.06 * p.tongue, LIPS[2] + 0.02 + 0.06 * p.tongue, 0, [p.wide, 0.4 + 0.9 * open, 1 + 0.6 * p.tongue], 0.3 * p.tongue)));
      for (const i of [0, 1]) {
        const [ex, ey, ez] = EYES[i], s = i ? -1 : 1, a = time * 7 + i * 2, gx = p.swirl ? 0.5 * cos(a) : p.gx * 0.5, gy = p.swirl ? 0.5 * sin(a) : p.gy * 0.42, q = 0.55 + 0.45 * p.pupil;
        on(part[PUPIL + i].copy(spot(ex, ey, ez, gx - s * 0.12, 1, -gy)).multiply(A.makeScale(q, q, 1))); on(part[SHUT + i].copy(spot(0, 0, 0, 0, 1, -1.35 + 2.7 * p.lid)).premultiply(A.makeRotationZ(s * p.slant * 0.5)).premultiply(A.makeTranslation(ex, ey, ez))); on(part[BROW + i].copy(spot(ex, ey + 0.39 + 0.13 * p.up - 0.05 * p.lid, ez + 0.10, 0, 1, 0, s * p.slant * 0.7)));
        const [sx, sy, sz] = SHOULDER[i], out = i ? p.outR : p.outL, fore = i ? p.foreR : p.foreL, bend = i ? p.bendR : p.bendL, small = Math.max(0.001, 1 - tuck); A.copy(spot(sx * (1 - 0.25 * tuck), sy, sz, 0, small, 0, s * out)).multiply(B.makeRotationX(-fore)); part[ARM + i].copy(A).premultiply(R); A.multiply(B.makeTranslation(0, -UPPER_ARM, 0)).multiply(B.makeRotationZ(-s * bend)); part[FORE + i].copy(A).premultiply(R); part[HAND + i].copy(A).multiply(B.makeTranslation(0, -FORE_ARM, 0)).premultiply(R);
        const [hx, hy, hz] = HIP[i], swing = s * p.step; on(part[LEG + i].copy(spot(hx + s * p.legs * 0.4, hy + 0.12 * Math.max(0, swing) + 0.2 * tuck, hz, 0, [small, small * (1 + p.squash * 0), small], -swing, s * p.legs)));
      }
      const lost = b.x.lost ?? 0, flown = (n: number) => (lost < n ? -1 : lost === n && b.act === "hurt" ? b.t : 9), cap = flown(1), glasses = flown(2);
      if (cap > 1.25) part[CAP].makeScale(0, 0, 0); else if (cap >= 0) part[CAP].copy(spot(-cap * 2.2, MID + TOP[1] + 4.2 * cap - 3.8 * cap * cap, cap * 1.2, cap * 7, 1, cap * 5)); else on(part[CAP].copy(spot(TOP[0] + 0.10, TOP[1] + 0.02, TOP[2] - 0.17, 0, 1, 0, -0.10)));
      if (glasses > 1.25) part[SHADES].makeScale(0, 0, 0); else if (glasses >= 0) part[SHADES].copy(spot(glasses * 2.4, MID + 0.8 + 3.6 * glasses - 3.8 * glasses * glasses, 0.8 + 1.4 * glasses, glasses * 9, 1, glasses * 7)); else on(part[SHADES].copy(spot(0, 1.13 - 0.31 * p.cool, 0.50 + 0.16 * p.cool, 0, 1, -0.75 * (1 - p.cool))));
      const tie = bow < 0.001 ? 0 : 1 + 0.35 * sin(bow * Math.PI) - (1 - bow); on(part[RIBBON].copy(spot(0, -0.10, 0, 0, [Math.max(0, tie), bow < 0.001 ? 0 : 1, Math.max(0, tie)]))); on(part[BOW].copy(spot(0, -0.06, 0.66, 0, Math.max(0, tie) * (1.15 + 0.03 * sin(time * 7)), 0, 0.06 * sin(time * 5))));
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } bits?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; coat = null; act = ""; },
  };
}
