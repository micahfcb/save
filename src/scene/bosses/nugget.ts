/**
 * Sir Nugget, the crispy knight on his carrot horse. What his acts mean is written in sim/bosses/nugget.ts.
 * Two draw calls: he with his horse, and the crumbs that fly. His shape: nugget/shape.ts. His moods: nugget/pose.ts. The cups and the big crumbs belong to the world (worlds/lunchbox/cups.ts).
 */
import { type DataTexture, Euler, Group, Matrix4, Mesh, Quaternion, type ShaderMaterial, Vector3, Vector4 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { food, foodSurface, STUFF, vec } from "../worlds/lunchbox/food.ts";
import { CALM, want, type Pose } from "./nugget/pose.ts";
import { BONE, BONES, EYES, FEET, MID, nugget, PEA } from "./nugget/shape.ts";
import { Bits } from "./word/bits.ts";

const SMALL = 0.5, TALL = 3, STEP = 1 / 60, WHEEL = 0.44, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** In jail: how far behind the door he stands, how far beside its middle, how high, and how large he is. */
const JAIL = { in: 1.4, side: -1.05, up: 0.75, size: 0.72 };
const SNAP = new Set(["choo", "pop", "charge", "stuck"]), HARD = new Set<string>(["turn", "dizzy", "pea"]);
/** Without his horse. */
const FOOT = new Set(["bare", "pop", "dizzy", "carried", "flying", "jailed"]);
bossSize.nugget = { shade: 1.35, high: 3.5, wide: 1.2 };
export const view: BossView = { stage: { at: [-1.3, 1.7, -4], headings: [0], keep: [[-4.6, 0, -2.6], [-0.3, 0, -6.6]], climb: 0.1, fit: [15, 8.6], go: 0.8, back: 0.8, until: 4.75 } };

const v3 = (p: readonly number[]) => `vec3(${p.map((x) => x.toFixed(3)).join(", ")})`;
const HEAD = "uniform vec4 uEye, uLook; varying float vFree;";
/** The pea lies on the fork only while he loads it. */
const MAIN = `vFree = aHow.z; if (int(aHow.z + .5) == ${PEA} && uLook.w < .5) p = ${v3(BONES[BONE.tines].at)};`;
/** uEye: gaze x, y, lid, pupil. uLook: how much crust is gone, dizzy, blush, the pea. */
const SURFACE = /* glsl */ `
  if (kind == ${STUFF.shell}) {
    // His crust breaks off in patches. The first one is at his hip, where his underpants begin.
    vec3 q = vR * 2.3; float patchAt = .5 + .27 * sin(q.x * 1.6 + sin(q.y * 1.3 + 1.) * 1.3) + .23 * sin(q.y * 1.5 + sin(q.z * 1.7 + q.x) * 1.2 + 2.), hip = distance(vR * vec3(1., 1., .6), vec3(.66, 1.66, .24)); patchAt = clamp(patchAt, .32, 1.) * smoothstep(.14, .72, hip); float left = patchAt - uLook.x * 1.06 + (s.r - .5) * .10;
    if (uLook.x > .01 && left < 0.) discard; float rim = uLook.x > .01 ? 1. - smoothstep(.0, .07, left) : 0.; col = mix(col, ${vec("#fff0c4")}, rim * .8);
  } else if (kind == ${STUFF.skin}) { float cheek = max(1. - distance(vR, vec3(.56, 2.10, .52)) / .28, 1. - distance(vR, vec3(-.56, 2.10, .52)) / .28); col = mix(col, ${vec("#ff7f86")}, smoothstep(0., .8, cheek) * (.25 + .6 * uLook.z)); }
  else if (kind == ${STUFF.dots}) { float a = atan(vR.x, vR.z - ${MID[2].toFixed(2)}) * 1.05, row = (vR.y - 1.02) / .27, k = floor(row); vec2 d = vec2((fract(a / .42 + .5 * mod(k, 2.)) - .5) * .42 / .27, fract(row) - .5); float w = fwidth(d.y) + .01; col = mix(col, two, 1. - smoothstep(.26 - w, .26 + w, length(d))); wet = .1; }
  else if (kind == ${STUFF.mouth}) wet = .3;
  else if (kind == ${STUFF.eye}) {
    bool left = vFree < .5; vec3 q = normalize((vR - (left ? ${v3(EYES[0])} : ${v3(EYES[1])})) / vec3(1., 1.12, 1.)); float w = fwidth(q.x) + .004; vec2 at2 = q.xy - vec2(uEye.x * .36 + (left ? -.08 : .08), uEye.y * .34); float far2 = length(at2) / max(uEye.w, .3) + step(q.z, 0.) * 9.; col = vec3(.97, .96, .92);
    if (uLook.y > .5) { float a = atan(at2.y, at2.x), sp = fract((a * (left ? 1. : -1.)) / 6.2832 - length(at2) * 2.3 + uTime * .9); col = mix(col, vec3(.30, .13, .04), step(length(at2), .93) * smoothstep(.5 - w * 3., .5 + w * 3., abs(sp - .5) * 2.) * step(0., q.z)); }
    else { col = mix(col, vec3(.16, .42, .10), 1. - smoothstep(.54 - w, .54 + w, far2)); col = mix(col, vec3(.02, .02, .03), 1. - smoothstep(.38 - w, .38 + w, far2)); glow += vec3(1.) * (1. - smoothstep(.14 - w, .14 + w, length(at2 - vec2(-.16, .20)))) * step(0., q.z); }
    float lid = mix(1.08, -.95, uEye.z); if (q.y > lid) { col = two * .95; glow = vec3(0.); } else col *= 1. - .4 * smoothstep(.12, 0., lid - q.y); wet = 1.2; tight = 90.;
  }
  if (int(vFree + .5) == ${PEA} && uLook.w < .5) discard;`;

export function createNugget(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "nugget"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him);
  const bones = BONES.map(() => new Matrix4()), eye = new Vector4(0, 0, 0, 1), looks = new Vector4(), now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], names = Object.keys(CALM) as (keyof Pose)[];
  const turnOf = new Euler(0, 0, 0, "YXZ"), q = new Quaternion(), move = new Vector3(), size3 = new Vector3(), one = new Matrix4(), back = BONES.map((b) => new Matrix4().makeTranslation(-b.at[0], -b.at[1], -b.at[2])), flat = BONES.map(() => new Matrix4());
  let body: Mesh | null = null, surface: DataTexture | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", yaw = 0, liftedYaw = 0, spun = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, ride = 0, pace = 0, spin = 0, low = false, fired = 0, drops = 0;
  /** Turns bone i, moves it and sizes it around the place where it sits. Bones come after the one that carries them. */
  function set(i: number, pitch = 0, yawOf = 0, tip = 0, px = 0, py = 0, pz = 0, sx = 1, sy = 1, sz = 1): void {
    const b = BONES[i], up = b.up >= 0 ? BONES[b.up].at : null; turnOf.set(pitch, yawOf, tip); one.compose(move.set(b.at[0] - (up?.[0] ?? 0) + px, b.at[1] - (up?.[1] ?? 0) + py, b.at[2] - (up?.[2] ?? 0) + pz), q.setFromEuler(turnOf), size3.set(sx, sy, sz));
    if (up) flat[i].multiplyMatrices(flat[b.up], one); else flat[i].copy(one); bones[i].multiplyMatrices(flat[i], back[i]);
  }
  function solve(b: Boss, p: Pose, time: number): void {
    const B = BONE, wide = 1 + p.fat, high = p.tall * (1 - p.fat * 0.4), off = p.off, gone = FOOT.has(b.act) && b.act !== "bare" ? 0.001 : 1; set(B.all);
    // The horse rolls away backward and falls over when he has lost his crust, and is there again when he has a new one.
    set(B.cart, p.lean - p.rear, 0, off * 1.35, off * -1.5, off * 0.12, off * -1.0, gone, gone, gone); for (let i = 0; i < 4; i++) set(B.wheelFL + i, spin); set(B.neck, p.neck);
    set(B.body, p.bow - p.rear * 0.6, 0, p.sway, 0, -FEET * off * 0.36 + p.rear * 0.35, off * 0.15, wide, high, wide); set(B.jaw, p.jaw * 0.35, 0, 0, 0, -0.16 * p.jaw, 0); set(B.beard, 0, 0, p.beard * 0.35, 0, 0.03 * p.jaw + 0.06 * p.beard, 0, 1, 1 + 0.5 * p.beard, 1);
    set(B.armL, -p.armL, 0, p.outL); set(B.foreL, -p.foreL, 0, -p.inL); set(B.armR, -p.armR, 0, -p.outR); set(B.foreR, -p.foreR, 0, p.inR);
    // The fork keeps its own angle to the ground, whatever his arm does.
    const lance = Math.max(0.001, p.lance); set(B.fork, p.fork + p.armR + p.foreR, 0, 0, 0, 0, 0, lance, lance, lance); set(B.tines, p.bend);
    // On his feet his legs hang straight down.
    set(B.legL, p.legL * (off > 0.5 ? 0.6 : 1), 0, 0, -0.16 * off, 0.12 * off, 0); set(B.legR, p.legR * (off > 0.5 ? 0.6 : 1), 0, 0, 0.16 * off, 0.12 * off, 0);
    set(B.browL, 0, 0, p.cross * 0.6, 0, p.brow * 0.12, 0.02); set(B.browR, 0, 0, -p.cross * 0.6, 0, p.brow * 0.12, 0.02); set(B.helmet, -0.08, 0, p.helmet + 0.05, 0, 0.05 * Math.abs(p.helmet), 0); set(B.plume, p.plume, 0, 0.06 * Math.sin(time * 3));
  }
  /** Crumbs when he sneezes, breaks and rolls, dust when he brakes. */
  function sparks(b: Boss, k: number, dt: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1)), once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false, sy = Math.sin(yaw), cy = Math.cos(yaw);
    if (b.act === "choo" && once(1, true)) { bits.burst(0, x, 2.2, z, n(26), 5.5, 5, 0.13, 1.1, 3); for (let i = 0; i < n(10); i++) bits.throw(0, x + sy * 0.9, 1.9, z + cy * 0.9, sy * 8 + (i % 5) - 2, 1.5 + (i % 3), cy * 8 + (i % 4) - 1.5, 0.08, 0.7, 3); }
    if (b.act === "ride" && once(1, k > 0.78)) for (let i = 0; i < n(12); i++) bits.throw(0, x + sy, 0.2, z + cy, sy * 5 + (i % 5) - 2, 1.5 + (i % 3), cy * 5 + (i % 4) - 1.5, 0.09, 0.7, 3);
    if (b.act === "crumble") { drops += dt * (low ? 34 : 60) * (1 - Math.abs(k - 0.4)); for (; drops > 1; drops--) { const a = (time2 += 2.4), h = 1 + 2 * ((time2 * 0.37) % 1); bits.throw(0, x + Math.sin(a) * 0.95, h, z + Math.cos(a) * 0.8, Math.sin(a) * 2.2, 1.5, Math.cos(a) * 2.2, 0.12 + 0.12 * ((time2 * 0.61) % 1), 1.3, Math.floor(time2) % 3); } }
    if (b.act === "pop" && once(1, true)) bits.burst(0, x, 1.2, z, n(12), 4, 4, 0.12, 0.9, 4);
    if (b.act === "roll") { drops += dt * 26; for (; drops > 1; drops--) { const a = (time2 += 2.4); bits.throw(0, x + Math.sin(a) * 1.7, 0.2, z + Math.cos(a) * 1.7, -Math.sin(a) * 3, 3.4, -Math.cos(a) * 3, 0.12, 0.55, Math.floor(time2) % 3); } }
    if (b.act === "stuck" && once(1, true)) bits.burst(0, x + sy * 2.6, 0.2, z + cy * 2.6, n(9), 3, 3.6, 0.1, 0.8, 5);
    if (b.act === "aim" || b.act === "charge") { drops += dt * 24; for (; drops > 1; drops--) { time2 += 2.4; bits.throw(0, x - sy * 1.1 + cy * (time2 % 1 - 0.5), 0.15, z - cy * 1.1 - sy * (time2 % 1 - 0.5), -sy * 4, 1.6 + (time2 * 0.7) % 1.4, -cy * 4, 0.08, 0.6, 3 + Math.floor(time2) % 2); } }
  }
  let time2 = 0;
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; surface = foodSurface(low ? 2 : 6); const m = food(surface, { name: "nugget", near: true, bones: BONES.length, uniforms: { uBone: { value: bones }, uEye: { value: eye }, uLook: { value: looks } }, head: HEAD, headF: HEAD, main: MAIN, surface: SURFACE, tile: 1.35 });
      body = new Mesh(nugget(low), m); body.name = "nugget"; body.frustumCulled = false; him.add(body); bits = new Bits(low ? 40 : 80, ["#d98a35", "#f3bf66", "#b8691f", "#f7f1e2", "#8fb9e0"], false, 0.3); root.add(bits.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); him.visible = !!b && b.id === "nugget"; if (!b || b.id !== "nugget") { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.hypot(dx, dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = drops = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-11 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      const fast = FOOT.has(b.act) ? 0 : Math.hypot(dx, dz) / STEP; pace += (fast - pace) * (1 - Math.exp(-dt * 14)); ride += fast * dt; spin = (spin + (fast / WHEEL + (b.act === "aim" ? 26 * clamp(b.t * 2) : 0)) * dt) % (Math.PI * 2);
      const goal = want(b, time, ride, pace), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 1 - Math.exp(-dt * 18); for (const n of names) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon;
      const caught = b.act === "jailed", size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.5 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.3, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py + now.up, pz, yaw + now.turn, 0, now.tip, size, size, size);
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; solve(b, now, time); sparks(b, k, dt);
      eye.set(now.gx, now.gy, now.lid, now.pupil); looks.set(soft(b.x.gone ?? 0) * 0.35 + (b.x.gone ?? 0) * 0.65, now.dizzy, now.blush, now.pea);
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); surface?.dispose(); } bits?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; act = ""; },
  };
}
