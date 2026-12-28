/**
 * Lacabaca, half cow and half bus, in carved basswood. What his acts mean is written in sim/bosses/lacabaca.ts.
 * Two draw calls: he, and the notes and scraps that fly around him. His shape: lacabaca/shape.ts. His moods: lacabaca/pose.ts.
 * The four drum pads belong to the world (worlds/songland/drums.ts).
 */
import { type DataTexture, Euler, Group, Matrix4, Mesh, Quaternion, type ShaderMaterial, Vector3, Vector4 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { fireSurface, glaze } from "../worlds/songland/glaze.ts";
import { KIND, WORDS } from "../worlds/songland/kiln.ts";
import { CALM, want, type Pose } from "./lacabaca/pose.ts";
import { BOARD, BONE, BONES, EYES, HORNS, lacabaca } from "./lacabaca/shape.ts";
import { Bits } from "./word/bits.ts";

const SMALL = 0.55, TALL = 3, STEP = 1 / 60, WHEEL = 0.36, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** In jail: how far behind the door he stands, how far beside its middle, how high (he looks over the panel of the door), and how large he is. */
const JAIL = { in: 1.4, side: -1.05, up: 0.8, size: 0.66 };
/** He jumps in over the jail: seconds until he lands, from how far behind, and how high. */
const COME = { time: 0.95, far: 15, high: 9.5 };
/** These begin with a jump. HARD: these follow their goal at once. */
const SNAP = new Set(["toot", "wrong", "leap", "drive"]), HARD = new Set<string>(["turn", "wag", "dizzy"]);
/** While there is a song, the camera holds still and shows all four pads, so that the stick keeps its direction too. */
const SONG = new Set(["hop", "sing", "listen", "rev", "drive", "leap", "wrong", "wake"]);
bossSize.lacabaca = { shade: 1.75, high: 4.25, wide: 1.9 };
export const view: BossView = {
  stage: { at: [0.22, 2.84, -3.68], headings: [0], keep: [[-5, 0, -3.2], [5, 0, -3.2]], climb: 0.2, fit: [18, 12.2], go: 1.1, back: 0.9, until: 5.6 },
  // While there is a song: all four pads, him and the hero in one picture. A hero who is far off moves it, and it gets wider.
  sheet(b, hero, upright) {
    if (b.x.demo || !SONG.has(b.act)) return null;
    const x = Math.max(0, Math.abs(hero.x) - 8) * Math.sign(hero.x), z = Math.max(0, hero.z - 7);
    return { turn: 0, back: (upright ? 32.5 : 15.6) + (Math.abs(x) + z) * 0.4, climb: upright ? .37 : .25, high: upright ? 1.46 : 2.33, at: [(upright ? 0 : 2.6) + x * 0.5, (upright ? 1.6 : 1.37) + z * 0.7], lean: 0.9, most: 11 };
  },
};

const v3 = (p: readonly number[]) => `vec3(${p.map((x) => x.toFixed(3)).join(", ")})`;
const HEAD = "uniform vec4 uEye, uLook; varying float vFree;";
/** Only the picture of the word that he sings stands on his board. */
const MAIN = `vFree = aHow.z; if (int(aHow.y + .5) == ${KIND.picture} && abs(aHow.z - (uLook.x < -.5 ? 4. : uLook.x)) > .5) p = ${v3(BOARD)};`;
/** uEye: gaze x, y, lid, pupil. uLook: word on the board, light of the lamps, dizzy, light of the board. */
const SURFACE = /* glsl */ `
  if (kind == ${KIND.eye}) {
    bool left = vFree < .5; vec3 q = normalize((vR - (left ? ${v3(EYES[0])} : ${v3(EYES[1])})) / vec3(1., 1.12, 1.)); float w = fwidth(q.x) + .004; vec2 at = q.xy - vec2(uEye.x * .34 + (left ? -.10 : .10), uEye.y * .3); float far = length(at) / max(uEye.w, .3) + step(q.z, 0.) * 9.; col = vec3(.97, .96, .92);
    if (uLook.z > .5) { float a = atan(at.y, at.x), s = fract((a * (left ? 1. : -1.)) / 6.2832 - length(at) * 2.3 + uTime * .9); col = mix(col, vec3(.09, .16, .50), step(length(at), .93) * smoothstep(.5 - w * 3., .5 + w * 3., abs(s - .5) * 2.) * step(0., q.z)); }
    else { col = mix(col, vec3(.10, .24, .66), 1. - smoothstep(.56 - w, .56 + w, far)); col = mix(col, vec3(.015, .02, .06), 1. - smoothstep(.40 - w, .40 + w, far)); glow += vec3(1.) * (1. - smoothstep(.14 - w, .14 + w, length(at - vec2(-.16, .20)))) * step(0., q.z); }
    float lid = mix(1.08, -.75, uEye.z), under = -1.06 + .32 * uEye.z; col *= 1. - .45 * (1. - smoothstep(0., .12, lid - q.y)); if (q.y > lid || q.y < under) { col = two * .92; glow = vec3(0.); }
  } else if (kind == ${KIND.mouth}) { col *= .55; wet = .4; }
  else if (kind == ${KIND.glow}) { bool lamp = vFree < 45.; glow = one * (lamp ? uLook.y * 2.2 : uLook.w * .55); if (!lamp) col = mix(col, vec3(1.), uLook.w * .4); }
  else if (kind == ${KIND.picture}) glow = one * uLook.w * .35;`;

export function createLacabaca(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "lacabaca"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him);
  const bones = BONES.map(() => new Matrix4()), eye = new Vector4(0, 0, 0, 1), board = new Vector4(-1, 0, 0, 0), now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], spin = [0, 0, 0, 0], legs = [0, 0, 0, 0];
  const turnOf = new Euler(0, 0, 0, "YXZ"), q = new Quaternion(), move = new Vector3(), size3 = new Vector3(), one = new Matrix4(), back = BONES.map((b) => new Matrix4().makeTranslation(-b.at[0], -b.at[1], -b.at[2])), flat = BONES.map(() => new Matrix4()), names = Object.keys(CALM) as (keyof Pose)[];
  let body: Mesh | null = null, surface: DataTexture | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", yaw = 0, liftedYaw = 0, spun = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, walk = 0, pace = 0, low = false, word = -1, fired = 0;
  /** Turns bone i, moves it and sizes it around the place where it sits. Bones come after the one that carries them. */
  function set(i: number, pitch = 0, yawOf = 0, tip = 0, px = 0, py = 0, pz = 0, sx = 1, sy = 1, sz = 1): void {
    const b = BONES[i], up = b.up >= 0 ? BONES[b.up].at : null; turnOf.set(pitch, yawOf, tip); one.compose(move.set(b.at[0] - (up?.[0] ?? 0) + px, b.at[1] - (up?.[1] ?? 0) + py, b.at[2] - (up?.[2] ?? 0) + pz), q.setFromEuler(turnOf), size3.set(sx, sy, sz));
    if (up) flat[i].multiplyMatrices(flat[b.up], one); else flat[i].copy(one); bones[i].multiplyMatrices(flat[i], back[i]);
  }
  function solve(b: Boss, p: Pose, time: number): void {
    const B = BONE, drop = p.low * 0.62, k = clamp(b.t / Math.max(0.01, b.dur)), wide = 1 / Math.sqrt(Math.max(0.4, p.tall)), big = 1 + 1.5 * p.big, frown = p.brow * 0.12 - Math.max(0, p.cross) * 0.08; set(B.all); set(B.body, -p.lean, 0, p.tip, 0, -drop, 0, wide, p.tall, wide);
    set(B.head, p.nod, p.shake, p.tilt, 0, 0.04 * p.stretch, 0.25 * p.stretch); set(B.jaw, p.jaw * 0.9, 0, 0, 0, -0.18 * p.jaw, 0); set(B.tongue, p.tongue * 0.55, p.wag * 0.3 * p.tongue, 0, 0, 0.01, 0.42 * p.tongue, 1, 1, 1 + 0.35 * p.tongue);
    set(B.earL, 0, -0.2, p.earL); set(B.earR, 0, 0.2 + 0.25 * p.big, -p.earR, 0, 0, 0, big, big * 1.25, big); set(B.browL, 0, 0, -p.cross * 0.7, 0, frown, 0.02); set(B.browR, 0, 0, p.cross * 0.7, 0, frown, 0.02);
    // The horns that are left swell when he sings. The one that is kicked off whirls away over his back.
    const gone = b.act === "toot" ? b.x.left : -1;
    for (let i = 0; i < 3; i++) {
      if (i === gone) { const s = 1 + 0.9 * Math.sin(clamp(k * 2.2) * Math.PI) - soft((k - 0.72) / 0.28); set(B.horn0 + i, k * 17, k * 5, k * 9, HORNS[i][0] * 4 * k, 5.6 * k - 3.2 * k * k, -4.6 * k, s, s, s); }
      else { const s = i < b.x.left ? 1 + 0.22 * p.horns * (0.7 + 0.3 * Math.sin(time * 26 + i)) : 0.001; set(B.horn0 + i, 0.1 * p.horns, 0, 0.05 * Math.sin(time * 26 + i) * p.horns, 0, 0, 0, s, s, s); }
    }
    legs[0] = p.legFL; legs[1] = p.legFR; legs[2] = p.legBL; legs[3] = p.legBR; for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1, front = i < 2 ? 1 : -1, short = 1 - p.low * 0.62; set(B.legFL + i, legs[i], 0, s * p.apart * 0.75, 0, -drop, front * p.apart * 0.15, 1, short, 1); set(B.wheelFL + i, spin[i], 0, 0, 0, 0, 0, 1, 1 / short, 1); }
    set(B.tail, p.tail * 0.5, p.tail * 0.6, 0); set(B.bell, p.bell * 0.5, 0, p.bell);
  }
  /** Notes when he sings, dust when he brakes, scraps when a horn flies. */
  function sparks(b: Boss, k: number): void {
    if (!bits) return; const sy = Math.sin(yaw), cy = Math.cos(yaw), n = (a: number) => Math.round(a * (low ? 0.6 : 1)), once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false, tone = b.act === "sing" ? b.x.tone : -1;
    if (tone >= 0 && tone !== word) for (let i = 0; i < n(7); i++) { const a = (i / 7 - 0.43) * 2.2; bits.throw(1, x + sy * 2.2, 1.9, z + cy * 2.2, (sy * Math.cos(a) + cy * Math.sin(a)) * 6, 3.4 + (i % 3), (cy * Math.cos(a) - sy * Math.sin(a)) * 6, 0.17, 1.2, tone); }
    word = tone;
    if (b.act === "enter" && once(1, b.t > COME.time)) bits.burst(1, x, 0.3, z, n(12), 5, 2.5, 0.2, 0.9, 4); if (b.act === "toot" && once(1, true)) bits.burst(1, x, 2.9, z, n(18), 5, 5, 0.2, 1.3, 4); if (b.act === "leap" && once(1, true)) bits.burst(1, x, 0.3, z, n(10), 5, 2, 0.18, 0.8, 4); if (b.act === "pack" && once(1, k > 0.4)) bits.burst(1, x, 1.5, z, n(20), 4, 4, 0.2, 1.3, 4);
    if (b.act === "rev" || b.act === "drive") for (let i = 0; i < 6; i++) if (once(1 << i, k > i / 6)) for (let j = -1; j < 2; j += 2) bits.throw(1, x - sy * 2.3 + cy * j * 0.5, 0.8, z - cy * 2.3 - sy * j * 0.5, -sy * 3 + (i % 3) - 1, 2.6, -cy * 3 + (i % 2) - 0.5, 0.17, 0.8, 4);
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; surface = fireSurface(low ? 2 : 6); const m = glaze(surface, { name: "lacabaca", bones: BONES.length, uniforms: { uBone: { value: bones }, uEye: { value: eye }, uLook: { value: board } }, head: HEAD, headF: HEAD, main: MAIN, surface: SURFACE, tile: 1.1 });
      body = new Mesh(lacabaca(low), m); body.name = "lacabaca"; body.frustumCulled = false; him.add(body); bits = new Bits(low ? 30 : 52, [...WORDS.map((w) => w.color), "#fff4d6"], true, 0.4); root.add(bits.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); him.visible = !!b && b.id === "lacabaca"; if (!b || b.id !== "lacabaca") { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.hypot(dx, dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-11 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      // In the rules he stands at his place from the first moment. In the picture he jumps there.
      const u = b.act === "enter" ? 1 - clamp(b.t / COME.time) : 0, come = COME.far * u, jump = 4 * COME.high * u * (1 - u), fast = u ? COME.far / COME.time : Math.hypot(dx, dz) / STEP; pace += (fast - pace) * (1 - Math.exp(-dt * 14)); walk += fast * dt; for (let i = 0; i < 4; i++) spin[i] = (spin[i] + (fast / WHEEL + (b.act === "rev" && i > 1 ? 34 * k : 0)) * dt) % (Math.PI * 2);
      const goal = want(b, time, walk, pace), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 1 - Math.exp(-dt * 20); if (b.act === "still" || b.act === "wrong") goal.gx = clamp(Math.sin(Math.atan2((b.x.tx ?? 0) - b.pos[0], (b.x.tz ?? 9) - b.pos[2]) - yaw) * 1.6, -1, 1); for (const n of names) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon;
      const caught = b.act === "jailed", size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.6 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.3, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else { const pop = size * (b.act === "pack" ? 1 + 0.1 * Math.sin(k * 25) * (1 - k) : 1); place(rows, px, py + now.up + jump, pz - come, yaw + now.turn, 0, 0, pop, pop, pop); }
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; solve(b, now, time); sparks(b, k);
      const shine = board.w + ((word >= 0 ? 1 : 0) - board.w) * (1 - Math.exp(-dt * 18)); eye.set(now.gx, now.gy, now.lid, now.pupil); board.set(word >= 0 ? word : shine > 0.05 ? board.x : -1, now.lamps, now.dizzy, shine);
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); surface?.dispose(); } bits?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; act = ""; },
  };
}
