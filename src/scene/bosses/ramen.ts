/**
 * Slurp, the giant bowl of noodle soup. What his acts mean is written in sim/bosses/ramen.ts.
 * Three draw calls at most: he, the soup that he slops, and the splashes. His shape: ramen/shape.ts. His moods: ramen/pose.ts.
 * The things that he wants, and the cloud over his head, belong to the world (worlds/noodlebar/pantry.ts).
 */
import { type DataTexture, Euler, Group, Matrix4, Mesh, Quaternion, type ShaderMaterial, Vector3, Vector4 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { lacquer, MADE, woodSurface } from "../worlds/noodlebar/lacquer.ts";
import { lampsOf } from "../worlds/noodlebar/light.ts";
import { CALM, want, type Pose } from "./ramen/pose.ts";
import { BONE, BONES, EYE_R, EYES, HIP, ramen, stream } from "./ramen/shape.ts";
import { Bits } from "./word/bits.ts";

const SMALL = 0.5, TALL = 3.1, STEP = 1 / 60, RIM = 3, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** The slosh ends so long after the soup has left: `TIME.sip + TIME.after` of the rules. */
const AFTER = 0.8;
/** In jail: how far behind the door he sits, how far beside its middle, how high, and how large he is. */
const JAIL = { in: 1.5, side: -1.05, up: 0.55, size: 0.66 };
/** He jumps in over the jail: seconds until he lands, from how far behind, and how high. */
const COME = { time: 0.95, far: 15, high: 9.5 };
/** These begin with a jump. HARD: these follow their goal at once. */
const SNAP = new Set(["hic", "happy", "mix"]), HARD = new Set<string>(["turn", "dizzy"]);
/** While the things lie there, the camera holds still and shows all of them, him, and the cloud over his head. */
const LAID = new Set(["order", "ask", "gulp", "yuck", "mix"]);
bossSize.ramen = { shade: 1.5, high: 3.9, wide: 1.4 };
export const view: BossView = {
  tall: true, wide: 0.8, slim: { back: 2.6, lean: 0.35 },
  // The show: he lands, thinks of an egg, and the partner kicks the egg into him and not the boot.
  stage: { at: [0.5, 2.6, -4.6], headings: [0, 0.3, -0.3], keep: [[-2.6, 0, -1.9], [2.6, 0, -1.9], [0, 0, -5]], climb: 0.14, fit: [11, 8.6], go: 1, back: 0.9, until: 5.2 },
  sheet(b, _hero, upright) {
    if (b.x.demo || !LAID.has(b.act)) return null; const turn = b.x.turn - Math.PI, aside = upright ? 0 : 1.6, near = upright ? 2.4 : 2.2;
    return { turn, back: upright ? 16.5 : 5.6, climb: upright ? 0.2 : 0.16, at: [b.pos[0] + Math.cos(turn) * aside - Math.sin(turn) * near, b.pos[2] + Math.sin(turn) * aside + Math.cos(turn) * near], lean: upright ? 0.8 : 0.72, most: 9 };
  },
};

const v3 = (p: readonly number[]) => `vec3(${p.map((x) => x.toFixed(3)).join(", ")})`;
/** uEye: gaze x, y, lid, pupil. uMood: dizzy. */
const SURFACE = /* glsl */ `
  if (kind == ${MADE.eye}) {
    bool left = vHow.z < .5; vec3 q = normalize((vR - (left ? ${v3(EYES[0])} : ${v3(EYES[1])})) / vec3(1., 1.1, .8)); float w = fwidth(q.x) + .004; vec2 at = q.xy - vec2(uEye.x * .34 + (left ? -.10 : .10), uEye.y * .3); float far = length(at) / max(uEye.w, .3) + step(q.z, 0.) * 9.; col = vec3(.98, .96, .92); wet = 1.6;
    if (uMood.x > .5) { float a = atan(at.y, at.x), s = fract((a * (left ? 1. : -1.)) / 6.2832 - length(at) * 2.3 + uTime * .9); col = mix(col, vec3(.42, .10, .06), step(length(at), .93) * smoothstep(.5 - w * 3., .5 + w * 3., abs(s - .5) * 2.) * step(0., q.z)); }
    else { col = mix(col, vec3(.42, .17, .05), 1. - smoothstep(.58 - w, .58 + w, far)); col = mix(col, vec3(.03, .01, .01), 1. - smoothstep(.42 - w, .42 + w, far)); glow += vec3(1.) * (1. - smoothstep(.14 - w, .14 + w, length(at - vec2(-.16, .20)))) * step(0., q.z); }
    float lid = mix(1.08, -.75, uEye.z), under = -1.06 + .32 * uEye.z; col *= 1. - .45 * smoothstep(-.12, 0., q.y - lid); if (q.y > lid || q.y < under) { col = two * .86; glow = vec3(0.); }
  } else if (kind == ${MADE.mouth}) { col *= .7; wet = .5; }`;
/** The stream runs in a bow from the rim to its goal. uJet: head and tail of it, 0 to 1, and how old the puddle is. */
const FLOW = /* glsl */ `
  vec3 a = uFrom.xyz, b = uGoal.xyz, way = b - a; vec2 on = normalize(way.xz + 1e-5), side = vec2(-on.y, on.x);
  if (aHow.z < .5) { float k = mix(uJet.y, uJet.x, p.y), r = (.16 + .30 * k) * smoothstep(0., .12, p.y) * (1. - .55 * smoothstep(.75, 1., p.y)) * step(.001, uJet.x - uJet.y); r *= 1. + .22 * sin(k * 21. - uTime * 31.); vec2 q = p.xz * r; p = a + way * k + vec3(0., 1.5 * sin(k * 3.1416), 0.) + vec3(side.x * q.x * 1.5, q.y, side.y * q.x * 1.5); n = normalize(vec3(side.x * n.x, n.z, side.y * n.x)); }
  else { float grow = uJet.z < 0. ? 0. : (1. - exp(-uJet.z * 9.)) * (1. - smoothstep(.9, 1.5, uJet.z)); float ang = atan(p.x, p.z); p.xz *= (1.15 + .14 * sin(ang * 5.) + .08 * sin(ang * 8. + 2.)) * grow; p.y = p.y * .7 + .02; p = vec3(b.x + side.x * p.x + on.x * p.z * 1.6, p.y * step(.01, grow) - 2. * step(grow, .01), b.z + side.y * p.x + on.y * p.z * 1.6); }`;

export function createRamen(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "ramen"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him);
  const bones = BONES.map(() => new Matrix4()), eye = new Vector4(0, 0, 0, 1), mood = new Vector4(), from = new Vector4(), goal = new Vector4(), jet = new Vector4(0, 0, -1, 0), now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0];
  const turnOf = new Euler(0, 0, 0, "YXZ"), q = new Quaternion(), move = new Vector3(), size3 = new Vector3(), one = new Matrix4(), back = BONES.map((b) => new Matrix4().makeTranslation(-b.at[0], -b.at[1], -b.at[2])), flat = BONES.map(() => new Matrix4()), names = Object.keys(CALM) as (keyof Pose)[];
  let body: Mesh | null = null, soup: Mesh | null = null, surface: DataTexture | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", yaw = 0, liftedYaw = 0, spun = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, walk = 0, pace = 0, low = false, fired = 0, puddle = 9, full = 0;
  /** Turns bone i, moves it and sizes it around the place where it sits. Bones come after the one that carries them. */
  function set(i: number, pitch = 0, yawOf = 0, tip = 0, px = 0, py = 0, pz = 0, sx = 1, sy = 1, sz = 1): void {
    const b = BONES[i], up = b.up >= 0 ? BONES[b.up].at : null; turnOf.set(pitch, yawOf, tip); one.compose(move.set(b.at[0] - (up?.[0] ?? 0) + px, b.at[1] - (up?.[1] ?? 0) + py, b.at[2] - (up?.[2] ?? 0) + pz), q.setFromEuler(turnOf), size3.set(sx, sy, sz));
    if (up) flat[i].multiplyMatrices(flat[b.up], one); else flat[i].copy(one); bones[i].multiplyMatrices(flat[i], back[i]);
  }
  function solve(p: Pose): void {
    const B = BONE, drop = p.sit * (HIP - 0.24), wide = (1 / Math.sqrt(Math.max(0.4, p.tall))) * (1 + p.fat + 0.05 * full); set(B.all); set(B.bowl, -p.lean, 0, p.tip, 0, -drop, 0, wide, p.tall, wide);
    set(B.mouth, 0, 0, 0, 0, -0.03 * p.mouth, 0, p.wide, Math.max(0.12, p.mouth), 1); set(B.browL, 0, 0, -p.browL + 0.05, 0, p.brow * 0.12 - Math.max(0, -p.browL) * 0.2, 0.02); set(B.browR, 0, 0, p.browR - 0.05, 0, p.brow * 0.12 - Math.max(0, -p.browR) * 0.2, 0.02);
    // Sitting, his legs lie before him.
    const flatLeg = -1.42 * p.sit; set(B.legL, p.legL + flatLeg, 0, p.apart, 0.1 * p.sit, -drop, 0.55 * p.sit); set(B.legR, p.legR + flatLeg, 0, -p.apart, -0.1 * p.sit, -drop, 0.55 * p.sit); set(B.footL, -p.legL - flatLeg * 0.18, 0, -p.apart); set(B.footR, -p.legR - flatLeg * 0.18, 0, p.apart);
    set(B.armL, p.armL, 0, p.outL); set(B.armR, p.armR, 0, -p.outR); set(B.spoon, p.spoon, 0, 0.6 * p.spoon);
    set(B.hairF, -0.6 * p.hair + p.lean * 0.5, 0, 0.5 * p.sway); set(B.hairL, 0.3 * p.sway, 0, 0.8 * p.hair + p.sway); set(B.hairR, -0.3 * p.sway, 0, -0.8 * p.hair + p.sway); set(B.hairB, 0.7 * p.hair + p.lean * 0.4, 0, p.sway); set(B.top, 0.08 * p.sway, 0, 0.1 * p.sway, 0, Math.abs(p.top) * 0.3, 0, 1, 1 + p.top, 1);
  }
  function sparks(b: Boss): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1)), once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false;
    if (b.act === "enter" && once(1, b.t > COME.time)) bits.burst(0, x, RIM, z, n(16), 4.5, 5, 0.16, 1.4, 2); if ((b.act === "gulp" || b.act === "yuck") && once(1, b.t > 0.6)) bits.burst(0, x, RIM, z, n(b.act === "gulp" ? 12 : 8), 3.4, 5.5, 0.15, 1.3, 2);
    if (b.act === "hic") for (let i = 0; i < 3; i++) if (once(1 << i, b.t * 3 > b.dur * (i + 0.12))) bits.burst(0, x, RIM, z, n(13), 4.4, 6, 0.18, 1.5, 2); if (b.act === "tip" && once(1, b.t > 0.7)) bits.burst(0, x, 1.7, z, n(20), 5.5, 4.5, 0.2, 1.8, 2); if (b.act === "happy" && once(1, true)) bits.burst(1, x, RIM + 0.6, z, n(12), 4, 5, 0.17, 1.3, 5);
  }
  /** The soup on its way. The rules say how far: x.jet. */
  function flow(b: Boss, dt: number): void {
    const j = b.act === "slosh" ? b.x.jet : 0, late = b.t - (b.dur - AFTER); if (j > 0) { const h = b.x.aimh, sx = Math.sin(h), sz = -Math.cos(h); from.set(x + sx * 1.4, RIM - 0.1, z + sz * 1.4, 0); goal.set(x + sx * b.x.far, 0.1, z + sz * b.x.far, 0); if (j >= 1) { if (puddle > 2) { puddle = 0; if (bits) bits.burst(0, goal.x, 0.3, goal.z, low ? 8 : 14, 4, 4, 0.18, 1.1, 2); } } else puddle = 9; }
    puddle += dt; jet.set(clamp(j), clamp((late - 0.18) / 0.42), puddle < 2 ? puddle : -1, 0); if (soup) soup.visible = j > 0 || puddle < 2;
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; puddle = 9; if (body) return; low = tier === "low"; surface = woodSurface(low ? 2 : 6); const lamps = lampsOf(world), shared = { uBone: { value: bones }, uEye: { value: eye }, uMood: { value: mood } }, head = "uniform vec4 uEye, uMood;";
      body = new Mesh(ramen(low), lacquer(surface, { name: "ramen", lamps, bones: BONES.length, uniforms: shared, headF: head, surface: SURFACE, lit: "out3 += col * .10;", tile: 1.6 })); body.name = "ramen"; body.frustumCulled = false; him.add(body);
      soup = new Mesh(stream(low), lacquer(surface, { name: "ramen soup", lamps, uniforms: { uFrom: { value: from }, uGoal: { value: goal }, uJet: { value: jet } }, head: "uniform vec4 uFrom, uGoal, uJet;", main: FLOW, lit: "out3 += col * .25;" })); soup.name = "soup"; soup.frustumCulled = false; bits = new Bits(low ? 34 : 60, ["#f0a13a", "#ffd97a", "#58bd4b", "#f5569a", "#fffdf6"], false, 0.6); root.add(soup, bits.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits || !soup) return; bits.frame(dt); him.visible = !!b && b.id === "ramen"; if (!b || b.id !== "ramen") { act = ""; soup.visible = false; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.hypot(dx, dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-11 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      // In the rules he stands at his place from the first moment. In the picture he jumps there.
      const u = b.act === "enter" ? 1 - clamp(b.t / COME.time) : 0, come = COME.far * u, jump = 4 * COME.high * u * (1 - u), fast = Math.hypot(dx, dz) / STEP; pace += (fast - pace) * (1 - Math.exp(-dt * 14)); walk += fast * dt; full += ((b.x.left < 3 ? 3 - b.x.left : 0) / 3 + (b.x.got ? 0.15 : 0) - full) * (1 - Math.exp(-dt * 6));
      const goalOf = want(b, time, walk, pace, b.dur - AFTER), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 1 - Math.exp(-dt * 18); if (b.act === "still") goalOf.gx = clamp(Math.sin(Math.atan2((b.x.tx ?? 0) - b.pos[0], (b.x.tz ?? 9) - b.pos[2]) - yaw) * 1.6, -1, 1); for (const n of names) now[n] = HARD.has(n) ? goalOf[n] : now[n] + (goalOf[n] - now[n]) * soon;
      const caught = b.act === "jailed", size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.5 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.3, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py + now.up + jump, pz - come, yaw + now.turn, 0, 0, size, size, size);
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; solve(now); sparks(b); flow(b, dt); eye.set(now.gx, now.gy, now.lid, now.pupil); mood.set(now.dizzy, soft(full), 0, 0);
    },
    clear() { for (const m of [body, soup]) if (m) { m.geometry.dispose(); (m.material as ShaderMaterial).dispose(); } surface?.dispose(); bits?.dispose(); him.clear(); root.clear(); root.add(him); body = soup = null; bits = null; act = ""; },
  };
}
