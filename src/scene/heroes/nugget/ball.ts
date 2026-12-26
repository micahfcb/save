/** His power in the picture: he rolls up in crumbs and is a bowling ball, with his face on it, that grows with everybody whom he hits. Then it cracks, and the crumbs fly. Two draw calls while it runs. */
import { type DataTexture, Group, Matrix4, Mesh, Quaternion, Vector3, Vector4 } from "three";
import type { V3 } from "../../../contract.ts";
import { Bits } from "../../bosses/word/bits.ts";
import { shadeUnder } from "../../kit.ts";
import { food, foodSurface, STUFF } from "../../worlds/lunchbox/food.ts";
import { Kiln } from "../../worlds/songland/kiln.ts";
import type { HeroPart } from "../types.ts";

/** The ball has radius 1. */
export function ball(low: boolean) {
  const on = new Kiln(), n = (k: number) => (low ? Math.round(k * 0.6) : k); on.ball([0, 0, 0], [0.93, 0.93, 0.93], { color: "#e8962e", over: "#ffd98c", kind: STUFF.shell }, n(30), n(20), 2, (v) => { const k = 1 + 0.05 * Math.sin(v.x * 5 + v.y * 3) + 0.05 * Math.sin(v.z * 6 - v.y * 4 + 1); v.multiplyScalar(k); });
  // Lumps, and his face twice, so that it always comes round again.
  for (let i = 0; i < 9; i++) { const u = 1 - 2 * (i + 0.5) / 9, a = i * 2.4, q = Math.sqrt(1 - u * u); on.ball([Math.sin(a) * q * 0.86, u * 0.86, Math.cos(a) * q * 0.86], [0.2, 0.2, 0.2], { color: "#e08a28", over: "#ffd98c", kind: STUFF.shell }, n(9), n(6)); }
  for (const s of [1, -1]) {
    for (const x of [-0.24, 0.24]) { on.ball([x, 0.22 * s, 0.86 * s], [0.21, 0.23, 0.17], { color: "#ffffff", kind: STUFF.wet }, n(14), n(9)); on.ball([x * 0.9, 0.24 * s, 1.0 * s], [0.095, 0.11, 0.05], { color: "#1a1020", kind: STUFF.wet }, n(9), n(6)); on.roll([[x * 0.4, 0.44 * s, 0.93 * s], [x * 1.1, 0.52 * s, 0.86 * s], [x * 1.9, 0.44 * s, 0.80 * s]], () => 0.05, { color: "#6b3512" }, n(6), 6); on.roll([[0, -0.06 * s, 1.02 * s], [x, -0.14 * s, 1.0 * s], [x * 2, -0.04 * s, 0.90 * s], [x * 2.5, 0.12 * s, 0.78 * s]], (k) => 0.09 * (1 - k) + 0.02, { color: "#6b3512" }, n(9), 6); }
  }
  return on.done();
}
export function createBall(): HeroPart {
  const root = new Group(), look = new Vector4(), at = new Matrix4(), q = new Quaternion(), step = new Quaternion(), axis = new Vector3(), pos = new Vector3(), size = new Vector3(); root.name = "nugget ball"; let mesh: Mesh | null = null, bits: Bits | null = null, surface: DataTexture | null = null, low = false, known = -1, r = 0, last: V3 = [0, 0, 0], cracked = false, dust = 0, seen = 0;
  return {
    root,
    async prepare(tier) {
      known = -1; if (mesh) return; low = tier === "low"; surface = foodSurface(low ? 2 : 4); mesh = new Mesh(ball(low), food(surface, { name: "crumb ball", uniforms: { uGone: { value: look } }, headF: "uniform vec4 uGone;", tile: 1.1, surface: `if (kind == ${STUFF.shell} && uGone.x > .01) { vec3 c = vR * 2.6; float left = .5 + .3 * sin(c.x + sin(c.y) * 1.4) + .25 * sin(c.y * 1.3 + c.z * 1.1) - uGone.x; if (left < 0.) discard; }` }));
      mesh.name = "crumb ball"; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; bits = new Bits(low ? 24 : 44, ["#d98a35", "#f3bf66", "#b8691f", "#fff0c8"], false, 0.3); root.add(mesh, bits.mesh); mesh.matrix.makeScale(0.001, 0.001, 0.001);
    },
    frame(_m, shots, _state, dt) {
      if (!mesh || !bits) return; bits.frame(dt); const s = shots[0]; seen = Math.max(0, seen - dt); if (!s) { known = -1; mesh.matrix.makeScale(0.001, 0.001, 0.001); mesh.visible = false; bits.mesh.visible = seen > 0; return; }
      mesh.visible = bits.mesh.visible = true; seen = 1.2; if (s.id !== known) { known = s.id; r = 0.5; last = [...s.pos]; q.identity(); cracked = false; axis.set(0, 1, 0); q.setFromAxisAngle(axis, Math.PI - s.heading); bits.burst(0, s.pos[0], 0.5, s.pos[2], low ? 6 : 12, 3, 3, 0.1, 0.6, 4); }
      const crack = s.act === "crack", k = Math.min(1, s.t / Math.max(0.01, s.dur)), dx = s.pos[0] - last[0], dz = s.pos[2] - last[2], far = Math.hypot(dx, dz); last = [...s.pos]; r += (s.r * 1.12 - r) * (1 - Math.exp(-dt * 16));
      if (far > 0.001 && far < 3) { axis.set(dz / far, 0, -dx / far); q.premultiply(step.setFromAxisAngle(axis, far / r)); }
      if (crack && !cracked) { cracked = true; bits.burst(0, s.pos[0], 1, s.pos[2], low ? 14 : 28, 5.5, 5, 0.15, 0.9, 4); }
      if (!crack) { dust += dt * 26; for (; dust > 1; dust--) bits.throw(0, s.pos[0] + Math.sin(dust * 40 + s.t * 60) * r * 0.6, 0.15, s.pos[2] + Math.cos(s.t * 70) * r * 0.6, -s.vel[0] * 0.2, 2.6, -s.vel[2] * 0.2, 0.09, 0.5, Math.floor(s.t * 40) % 4); }
      look.x = crack ? 0.15 + k * 1.2 : 0; const big = crack ? r * (1 + 0.25 * k) : r, hop = Math.abs(Math.sin(s.t * 13)) * 0.09; pos.set(s.pos[0], s.pos[1] + big * 0.96 + (crack ? 0 : hop), s.pos[2]); mesh.matrix.compose(pos, q, size.setScalar(crack && k > 0.92 ? 0.001 : big)); at.copy(mesh.matrix); mesh.matrixWorldNeedsUpdate = true; if (!crack) shadeUnder([s.pos[0], 0, s.pos[2]], r, 0.9);
    },
    clear() { mesh?.geometry.dispose(); if (mesh) (mesh.material as { dispose(): void }).dispose(); surface?.dispose(); bits?.dispose(); root.clear(); mesh = null; bits = null; },
  };
}
