/**
 * Quasar of the Planet Park: a fat star with sunglasses, sneakers and a lighthouse on his head, who wants to be the only one that shines. He is afraid of the dark.
 * Two draw calls: he with his hoop of light, and the beams of his lamp while they are there.
 * Shapes: quasar/shape.ts. Shaders: quasar/paint.ts. Bones: quasar/rig.ts. What he does and what x means: src/sim/bosses/quasar.ts.
 */
import { BufferAttribute, BufferGeometry, Group, Mesh, Vector4 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { ORBITS, PARK } from "../../sim/bosses/quasar-planets.ts";
import { BEAM } from "../../sim/bosses/quasar.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { beamPaint, pillow, uniformsOf, type BeamUniforms } from "./quasar/paint.ts";
import { CALM, createRig, type Pose } from "./quasar/rig.ts";
import { bodyShape } from "./quasar/shape.ts";

const STEP = 1 / 60, TALL = 3.7, JAIL = { in: 1.8, side: -1.05, up: 1.22, size: 0.62 }, sin = Math.sin;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const SNAP = new Set(["beam", "pop", "enter"]), LOST = new Set(["dizzy", "carried", "flying"]);
bossSize.quasar = { shade: 1.4, high: 3.9, wide: 1.1 };
/** The entrance: two planets roll home, it gets dark, he shivers, and he blows them away. */
export const view: BossView = { stage: { at: [0, 1.7, -1], headings: [0, 0.4, -0.4, 0.8, -0.8], keep: [[0, 0, -1], [0, 0, 1.6], [3.6, 0, 1]], climb: 0.12, fit: [15.5, 6.6], go: 1, back: 1.1, until: 5.8, near: 2 } };
export const quasarStats = { calls: 0, triangles: 0 };

function want(b: Boss, t: number): Pose {
  const k = clamp(b.t / Math.max(0.01, b.dur)), swing = sin(t * 3.4), beat = sin(t * 5.2);
  // In the show his face tells what he does.
  const a = b.act === "show" ? (b.t < 1.5 ? "shine" : b.t < 2.7 ? "puzzled" : b.t < 3.75 ? "woozy" : "wake") : b.act;
  switch (a) {
    case "enter": return { ...CALM, armL: 1.0, armR: 1.0, open: 0.3, wide: 0.42, smile: 0.7, hoop: 1, tall: b.t > 0.62 ? 0.82 + 0.18 * soft((b.t - 0.62) / 0.3) : 1.14, hat: 0.35 * (1 - soft((b.t - 0.62) / 0.3)), lamp: 0.6 };
    // He basks: hips in the hoop, one point behind his head, a wide grin.
    case "shine": return { ...CALM, armL: 0.62 + 0.12 * swing, armR: -0.45 + 0.12 * beat, fore: -0.15, roll: 0.07 * swing, twist: 0.10 * sin(t * 1.7), nod: -0.05, smile: 0.75, open: 0.15 + 0.03 * swing, wide: 0.42, browTurn: -0.12, brow: 0.05 + 0.03 * beat, tall: 1 + 0.02 * beat, lamp: 0.3 };
    case "puzzled": return { ...CALM, armL: 0.2, armR: 0.9, fore: 0.6, slip: 0.45, tilt: 0.12, up: 1.2, pupil: 0.3, gx: 0.7 * sin(t * 6), smile: -0.2, open: 0.10, wide: 0.17, brow: 0.12, browTurn: -0.2, hoop: 0.75, lamp: 0.2 };
    // He looks down at somebody and winds up his lamp.
    case "aim": return { ...CALM, armL: -0.55, armR: -0.55, fore: 0.35, slip: 0.16, tilt: 0.05, nod: 0.16 + 0.02 * sin(t * 30) * k, up: 0.55, pupil: 0.36, smile: 0.95, open: 0.10 + 0.05 * k, wide: 0.34, browTurn: 0.42, brow: -0.05, tall: 0.94 + 0.04 * sin(t * 26) * k, lamp: 0.35 + 0.65 * k };
    case "beam": return { ...CALM, armL: 0.55, armR: 0.55, fore: 0.15, nod: -0.04, smile: 0.9, open: 0.34 + 0.05 * beat, wide: 0.44, browTurn: 0.35, tall: 1.06, lamp: 1, roll: 0.04 * swing };
    // KICK ME: it is dark. He hugs himself and shivers.
    case "woozy": return { ...CALM, armL: -0.30, armR: -0.30, fore: 1.35, slip: 1, tilt: 1.15 + 0.05 * sin(t * 33), up: 1.2, pupil: 0.24, eye: 1.18 + 0.04 * sin(t * 31), gx: 0.6 * sin(t * 4.3), gy: 0.2, brow: 0.12, browTurn: -0.5, smile: -0.75, open: 0.13 + 0.03 * sin(t * 37), wide: 0.25, fear: 1, tall: 0.90, lamp: 0, hoop: 0, nod: 0.05 };
    case "dizzy": { const w = sin(t * 2.6); return { ...CALM, armL: -0.4 + 0.1 * w, armR: -0.4 - 0.1 * w, fore: 0.3, slip: 1, tilt: 1.15, up: 1.2, eye: 1.12, brow: 0.10, browTurn: -0.4, smile: -0.5, open: 0.15, wide: 0.22, fear: 0.45, nod: 0.10 + 0.05 * sin(t * 5.2), roll: 0.16 * w, tall: 0.94, lamp: 0.04, hoop: 0, paddle: 0 }; }
    case "carried": case "flying": return { ...CALM, armL: 0.7 + 0.35 * sin(t * 13), armR: 0.7 - 0.35 * sin(t * 13), fore: 0.2, slip: 1, tilt: 1.2, up: 1.2, eye: 1.12, brow: 0.14, browTurn: -0.5, smile: -0.6, open: 0.28, wide: 0.28, fear: 0.3, lamp: 0, hoop: 0, hat: 0.05 };
    case "pop": return { ...CALM, armL: 0.9, armR: 0.9, fore: 0, slip: 1 - soft((k - 0.6) / 0.3), tilt: 1.15 * (1 - soft((k - 0.6) / 0.3)), up: 1.2, pupil: 0.22, eye: 1.2, smile: -0.4 + 1.1 * soft((k - 0.65) / 0.3), open: 0.32, wide: 0.30, brow: 0.16, browTurn: -0.4 + 0.7 * k, fear: 1 - soft(k * 1.6), lamp: 0.5 * k, hoop: soft((k - 0.5) / 0.4), hat: 0.45 * sin(clamp(k * 1.8) * Math.PI), tall: 1.06 };
    case "wake": return { ...CALM, armL: 1.0, armR: 1.0, slip: 0.3 * (1 - k), smile: 0.6, open: 0.40, wide: 0.44, browTurn: 0.45, lamp: 0.8, tall: 1.12 - 0.08 * k, hoop: 0.9, hat: 0.10, nod: -0.10 };
    // In jail he sulks: glasses on his forehead would not help, so he looks over them.
    case "jailed": return { ...CALM, armL: -0.45, armR: -0.45, fore: 1.0, slip: 0.28, tilt: 0.08, up: 0.6, pupil: 0.42, gx: 0.6 * sin(t * 1.1), gy: 0.1, smile: -0.65, open: 0.05, wide: 0.20, brow: 0.04, browTurn: -0.45, lamp: 0.1, hoop: 0.02, tall: 0.97 };
    default: return { ...CALM };
  }
}
/** Along the beam, for both of them: a strip on the ground and a sheet in the air. */
function beams(): BufferGeometry {
  const p: number[] = [], n: number[] = [], index: number[] = []; for (const one of [0, 1]) for (const kind of [0, 1]) { const long = kind ? 4 : 10, wide = kind ? 6 : 4, first = p.length / 3; for (let j = 0; j <= long; j++) for (let i = 0; i <= wide; i++) { p.push(j / long, i / wide * 2 - 1, kind); n.push(one, 0, 0); } for (let j = 0; j < long; j++) for (let i = 0; i < wide; i++) { const a = first + j * (wide + 1) + i; index.push(a, a + 1, a + wide + 2, a, a + wide + 2, a + wide + 1); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(n), 3)); g.setIndex(index); return g;
}

export function createQuasar(): ScenePart {
  const all = new Group(), root = new Group(); all.name = "quasar"; root.matrixAutoUpdate = false; all.add(root); let body: Mesh | null = null, light: Mesh | null = null, jail: WorldSpec["jail"];
  const own = uniformsOf(), ray: BeamUniforms = { uLamp: { value: new Vector4(0, 3, 0, 0) }, uBeam: { value: new Vector4() }, uOrb: { value: ORBITS.map(() => new Vector4()) } }, { build, lamp } = createRig(own), now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], how = { dizzy: false, lampTurn: 0, hoopTurn: 0, step: 0, cape: 0, feet: true };
  let act = "", x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, last = 0, yaw = 0, liftedYaw = 0, spun = 0, speed = 0, spin = 0;
  return {
    root: all,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; const low = tier === "low"; body = new Mesh(bodyShape(low ? 0.95 : 1.7), pillow(own)); light = new Mesh(beams(), beamPaint(ray, { ...PARK, ...BEAM })); light.renderOrder = 2.5; body.name = "quasar"; light.name = "beams"; for (const m of [body, light]) m.frustumCulled = false;
      root.add(body); all.add(light); quasarStats.calls = 2; quasarStats.triangles = body.geometry.index!.count / 3;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss, on = !!b && b.id === "quasar"; root.visible = on; if (!body || !light) return; if (!b || !on) { act = ""; light.visible = false; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh && b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; }
      const k = clamp(b.t / Math.max(0.01, b.dur)), goal = want(b, time), swoons = LOST.has(b.act), caught = b.act === "jailed", size = Math.max(0.02, caught ? JAIL.size : b.size);
      speed += (Math.hypot(dx, dz) / STEP - speed) * Math.min(1, dt * 8); how.step += dt * speed * 2.4; if (speed > 0.4 && !swoons && b.act !== "pop") goal.paddle = clamp(speed / 2); if (b.act === "dizzy" && speed > 0.4) goal.paddle = 0.8;
      if (b.x.px !== undefined && (b.act === "shine" || b.act === "aim")) goal.gx = clamp(turn(Math.atan2(b.x.px - x, b.x.pz - z) - yaw) * 1.1, -1, 1);
      const soon = first || (fresh && SNAP.has(b.act)) ? 0.8 : 1 - Math.exp(-(b.act === "show" ? 15 : 11) * dt); for (const n of Object.keys(now) as (keyof Pose)[]) now[n] += (goal[n] - now[n]) * soon;
      yaw += turn(Math.PI - b.heading - yaw) * (first ? 1 : 1 - Math.exp(-12 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0; act = b.act; how.dizzy = swoons; how.feet = b.act !== "carried" && b.act !== "flying"; how.hoopTurn += dt * (b.act === "beam" ? 13 : 6.5);
      // With the beam his lamp turns, otherwise it goes round slowly. After a kick he spins on his heel.
      const beaming = b.act === "aim" || b.act === "beam", part = b.act === "beam" ? clamp((b.t - 0.25) / (b.dur - 0.35)) : 0, head = b.x.beam + b.x.turn * b.x.sweep * part, whirl = b.act === "pop" ? soft(k / 0.75) * Math.PI * 6 : 0; if (beaming) how.lampTurn += turn(Math.PI - head - yaw - how.lampTurn) * Math.min(1, dt * 14); else how.lampTurn += dt * (now.fear > 0.5 ? 0.3 : 1.6);
      if (b.act === "pop") now.lift = 0.75 * Math.abs(sin(k * Math.PI * 2)) * (1 - k); build(now, how, time); spin = whirl;
      const holder = b.act === "carried" ? holderOf(-1) : null, px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, fall = b.act === "enter" ? 11 * (1 - clamp(b.t / 0.62) ** 2) + 0.4 * Math.max(0, sin(clamp((b.t - 0.62) / 0.3) * Math.PI)) : 0;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.15 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = sin(n.turn), nz = -Math.cos(n.turn), far = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * far + nz * JAIL.side, JAIL.up, n.pos[2] + nz * far - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py + fall, pz, yaw + spin, 0, 0, size, size, size);
      const r = rows; root.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); root.matrixWorldNeedsUpdate = true; root.updateMatrixWorld(true);
      // The light on the ground is the danger, and it is exactly as wide as the rules say. Behind a planet it is dark.
      const l = ray.uLamp.value, shot = b.act === "beam" ? soft(b.t / 0.12) * (1 - soft((k - 0.94) / 0.06)) : 0; light.visible = shot > 0.01 || first; lamp.applyMatrix4(root.matrix); l.set(lamp.x, lamp.y, lamp.z, shot); ray.uBeam.value.set(head, b.x.beams ?? 1, soft(b.t / 0.14), 1);
      for (let i = 0; i < 3; i++) { const p = b.parts?.[i]; ray.uOrb.value[i].set(b.x[`a${i}`] ?? 0, ORBITS[i].r, ORBITS[i].ball, p?.act === "loose" ? 1 : 0); }
    },
    clear() { for (const o of [body, light]) if (o) { o.geometry.dispose(); (o.material as { dispose(): void }).dispose(); } root.clear(); if (light) all.remove(light); body = light = null; act = ""; },
  };
}
