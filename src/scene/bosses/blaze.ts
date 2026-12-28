/**
 * Little Blaze: a candle flame with a short temper and a helmet that is too large. His figure, his fire and his bones are in ../blaze, because the hero shares them. His acts and numbers are described in
 * sim/bosses/blaze.ts. The hose and the water belong to the place (worlds/firehouse/hoses.ts). Four draw calls: he, his twin, the blob of wax that he throws, and what flies: wax, sparks, steam.
 */
import { Group, Matrix4, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from "three";
import type { Boss, GameEvent, GameState, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { SPARK, STEAM, WAX, createDrops, type Drops } from "../blaze/drops.ts";
import { drawBlaze } from "../blaze/figure.ts";
import { blazeMaterial, blazeUniforms } from "../blaze/paint.ts";
import { calm, createRig, type Pose, toward } from "../blaze/rig.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { SHADE, look } from "../kit.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";

const STEP = 1 / 60, HELD = 1 / 12, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** In jail: how far behind the door, beside its middle, how high, how large. */
const JAIL = { in: 1.6, side: -0.9, up: 0.42, size: 0.75 };
/** He is drawn a little larger than he was built. */
const BIG = 1.12, TALL = 2.6, TWIN = 0.82;
/** How far the tip of a flame stays behind at this speed. */
const trail = (v: number) => clamp(-v * 0.075, -0.5, 0.5);
/** So long the pole lets him slide, and his ring of wax lies before the blob lands: see TIME and WAX in the rules. */
const SLIDE = 1.05, AFTER = 0.5;
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["carried", "flying", "enter", "wet"]);
bossSize.blaze = { shade: 0.95, high: 3.1, wide: 0.9 };
/** The show: he slides down the pole, the partner puts the hose on, the nozzle jumps into the hands of the hero, and the water puts him out. */
export const view: BossView = { tall: true, wide: 1, slim: { back: 2.6, lean: 0.35 }, stage: { at: [1.6, 1.7, -4.4], headings: [0.16, -0.10, 0.4, -0.35], keep: [[5, 0, -7], [0, 0, -3], [6.4, 4.2, -9.4]], climb: 0.03, fit: [13, 8.4], go: 1.1, back: 1.1, until: 5.8 } };

function want(b: Boss, act: string, time: number, tick: number, speed: number, soak: number): Pose {
  const o = calm(), t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = tick % 2 ? 1 : -1; o.high = 1 + 0.04 * sin(time * 5); if (tick % 41 < 2) o.lids = [0.95, 0.2];
  const hops = (rate: number, high: number) => { const a = (time * rate) % 1, h = sin(a * Math.PI); o.up = high * h; o.tall = a < 0.12 || a > 0.9 ? 0.86 : 1.04; o.high = 1 + 0.12 * (0.5 - h); o.hat[0] = 0.10 * Math.max(0, 0.6 - h); };
  switch (act) {
    // Down the pole with one arm around it, then "ha!".
    case "enter": if (t < SLIDE) { o.lean = -0.10; o.out = [2.5, 0.9]; o.bend = [0.5, 0.3]; o.high = 1.22; o.mouth = [0.21, 0.9, 0.17, 1]; o.lids = [0, 0]; o.slant = 0; o.hat[0] = 0.10; o.tip = 0.12; } else { o.tall = 0.84 + 0.16 * soft((t - SLIDE) * 4); o.out = [1.9, 1.9]; o.bend = [0.9, 0.9]; o.angry = 0.6; o.mouth = [0.22, 0.8, 0.12, 1]; } break;
    // He stands there with his fists at his sides, and looks for trouble.
    case "still": o.out = [1.0, 1.0]; o.bend = [1.7, 1.7]; o.tip = 0.05 * sin(time * 3.1); o.mouth = [0.19, 0.7 + 0.2 * sin(time * 2), 0.05, 1]; if (b.x.demo) { o.gaze = [0.4 * sin(time * 1.7), -0.1]; o.mouth = [0.2, 0.95, 0.10, 1]; } break;
    case "hop": hops(2.5, 0.42); o.lean = 0.12; o.angry = 0.4; o.front = [0.9 + 0.3 * odd, 0.9 - 0.3 * odd]; o.out = [0.7, 0.7]; o.bend = [1.2, 1.2]; o.slant = 0.7; o.lids = [0.26, 0]; o.mouth = [0.20, 0.3, 0.08, 1]; break;
    // He gets fat and white with anger, leans back, and throws.
    case "strike": { const cut = 0.62, w = clamp(t / cut), hit = clamp((t - cut) / 0.14), rest = soft((t - cut - 0.35) / 0.4); o.angry = 1 - 0.7 * rest; o.lean = (-0.26 * soft(w) + 0.56 * hit) * (1 - rest); o.high = 1 + 0.26 * soft(w) - 0.34 * hit * (1 - rest); o.out = [0.8, 0.5]; o.front = [0.4, -1.3 * soft(w) + 3.4 * hit * (1 - 0.6 * rest)]; o.bend = [1.2, 1.1 - 0.9 * hit]; o.slant = 0.95; o.lids = [0.34, 0.05]; o.mouth = hit > 0 && rest < 0.5 ? [0.17, 0.2, 0.20, 1] : [0.19, -0.4, 0.07, 1]; o.up = 0.02 * odd * w; o.gaze = [0, rest > 0.4 ? 0.5 : 0]; break; }
    // Water! Hands up, eyes wide, and away.
    case "run": { hops(3.9, 0.30); const w = soak; o.lean = 0.10; o.slant = -0.6; o.lids = [0, 0]; o.pupil = 0.30; o.out = [2.5 + 0.35 * sin(time * 21), 2.5 - 0.35 * sin(time * 21)]; o.bend = [0.4, 0.4]; o.mouth = [0.19, -0.5, 0.19, 1]; o.fire = 1 - 0.42 * w; o.high = 1 - 0.16 * w; o.hat[0] += 0.16 * Math.abs(sin(time * 12)); o.gaze = [0.3 * sin(time * 9), 0]; break; }
    // Out. The helmet falls down on the smoke, and he sulks.
    case "wet": { const s = soft(t / 0.22); o.fire = (1 - s) * 0.55; o.smoke = s * (1 + 0.16 * sin(clamp(t / 0.5) * 3.14)); o.tall = 1 - 0.14 * Math.exp(-t * 6) * Math.cos(t * 20); o.slant = t < 0.55 ? -0.8 : 0.75; o.lids = t < 0.55 ? [0, 0] : [0.44, 0.08]; o.pupil = t < 0.55 ? 0.26 : 0.5; o.gaze = t < 0.55 ? [0, 0] : [0.75, -0.1]; o.mouth = t < 0.55 ? [0.09, 0, 0.09, 0] : [0.13, -1, 0.02, 0]; o.hat = [0.35 * Math.max(0, sin(clamp(t / 0.4) * 3.14)), 0.12, 0.24]; o.sway = t > 0.55 ? 0.06 * sin(t * 5) : 0; break; }
    case "tease": hops(3, 0.22); o.tip = 0.16 * sin(t * 11); o.out = [2.0, 2.0]; o.front = [0.3, 0.3]; o.bend = [2.1, 2.1]; o.mouth = [0.21, 1, 0.13, 0]; o.lids = [0.45, 0.3]; o.slant = 0; break;
    // Fft! He lights himself again and stamps.
    case "rev": { const s = soft((k - 0.12) / 0.2); o.smoke = (b.x.demo ? 1 - soft(t / 0.3) : 1 - s); o.fire = b.x.demo ? soft((t - 0.1) / 0.3) : s; o.high = 1 + 0.45 * sin(clamp((k - 0.12) / 0.4) * 3.14); o.angry = 1; o.slant = 1; o.lids = [0.35, 0.05]; o.out = [1.7, 1.7]; o.bend = [1.1, 1.1]; o.mouth = [0.22, -0.2, 0.15, 1]; o.up = 0.12 * Math.abs(sin(t * 13)) * s; o.turn = 0.12 * odd * s; o.hat[0] = 0.25 * sin(clamp((k - 0.12) / 0.3) * 3.14); break; }
    case "dizzy": o.dizzy = 1; o.fire = 0.62; o.high = 0.78; o.tip = 0.15 * sin(time * 2.6); o.lean = 0.09 * sin(time * 2.1); o.out = [0.3, 0.3]; o.bend = [0.2, 0.2]; o.mouth = [0.15, -0.6, 0.06, 0]; o.slant = -0.6; o.hat = [0, 0.05, 0.34 + 0.08 * sin(time * 2.6)]; break;
    case "carried": case "flying": o.fire = 0.75; o.high = 1.06; o.out = [2.0 + 0.4 * sin(time * 15), 2.0 - 0.4 * sin(time * 15)]; o.bend = [0.4, 0.4]; o.dizzy = act === "flying" ? 1 : 0; o.slant = -0.7; o.lids = [0, 0]; o.pupil = 0.32; o.mouth = [0.18, -0.5, 0.16, 1]; o.hat[0] = 0.08 * Math.abs(sin(time * 9)); break;
    // A small, sorry candle light.
    case "jailed": o.fire = 0.66; o.high = 0.86; o.slant = -0.9; o.lids = [0.16, 0]; o.pupil = 0.62; o.gaze = [0.35 * sin(time * 1.3), -0.4]; o.out = [0.35, 0.35]; o.front = [0.9, 0.9]; o.bend = [1.5, 1.5]; o.mouth = [0.11, -0.8, 0.02, 0]; o.hat = [-0.02, 0.10, 0.16]; break;
  }
  if (speed > 0.5 && act !== "hop" && act !== "run" && act !== "enter" && act !== "carried" && act !== "flying" && act !== "dizzy") hops(2.8, 0.26);
  return o;
}

export function createBlaze(): ScenePart {
  const root = new Group(), him = new Group(), other = new Group(); root.name = "blaze"; for (const g of [root, him, other]) g.matrixAutoUpdate = false; root.add(him, other);
  const own = blazeUniforms(), twin = blazeUniforms(), pose = createRig(own), poseTwin = createRig(twin), now = calm(), nowTwin = calm(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], m4 = new Matrix4(), size3 = new Vector3(); twin.uFire.value.w = 1;
  let body: Mesh | null = null, second: Mesh | null = null, blob: Mesh | null = null, bits: Drops | null = null, jail: WorldSpec["jail"], act = "", actTwin = "none", yaw = 0, yawTwin = 0, liftedYaw = 0, spun = 0, beat = -1, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, steam = 0;
  const from: V3 = [0, 0, 0], tail = [0, 0];
  const write = (g: Group) => { const r = rows; g.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); g.matrixWorldNeedsUpdate = true; };
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; bits?.reset(); if (body) return; const low = tier === "low", g = drawBlaze(!low, false);
      body = new Mesh(g, blazeMaterial(own, false)); second = new Mesh(g, blazeMaterial(twin, false)); body.name = "blaze"; second.name = "twin"; him.add(body); other.add(second);
      blob = new Mesh(new SphereGeometry(0.34, low ? 10 : 18, low ? 7 : 12), new ShaderMaterial({ name: "wax", uniforms: { ...look }, vertexShader: "uniform float uTime; varying vec3 vW, vN; void main() { vec3 s = position * (1. + .10 * sin(uTime * 17. + position.y * 9.)); vec4 w = modelMatrix * vec4(s, 1.); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\nvarying vec3 vW, vN; void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW); vec3 c = vec3(.93, .72, .42) * (shadeLight(vW, n) * .7 + .35) + vec3(1.1, .38, .08) * pow(1. - max(dot(n, v), 0.), 2.) + pow(max(dot(n, normalize(uKey + v)), 0.), 40.) * .7; gl_FragColor = vec4(shadeFinish(c, vW), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); blob.name = "wax"; blob.matrixAutoUpdate = false; bits = createDrops(low ? 34 : 80, low); root.add(blob, bits.mesh); for (const m of [body, second, blob]) m.frustumCulled = false;
    },
    frame(dt, state: GameState, events: GameEvent[], alpha, time) {
      const b = state.boss; if (!body || !second || !blob || !bits) return; const here = b?.id === "blaze"; him.visible = here; if (!b || !here) { other.visible = blob.visible = false; act = ""; bits.frame(dt); return; }
      const run = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (run > 0) { dx = (b.pos[0] - x) / run; dy = (b.pos[1] - y) / run; dz = (b.pos[2] - z) / run; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh && b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act;
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-10 * dt)); spun = b.act === "flying" ? spun + 12 * dt : 0;
      const jailed = b.act === "jailed", size = jailed ? JAIL.size : Math.max(0.42, b.size * BIG), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null, speed = Math.hypot(dx, dz) * 60;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.3 * size, size, time);
      else if (b.act === "flying") { place(rows, px, py + TALL * size * 0.5, pz, yaw + spun, -spun * 0.7, 0, size, size, size); for (const i of [0, 4, 8]) rows[i + 3] -= rows[i + 1] * TALL * 0.5; }
      else if (jailed) { const n = jail, nx = sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py, pz, yaw, 0, 0, size, size, size);
      write(him);
      // His flame trails behind him.
      const c = Math.cos(yaw), s = sin(yaw), bend = own.uBend.value, soon = 1 - Math.exp(-7 * dt), vx = dx * 60, vz = dz * 60; bend.x += (trail(vx * c - vz * s) - bend.x) * soon; bend.y += (trail(vx * s + vz * c) - bend.y) * soon;
      const soak = b.x.soak ?? 0, fire = own.uFire.value; fire.y += ((b.act === "run" || b.act === "tease" ? soak * 0.8 : 0) - fire.y) * Math.min(1, dt * 8);
      const tick = Math.floor(time / HELD), snap = tick !== beat || fresh, quick = b.act === "run" || b.act === "hop" || b.act === "strike" || b.act === "wet"; if (snap || quick) { const goal = want(b, b.act, time, tick, speed, soak); toward(now, goal, first || (fresh && SNAP.has(b.act)) ? 1 : snap ? 0.55 : 0.3); beat = tick; } pose(now);
      // The second flame.
      const p = b.parts?.[6], there = p !== undefined && p.act !== "none"; other.visible = there; if (p && there) {
        const was = actTwin === "none" || !actTwin, to = Math.PI - p.heading; yawTwin += turn(to - yawTwin) * (was ? 1 : 1 - Math.exp(-10 * dt)); const ux = (p.pos[0] - tail[0]) / Math.max(dt, 1e-3), uz = (p.pos[2] - tail[1]) / Math.max(dt, 1e-3), d = Math.cos(yawTwin), e = sin(yawTwin), tilt = twin.uBend.value; tail[0] = p.pos[0]; tail[1] = p.pos[2]; if (!was) { tilt.x += (trail(ux * d - uz * e) - tilt.x) * soon; tilt.y += (trail(ux * e + uz * d) - tilt.y) * soon; }
        const pop = p.act === "hop" && p.t < 0.5 && was ? 0.3 : 1, q = TWIN * BIG * pop; place(rows, p.pos[0], 0, p.pos[2], yawTwin, 0, 0, q, q, q); write(other); twin.uFire.value.y += ((p.act === "run" ? (b.x.soak2 ?? 0) * 0.8 : 0) - twin.uFire.value.y) * Math.min(1, dt * 8);
        const throws = b.act === "strike" && b.x.from === 1, goal = want(throws ? b : { ...b, t: p.t, dur: 1.5 }, throws ? "strike" : p.act, time + 0.21, tick + 9, 0, b.x.soak2 ?? 0); toward(nowTwin, goal, was ? 1 : 0.3); poseTwin(nowTwin, 0);
      } actTwin = p?.act ?? "none";
      // The blob flies from his hand in a high arc, and lands with the ring.
      const throwing = b.act === "strike" && b.x.m0 && b.t > 0.62, whole = b.dur - AFTER - 0.62; blob.visible = !!throwing; if (throwing) { const k = clamp((b.t - 0.62) / whole), t = b.x.from === 1 && p ? p.pos : b.pos; if (b.t < 0.68) { from[0] = t[0]; from[2] = t[2]; } const g = 1 + 0.5 * k; m4.makeRotationY(time * 7).scale(size3.set(g, g * (1 + 0.25 * Math.abs(1 - 2 * k)), g)).setPosition(from[0] + (b.x.hx - from[0]) * k, 1.9 * (1 - k) + 0.3 + sin(k * Math.PI) * 5.2, from[2] + (b.x.hz - from[2]) * k); blob.matrix.copy(m4); blob.matrixWorldNeedsUpdate = true; if (bits.roll() < dt * 16) bits.fly(m4.elements[12], m4.elements[13], m4.elements[14], 0, 0, 0, SPARK); }
      // Steam while the water hits, sparks when he is angry.
      steam += dt * (b.x.wets ? 16 : b.act === "wet" ? 7 : b.act === "rev" || b.act === "hop" ? 5 : b.act === "enter" && b.t < SLIDE ? 18 : 1.2); while (steam > 1) { steam--; const q = b.x.wets === -8 && p ? p.pos : b.pos, a = bits.roll() * 6.283, wet = b.x.wets || b.act === "wet"; if (holder || jailed || b.act === "flying") break; bits.fly(q[0] + sin(a) * 0.45, q[1] + 1.2 + bits.roll() * 1.1, q[2] + Math.cos(a) * 0.45, sin(a) * 0.7, 0.8 + bits.roll(), Math.cos(a) * 0.7, wet ? STEAM : SPARK); }
      for (const e of events) if (e.type === "boss") {
        if (e.what === "plop") bits.burst([e.pos[0], 0.3, e.pos[2]], 18, 5, WAX); else if (e.what === "out") bits.burst([e.pos[0], 1.3, e.pos[2]], 16, 2.4, STEAM); else if (e.what === "rev" || e.what === "split" || e.what === "wake" || e.what === "land") bits.burst([e.pos[0], 1.2, e.pos[2]], 14, 4, SPARK); else if (e.what === "pat") bits.burst([e.pos[0], 1.4, e.pos[2]], 6, 3, SPARK);
      }
      bits.frame(dt);
    },
    clear() { body?.geometry.dispose(); for (const m of [body, second, blob]) (m?.material as ShaderMaterial | undefined)?.dispose(); blob?.geometry.dispose(); bits?.dispose(); him.clear(); other.clear(); root.clear(); root.add(him, other); body = second = blob = null; bits = null; act = ""; },
  };
}
