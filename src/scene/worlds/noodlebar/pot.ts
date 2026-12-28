/**
 * The pot of the waves: a fat red pot on a small stove, with a lid that dances. When it gets what it has thought of, noodles shoot out of it and wind round the bad guys next to it
 * (sim/levels/noodlebar.ts). At the boss it is gone: he is the bigger bowl.
 */
import { Matrix4, Mesh, type Texture, Vector4 } from "three";
import type { GameState } from "../../../contract.ts";
import { COOK } from "../../../sim/levels/noodlebar.ts";
import { POT } from "../../../worlds/noodlebar.ts";
import { shadeUnder } from "../../kit.ts";
import { Kiln } from "../songland/kiln.ts";
import { lacquer, MADE } from "./lacquer.ts";

const MOST = COOK.most, BONE = { body: 0, lid: 1, noodle: 2, coil: 2 + MOST }, BONES = 2 + MOST * 2;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** `free` of a noodle: 0 to 1 along it, times 200. The shader lays it from the pot to the bad guy. */
function build(low: boolean) {
  const on = new Kiln(), n = (k: number) => Math.max(5, Math.round(k * (low ? 0.55 : 1))), at = { bone: BONE.body };
  // The stove: a round box with a fire in its door.
  on.wheel([0, 0, 0], [[1.12, 0], [1.16, 0.1], [1.12, 0.22], [1.02, 0.26], [0.98, 0.62], [1.05, 0.68], [0.9, 0.72]], { ...at, color: "#3a2430", kind: MADE.lacquer }, n(26)); on.ball([0, 0.42, 0.98], [0.36, 0.2, 0.08], { ...at, color: "#ff9a2e", kind: MADE.paper, free: 150 }, n(12), n(6), 3);
  on.wheel([0, 0.62, 0], [[0.5, 0], [0.98, 0.08], [1.24, 0.42], [1.26, 0.8], [1.12, 1.1], [1.18, 1.18], [1.18, 1.18], [1.06, 1.18], [1.02, 1.04]], { ...at, color: "#c5302c", kind: MADE.lacquer }, n(30), (k) => (k > 0.7 && k < 0.85 ? 0.9 : 0)); on.wheel([0, 0.62, 0], [[1.255, 0.5], [1.3, 0.54], [1.3, 0.68], [1.262, 0.72]], { ...at, color: "#eab13c", kind: MADE.gold }, n(30)); on.wheel([0, 1.66, 0], [[1.05, 0], [0.5, 0.03], [0.001, 0.03]], { ...at, color: "#e09a3c", kind: MADE.soup }, n(24));
  for (const s of [1, -1]) on.roll([[s * 1.16, 1.42, 0.3], [s * 1.52, 1.46, 0.2], [s * 1.52, 1.46, -0.2], [s * 1.16, 1.42, -0.3]], () => 0.09, { ...at, color: "#2c1a24" }, n(10), n(6));
  const lid = { bone: BONE.lid, color: "#c5302c", kind: MADE.lacquer }; on.wheel([0, 1.82, 0], [[1.2, 0], [1.2, 0.06], [1.2, 0.06], [0.9, 0.26], [0.4, 0.38], [0.001, 0.4]], lid, n(28), (k) => (k < 0.3 ? 0.8 : 0)); on.ball([0, 2.32, 0], [0.2, 0.17, 0.2], { ...lid, color: "#eab13c", kind: MADE.gold }, n(12), n(8));
  for (let k = 0; k < MOST; k++) {
    for (const [dx, dz] of [[0, 0], [0.13, 0.05], [-0.1, 0.1]]) for (let i = 0, steps = low ? 9 : 16; i < steps; i++) { /* pieces along the way: the shader bends them */ const a = i / steps, b = (i + 1) / steps; on.wheel([dx, a, dz], [[0.07, 0], [0.07, b - a]], { bone: BONE.noodle + k, color: "#ffdd84", kind: MADE.noodle, free: 100 }, 5); }
    on.roll(Array.from({ length: 26 }, (_, i) => { const u = i / 25, a = u * Math.PI * 7; return [Math.sin(a) * (0.62 - 0.06 * u), 0.35 + u * 0.85, Math.cos(a) * (0.62 - 0.06 * u)] as [number, number, number]; }), () => 0.075, { bone: BONE.coil + k, color: "#ffdd84", kind: MADE.noodle }, low ? 40 : 70, low ? 4 : 6);
  }
  return on.done();
}
/** A noodle is built upright from 0 to 1. Here it becomes a bow from the pot to its goal, as far as it has come. */
const MAIN = /* glsl */ `if (aHow.z > 50. && aHow.z < 150. && int(aHow.y + .5) == ${MADE.noodle}) { vec4 s = uWay[int(aHow.x + .5) - ${BONE.noodle}]; float k = p.y * s.w; vec2 dir = s.xy; vec2 off = p.xz; float wave = sin(k * 14. - uTime * 22.) * .22 * k * (1.2 - k); vec2 across = normalize(vec2(-dir.y, dir.x) + 1e-5); p = vec3(dir.x * k + across.x * (off.x + wave), 1.75 + sin(k * 3.1416) * 1.9 - k * .95 + off.y, dir.y * k + across.y * (off.x + wave)); if (s.w < .02) p = vec3(0., -5., 0.); n = vec3(across.x * n.x, .4 + n.y, across.y * n.x); }`;
export function createPot(surface: Texture, lamps: Vector4[], low: boolean): { mesh: Mesh; frame(dt: number, state: GameState, time: number): void; dispose(): void } {
  const bones = Array.from({ length: BONES }, () => new Matrix4()), ways = Array.from({ length: MOST }, () => new Vector4()), g = build(low), m = lacquer(surface, { name: "pot", lamps, bones: BONES, uniforms: { uBone: { value: bones }, uWay: { value: ways } }, head: `uniform vec4 uWay[${MOST}];`, main: MAIN }), mesh = new Mesh(g, m), one = new Matrix4(); let there = 0;
  mesh.name = "pot"; mesh.frustumCulled = false; mesh.visible = false;
  return {
    mesh,
    frame(dt, state, time) {
      const idea = state.boss ? null : state.idea; there = clamp(there + (state.boss ? -dt * 2.5 : dt * 2.5)); mesh.visible = there > 0.01; if (!mesh.visible) return;
      const x = idea?.x, act = x?.act ?? 0, t = x?.t ?? 0, boil = act === 1 || act === 3 && t < COOK.noodles, shake = boil ? Math.sin(time * 40) * 0.03 : act === 2 ? Math.sin(time * 26) * 0.05 : 0, fat = act === 1 ? 1 + 0.16 * Math.sin(clamp(t / COOK.swallow) * Math.PI) : 1 + 0.01 * Math.sin(time * 3), jump = act === 3 ? Math.max(0, Math.sin(clamp(t / 0.8) * Math.PI)) * 1.7 : act === 2 ? Math.abs(Math.sin(t * 9)) * 0.3 : act === 0 ? 0.05 + 0.05 * Math.abs(Math.sin(time * 9)) : 0.02;
      bones[0].makeScale(there * fat, there * (2 - fat), there * fat).setPosition(POT[0] + shake, 0, POT[2]); bones[1].makeRotationZ(act === 3 ? 0.5 * Math.sin(clamp(t / 0.8) * Math.PI) : 0.04 * Math.sin(time * 9)); one.makeScale(there, there, there).setPosition(POT[0] + shake, jump, POT[2]); bones[1].premultiply(one); shadeUnder(POT, 1.4 * there, 1);
      for (let k = 0; k < MOST; k++) {
        const u = act === 3 && x ? state.units.find((v) => v.id === x[`tied${k}`]) : undefined, far = clamp(t / 0.22), back = 1 - clamp((t - 0.4) / 0.3); bones[BONE.noodle + k].makeTranslation(POT[0], 0, POT[2]);
        ways[k].set(u ? u.pos[0] - POT[0] : 0, u ? u.pos[2] - POT[2] : 0, 0, u ? Math.min(far, back) : 0);
        const on = u?.act === "dizzy" ? clamp((t - 0.18) * 8) : 0; bones[BONE.coil + k].makeRotationY(time * 3); one.makeScale(on, on, on).setPosition(u?.pos[0] ?? 0, 0, u?.pos[2] ?? 0); bones[BONE.coil + k].premultiply(one);
      }
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
