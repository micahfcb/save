/**
 * Madame Glitz, the mirror ball who has to dance in every light. What her acts mean is written in sim/bosses/glitz.ts.
 * Three draw calls: she, the mirror ball that falls, and the sparkle that flies. Her shape: glitz/shape.ts. Her moods: glitz/pose.ts. The light itself belongs to the world (worlds/glitterhall/spot.ts).
 */
import { type DataTexture, Euler, Group, Matrix4, Mesh, Quaternion, type ShaderMaterial, Vector3, Vector4 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { shadeUnder } from "../kit.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { glam, glamSurface, STUFF, vec } from "../worlds/glitterhall/glam.ts";
import { CALM, want, type Pose } from "./glitz/pose.ts";
import { bomb, BONE, BONES, DOTS, EYES, glitz, MID } from "./glitz/shape.ts";
import { Bits } from "./word/bits.ts";

const SMALL = 0.5, TALL = 2.7, STEP = 1 / 60, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** In jail: how far behind the door she stands, how far beside its middle, how high, and how large she is. */
const JAIL = { in: 1.5, side: -0.95, up: 0.6, size: 0.9 };
const SNAP = new Set(["hurt", "leap", "point"]), HARD = new Set<string>(["dizzy"]), BALD = new Set(["dizzy", "carried", "flying", "jailed"]);
bossSize.glitz = { shade: 1.2, high: 3.7, wide: 1.2 };
export const view: BossView = { stage: { at: [0, 1.9, -4.6], headings: [0, 0.3, -0.3], keep: [[0, 0, -5], [1.2, 0, -4]], climb: 0.1, fit: [9, 7.6], go: 0.9, back: 0.8, until: 4.9 },
  // While they dance the picture stands still and shows the whole light with the two in it, so that the stick keeps its direction. On a wide screen it stands a bit to the left, away from the buttons.
  sheet(b, _hero, upright) {
    if (b.x.demo || !(b.act === "dance" || b.act === "strike" || b.act === "point" || b.act === "leap" || b.act === "twirl")) return null;
    const p = b.parts?.[b.x.cur]?.pos ?? b.pos; return { turn: 0, back: upright ? 9 : 2.6, climb: upright ? 0.3 : 0.2, at: [p[0] + (upright ? 0 : 2), p[2]], lean: 0.6, most: 5 };
  } };

const v3 = (p: readonly number[]) => `vec3(${p.map((x) => x.toFixed(3)).join(", ")})`;
const HEAD = "uniform vec4 uEye, uLook, uSkirt; varying float vFree;";
/** The tutu: uSkirt x: how far it is up, y: how it ripples. Each layer a bit later than the one below. */
const MAIN = `vFree = aHow.z; if (int(aHow.y + .5) == ${STUFF.tulle} && aHow.z > .5) { float q = length(p.xz), a = atan(p.x, p.z), out1 = smoothstep(.75, 1.75, q), hi = clamp(uSkirt.x - .05 * (aHow.z - 1.), -.4, 1.); p.y += out1 * uSkirt.y * .11 * sin(a * 6. + uTime * 9. + aHow.z) + sin(hi * 1.45) * max(q - .82, 0.) * 1.15; float r = mix(q, .82 + max(q - .82, 0.) * cos(hi * 1.45), step(.82, q)); p.xz *= r / max(q, .001); n = normalize(n + vec3(-sin(a), 0., -cos(a)) * hi * out1 * 1.6); }`;
/** uEye: gaze x, y, lid, pupil. uLook: dizzy, blush, bald. */
const SURFACE = /* glsl */ `
  if (kind == ${STUFF.tiles}) {
    // Her face is powdered: no tiles there.
    vec3 q = vR - ${v3(MID)}; float f = 1. - smoothstep(.80, 1.02, length(vec2(q.x * .92, (q.y - .02) * 1.12)) + step(q.z, 0.) * 9.); vec3 m1 = normalize(vN); n = normalize(mix(n, m1, f)); vec3 powder = ${vec("#ff94bf")}; float cheek = max(1. - distance(q, vec3(.60, -.10, .74)) / .27, 1. - distance(q, vec3(-.60, -.10, .74)) / .27); powder = mix(powder, ${vec("#ff3f7e")}, smoothstep(0., .9, cheek) * (.35 + .5 * uLook.y)); col = mix(col, powder, f); metal *= 1. - f; wet = mix(wet, .55, f); tight = mix(tight, 16., f);
  }
  else if (kind == ${STUFF.own}) {
    // Dots: large ones on the bloomers, small ones on the bow.
    vec3 q = vR; vec2 u = int(vFree + .5) == ${DOTS} ? vec2(atan(q.x, q.z) / .36, (q.y - .5) / .24) : (q.xy + q.zz * vec2(.4, 0.)) / .125; float k = floor(u.y); vec2 d = vec2(fract(u.x + .5 * mod(k, 2.)) - .5, fract(u.y) - .5); float w = fwidth(u.y) + .01; col = mix(col, two, 1. - smoothstep(.27 - w, .27 + w, length(d))); sheen = .3; wet = .3;
  }
  else if (kind == ${STUFF.tulle} && vFree > .5) { float q = length(vR.xz), rim = 1.86 - .16 * vFree - .16; float a = atan(vR.x, vR.z), fold = sin(a * 40. + vFree); col *= .93 + .10 * fold * smoothstep(.8, 1.3, q); glow += col * .10; vec2 u = vec2(a * 11., q * 5.) ; vec2 c = floor(u); vec2 h = hash2(c + vFree * 9.); float dot1 = 1. - smoothstep(.10, .22, length(u - c - .3 - .4 * h)); glow += vec3(.9, .6, .62) * dot1 * step(.45, h.y) * (.35 + .25 * sin(uTime * 1.2 + h.x * 6.3)) * smoothstep(.9, 1.2, q); }
  else if (kind == ${STUFF.mouth}) wet = .3;
  else if (kind == ${STUFF.eye}) {
    bool left = vFree < .5; vec3 q = normalize((vR - (left ? ${v3(EYES[0])} : ${v3(EYES[1])})) / vec3(1., 1.18, .72)); float w = fwidth(q.x) + .004; vec2 at2 = q.xy - vec2(uEye.x * .34 + (left ? -.07 : .07), uEye.y * .32 - .02); float far2 = length(at2) / max(uEye.w, .3) + step(q.z, 0.) * 9.; col = vec3(.98, .96, .95);
    if (uLook.x > .5) { float a = atan(at2.y, at2.x), sp = fract((a * (left ? 1. : -1.)) / 6.2832 - length(at2) * 2.3 + uTime * .9); col = mix(col, vec3(.42, .06, .34), step(length(at2), .93) * smoothstep(.5 - w * 3., .5 + w * 3., abs(sp - .5) * 2.) * step(0., q.z)); }
    else { col = mix(col, mix(vec3(.30, .10, .62), vec3(.52, .30, .95), smoothstep(.2, -.5, at2.y)), 1. - smoothstep(.60 - w, .60 + w, far2)); col = mix(col, vec3(.03, .01, .05), 1. - smoothstep(.40 - w, .40 + w, far2)); glow += vec3(1.) * ((1. - smoothstep(.15 - w, .15 + w, length(at2 - vec2(-.18, .22)))) + .7 * (1. - smoothstep(.07 - w, .07 + w, length(at2 - vec2(.20, -.18))))) * step(0., q.z); }
    float lid = mix(1.08, -.95, uEye.z); if (q.y > lid) { col = mix(two, ${vec("#ffd0ee")}, .35 * smoothstep(.2, .0, q.y - lid)); glow = vec3(0.); wet = .8; } else { col *= 1. - .4 * smoothstep(.12, 0., lid - q.y); col = mix(col, vec3(.05, .01, .06), smoothstep(.06, .0, lid - q.y) * .9); wet = 1.2; } tight = 60.;
  }`;

export function createGlitz(): ScenePart {
  const root = new Group(), her = new Group(); root.name = "glitz"; root.matrixAutoUpdate = her.matrixAutoUpdate = false; root.add(her);
  const bones = BONES.map(() => new Matrix4()), eye = new Vector4(0, 0, 0, 1), looks = new Vector4(), skirt = new Vector4(), now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], names = Object.keys(CALM) as (keyof Pose)[];
  const turnOf = new Euler(0, 0, 0, "YXZ"), q = new Quaternion(), move = new Vector3(), size3 = new Vector3(), one = new Matrix4(), back = BONES.map((b) => new Matrix4().makeTranslation(-b.at[0], -b.at[1], -b.at[2])), flat = BONES.map(() => new Matrix4());
  let body: Mesh | null = null, ball: Mesh | null = null, surface: DataTexture | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", yaw = 0, liftedYaw = 0, spun = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, pace = 0, low = false, fired = 0, drops = 0, tick = 0, wig = 1, bow = 1, broke = false;
  /** Turns bone i, moves it and sizes it around the place where it sits. Bones come after the one that carries them. */
  function set(i: number, pitch = 0, yawOf = 0, tip = 0, px = 0, py = 0, pz = 0, sx = 1, sy = sx, sz = sx): void {
    const b = BONES[i], up = b.up >= 0 ? BONES[b.up].at : null; turnOf.set(pitch, yawOf, tip); one.compose(move.set(b.at[0] - (up?.[0] ?? 0) + px, b.at[1] - (up?.[1] ?? 0) + py, b.at[2] - (up?.[2] ?? 0) + pz), q.setFromEuler(turnOf), size3.set(sx, sy, sz));
    if (up) flat[i].multiplyMatrices(flat[b.up], one); else flat[i].copy(one); bones[i].multiplyMatrices(flat[i], back[i]);
  }
  function solve(b: Boss, p: Pose): void {
    const B = BONE, wide = 1 + p.fat - (p.tall - 1) * 0.45, toe = 0.10 * p.toe; set(B.all, 0, 0, 0, 0, toe, 0);
    set(B.body, p.bow, 0, p.sway, 0, 0, 0, wide, p.tall, wide); set(B.skirt, 0, 0, 0); set(B.jaw, 0, 0, 0, 0, -0.02 * p.jaw, 0, 1 - 0.12 * p.jaw, 0.35 + 1.0 * p.jaw, 1); set(B.lashL, p.lid * 0.9); set(B.lashR, p.lid * 0.9); set(B.browL, 0, 0, p.cross * 0.6, 0, p.brow * 0.10, 0.02); set(B.browR, 0, 0, -p.cross * 0.6, 0, p.brow * 0.10, 0.02);
    set(B.armL, -p.armL, 0, p.outL); set(B.foreL, -p.foreL, 0, p.outL > 2 ? p.inL : -p.inL * 0.6); set(B.armR, -p.armR, 0, -p.outR); set(B.foreR, -p.foreR, 0, p.outR > 2 ? -p.inR : p.inR * 0.6);
    set(B.legL, -p.legL, 0, p.sideL); set(B.footL, p.toe * 0.85 + p.legL * 0.3); set(B.legR, -p.legR, 0, -p.sideR); set(B.footR, p.toe * 0.85 + p.legR * 0.3);
    // What flies off her: the bow after the second kick, the wig after the third one.
    const t = b.t, off = b.act === "hurt" ? clamp((t - 0.08) / 1.15) : 0, fly = Math.sin(off * Math.PI * 0.8), hurt = b.act === "hurt", gone = (on: number) => Math.max(0.001, on);
    if (hurt && b.stage === 2) set(B.bow, off * 9, off * 7, 0, 2.6 * off, 2.6 * fly, 0.6 * off, gone(1.3 * (1 - soft((off - 0.8) * 5)))); else set(B.bow, 0, 0, 0.06 * Math.sin(tick * 3), 0, 0, 0, gone(bow));
    if (hurt && b.stage === 3) set(B.wig, 0.5 * Math.sin(off * 9), off * 12, 0.4 * Math.sin(off * 7), 0.8 * off, 2.7 * fly + 0.4 * off, -0.9 * off, gone(1 - soft((off - 0.88) * 8))); else set(B.wig, p.wig * 0.35 - 0.04, 0, p.wigSide * 0.45, 0, 0.03 * Math.abs(p.wigSide), 0, gone(wig));
    set(B.top, p.wig * 0.9, 0, p.wigSide * 0.9); set(B.curlL, -p.curl * 0.3, 0, 0.35 * Math.abs(p.curl) + 0.25 * p.curl); set(B.curlR, -p.curl * 0.3, 0, -0.35 * Math.abs(p.curl) + 0.25 * p.curl); const hair = gone(1 - wig); set(B.hair, 0.25 * Math.sin(tick * 5), 0, 0.35 * Math.sin(tick * 4.1), 0, 0, 0, hair);
  }
  /** Sparkle when she leaps, twirls and is kicked. */
  function sparks(b: Boss, k: number, dt: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1)), once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false;
    if (b.act === "hurt" && once(1, true)) bits.burst(0, x, 1.6, z, n(22), 4.6, 5, 0.11, 1.1, 5);
    if (b.act === "leap" && once(1, true)) bits.burst(0, x, 0.4, z, n(10), 2.6, 3, 0.09, 0.8, 5);
    if (b.act === "twirl" || b.act === "leap") { drops += dt * (low ? 16 : 30) * (0.4 + k); for (; drops > 1; drops--) { const a = tick * 9 + drops * 2.4, r = b.act === "twirl" ? 1.9 : 0.9; bits.throw(0, x + Math.sin(a) * r, 0.7 + (drops % 1) + y, z + Math.cos(a) * r, Math.sin(a) * 2.2, 2.6, Math.cos(a) * 2.2, 0.085, 0.9, Math.floor(tick * 31) % 5); } }
  }
  function falling(b: Boss, time: number): void {
    if (!ball || !bits) return; const p = b.parts?.[2]; ball.visible = !!p && (p.act === "hangs" || p.act === "falls"); if (!p) return; const [px, , pz] = p.pos;
    if (p.act === "hangs") { const down = 7.4 - 0.6 * soft(p.t / 0.5) + 3 * (1 - soft(p.t / 0.4)); ball.position.set(px + 0.18 * Math.sin(time * 2.6), down, pz); ball.rotation.set(0.05 * Math.sin(time * 2.6), time * 0.7, 0); shadeUnder([px, 0, pz], 1.1, 0.5); broke = false; }
    else if (p.act === "falls") { const k = clamp(p.t / Math.max(0.01, p.dur)); ball.position.set(px, 6.8 - 5.9 * k * k, pz); shadeUnder([px, 0, pz], 1.1, 0.9); }
    else if (p.act === "lies" && !broke) { broke = true; bits.burst(0, px, 0.7, pz, low ? 16 : 30, 5, 5, 0.12, 1.1, 5); }
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; wig = bow = 1; if (body) return; low = tier === "low"; surface = glamSurface(low ? 2 : 6); const m = glam(surface, { name: "glitz", near: true, bones: BONES.length, uniforms: { uBone: { value: bones }, uEye: { value: eye }, uLook: { value: looks }, uSkirt: { value: skirt } }, head: HEAD, headF: HEAD, main: MAIN, surface: SURFACE, tile: 1.2, grain: 0.12 });
      body = new Mesh(glitz(low), m); body.name = "glitz"; body.frustumCulled = false; her.add(body); ball = new Mesh(bomb(low), glam(surface, { name: "falling ball", see: false })); ball.name = "falling ball"; ball.frustumCulled = false; bits = new Bits(low ? 40 : 80, ["#ff7ab8", "#ffd36a", "#ffffff", "#ffb6d8", "#c79bff"], false, 0.9); root.add(ball, bits.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits || !ball) return; bits.frame(dt); her.visible = !!b && b.id === "glitz"; if (!b || b.id !== "glitz") { act = ""; ball.visible = false; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time; tick = time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.hypot(dx, dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = drops = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-(b.act === "twirl" ? 40 : 11) * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0; pace += (Math.hypot(dx, dz) / STEP - pace) * (1 - Math.exp(-dt * 8));
      const bare = BALD.has(b.act), hurt = b.act === "hurt", wigOn = bare ? 0 : 1, bowOn = bare || b.stage > 2 ? 0 : 1; if (hurt && b.stage === 3) wig = b.t > 0.1 ? 0 : 1; else wig += (wigOn - wig) * (first || bare ? 1 : 1 - Math.exp(-dt * 9)); if (hurt && b.stage === 2) bow = 0; else bow += (bowOn - bow) * (first ? 1 : 1 - Math.exp(-dt * 9));
      const goal = want(b, time, pace), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 1 - Math.exp(-dt * 18); for (const n of names) now[n] = HARD.has(n) ? goal[n] : now[n] + (n === "turn" ? turn(goal[n] - now[n]) : goal[n] - now[n]) * soon;
      const caught = b.act === "jailed", size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.5 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.3, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py + Math.max(-0.4, now.up), pz, yaw + now.turn, now.lean, now.tip, size, size, size);
      const r = rows; her.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); her.matrixWorldNeedsUpdate = true; solve(b, now); sparks(b, k, dt); falling(b, time);
      eye.set(now.gx, now.gy, now.lid, now.pupil); looks.set(now.dizzy, now.blush, 0, 0); skirt.set(now.skirt, now.wave, 0, 0);
    },
    clear() { if (body && ball) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); ball.geometry.dispose(); (ball.material as ShaderMaterial).dispose(); surface?.dispose(); } bits?.dispose(); her.clear(); root.clear(); root.add(her); body = ball = null; bits = null; act = ""; },
  };
}
