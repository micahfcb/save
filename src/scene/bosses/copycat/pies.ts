/** Cream pies: a golden plate, a crust, a hill of whipped cream and a cherry. They lie on the floor during the waves, and one of them before the cat, in stages 2 and 4 on wheels. One draw call and the cream that flies. */
import { BufferAttribute, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, ShaderMaterial, type Texture } from "three";
import type { GameState, Tier, V3 } from "../../../contract.ts";
import { SHADE, look, shadeUnder } from "../../kit.ts";
import { Sewing, dye, type Style } from "../../worlds/felt/shape.ts";
import { FAIR } from "../../worlds/mirrors/fair.ts";
import { Bits } from "../word/bits.ts";

const GOLD = 0, CRUST = 1, CREAM = 2, CHERRY = 3, WHEEL = 4, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
function shape(fine: boolean) {
  const on = new Sewing(), g = fine ? 24 : 11, put = (x: number, y: number, z: number) => new Matrix4().setPosition(x, y, z), of = (is: number, hex: string): Style => ({ is, dye: dye(hex) }), gilt: Style = { is: GOLD, dye: [1, 0.62, 0.20] };
  on.place(new Matrix4(), false).lathe([[0, 0.02], [0.78, 0.03], [1.12, 0.14], [1.16, 0.19], [1.08, 0.18]], g, gilt);
  // The crust has a wavy edge.
  on.surface(fine ? 48 : 20, 4, (u, v) => { const a = u * 6.2832, w = Math.sin(a * 14) * 0.05, all = [[0.82, 0.10], [0.98, 0.36], [1.08 + w, 0.46 + w * 0.6], [0.98 + w * 0.5, 0.54], [0.80, 0.44]], i = Math.max(0, Math.min(3, Math.floor(v * 4))), q = v * 4 - i, r = all[i][0] + (all[i + 1][0] - all[i][0]) * q, y = all[i][1] + (all[i + 1][1] - all[i][1]) * q; return { p: [Math.cos(a) * r, y, Math.sin(a) * r], m: [u, v] }; }, of(CRUST, "#c98a3e"), [0, 0.3, 0]);
  // Whipped cream: three rings that turn into a peak, with grooves.
  const rows = fine ? 13 : 6; on.surface(fine ? 40 : 18, rows, (u, v) => { const a = u * 6.2832, step = v * 3, i = Math.min(2, Math.floor(step)), q = step - i, base = [0.92, 0.68, 0.40][i], next = [0.68, 0.40, 0.0][i], r = (base + (next - base) * q ** 2.2) + 0.09 * Math.sin(q * Math.PI), y = 0.42 + (i + Math.sin(q * 1.5708)) * 0.27, z = r * (1 + 0.085 * Math.sin(a * 8 + v * 9)); return { p: [Math.cos(a) * z, y, Math.sin(a) * z], m: [u, v] }; }, of(CREAM, "#fff4e0"), [0, 0.5, 0]);
  on.place(put(0, 1.33, 0), false).surface(fine ? 14 : 6, fine ? 9 : 4, (u, v) => { const a = u * 6.2832, b = (v - 0.5) * Math.PI; return { p: [Math.cos(a) * Math.cos(b) * 0.21, Math.sin(b) * 0.20, Math.sin(a) * Math.cos(b) * 0.21], m: [u, v] }; }, of(CHERRY, "#c8142e")).tube([[0, 0.17, 0], [0.05, 0.34, 0.02], [0.16, 0.48, 0.02]], 0.022, 4, of(CRUST, "#4f6b1f"));
  for (const x of [-0.72, 0.72]) for (const z of [-0.62, 0.62]) { const n = fine ? 14 : 7; on.place(put(x, 0, z), false).tube(Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.2832) * 0.26, 0.31 + Math.sin(i / n * 6.2832) * 0.26, 0] as V3), 0.07, fine ? 5 : 3, { is: WHEEL, dye: dye("#c8557e") }, true); for (let i = 0; i < 2; i++) { const a = i * 1.5708; on.tube([[Math.cos(a) * 0.24, 0.31 + Math.sin(a) * 0.24, 0], [-Math.cos(a) * 0.24, 0.31 - Math.sin(a) * 0.24, 0]], 0.04, fine ? 4 : 3, { is: WHEEL, dye: gilt.dye }); } }
  return on.done();
}
/** iAt: place and turn. iPose: size, how far it is squashed (0 to 1), 1 on wheels, how far it has rolled. */
const VERTEX = /* glsl */ `
attribute vec2 aKind; attribute vec4 aTint, iAt, iPose; varying vec3 vW, vN; varying vec4 vTint; varying float vIs;
void main() {
  vec3 p = position, n = normal; float k = iPose.y, wheels = iPose.z; vIs = aKind.x; vTint = aTint;
  if (vIs > 3.5) { vec2 c = vec2(sign(p.x) * .72, .31), q = p.xy - c; float a = -iPose.w / .31, s = sin(a), o = cos(a); p.xy = c + mat2(o, s, -s, o) * q; p *= step(.5, wheels) * (1. - k); }
  else { if (vIs > 1.5) { float y = p.y - .42; p.xz *= 1. + k * (vIs > 2.5 ? .4 : 1.3) * (1. - .25 * sin(atan(p.z, p.x) * 5.) * k); p.y = .42 + y * (1. - .93 * k) - .34 * k + (vIs > 2.5 ? sin(min(k * 1.3, 1.) * 3.14159) * 1.6 : 0.); } p.y += .50 * wheels * (1. - k); }
  p *= iPose.x; float a = iAt.w, c = cos(a), s = sin(a); mat3 turn = mat3(c, 0., -s, 0., 1., 0., s, 0., c); vW = turn * p + iAt.xyz; vN = turn * n; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${FAIR}
uniform sampler2D uGrain; varying vec3 vW, vN; varying vec4 vTint; varying float vIs;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; float gloss = .5, tight = 26., edge = 1. - max(dot(n, v), 0.); edge *= edge; vec4 g = texture2D(uGrain, vW.xz * .9 + vW.y);
  if (vIs < .5) { albedo *= .3; extra = vTint.rgb * (fairAt(vW, reflect(-v, n), .5) * 1.2 + uKeyColor * .25); gloss = 1.4; tight = 40.; }
  else if (vIs < 1.5) albedo *= .7 + .6 * g.g; else if (vIs < 2.5) { extra = vec3(.20, .165, .13) + vec3(.12) * edge; gloss = .4; tight = 18.; } else if (vIs < 3.5) { extra = fairAt(vW, reflect(-v, n), .3) * (.1 + .6 * edge); gloss = 2.6; tight = 90.; } else gloss = .8;
  vec3 col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * .34) * vTint.a; gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type Stand = { x: number; y?: number; z: number; yaw: number; size?: number; squash?: number; wheels?: boolean; roll?: number };
export function createPies(many: number, tier: Tier, grain: Texture) {
  const g = new InstancedBufferGeometry(), base = shape(tier !== "low"), root = new Group(), bits = new Bits(tier === "low" ? 18 : 36, ["#fff4e0", "#fffaf0", "#c8142e"], false, 0.35); g.index = base.index; for (const n in base.attributes) g.setAttribute(n, base.attributes[n] as BufferAttribute); g.instanceCount = many;
  const [at, pose] = ["iAt", "iPose"].map((n) => { const a = new InstancedBufferAttribute(new Float32Array(many * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute(n, a); return a; }), material = new ShaderMaterial({ name: "cream pies", side: 2, uniforms: { ...look, uGrain: { value: grain } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, material), burst: boolean[] = Array(many).fill(false);
  mesh.name = "pies"; mesh.frustumCulled = false; bits.mesh.name = "cream"; root.add(mesh, bits.mesh); let live = 0; const hide = (i: number) => { at.setXYZW(i, 0, -30, 0, 0); pose.setXYZW(i, 1e-4, 0, 0, 0); }; for (let i = 0; i < many; i++) hide(i);
  const pies = {
    root, bits, triangles: base.index!.count / 3,
    set(i: number, s: Stand): void { at.setXYZW(i, s.x, s.y ?? 0, s.z, s.yaw); pose.setXYZW(i, s.size ?? 1, s.squash ?? 0, s.wheels ? 1 : 0, s.roll ?? 0); live |= 1 << i; },
    /** A part of the rules with the acts rise, sit, splat, none. */
    part(i: number, p: { pos: V3; heading: number; act: string; t: number; dur: number }, size: number, more: Partial<Stand> = {}): void {
      if (p.act !== "splat") burst[i] = false; if (p.act === "none") return; const k = clamp(p.t / Math.max(0.01, p.dur)), s: Stand = { x: p.pos[0], z: p.pos[2], yaw: Math.PI - p.heading, size, ...more };
      if (p.act === "rise") { const g = 1 - Math.exp(-6 * k) * Math.cos(k * 11); s.size = size * Math.max(0.02, g); }
      if (p.act === "splat") { if (!burst[i]) { burst[i] = true; bits.burst(0, s.x, 0.9 * size, s.z, tier === "low" ? 9 : 20, 4.6, 5.5, 0.19, 1.6, 2); } s.squash = Math.min(1, k * 2.4); s.size = size * (k > 0.8 ? Math.max(0.02, 1 - (k - 0.8) / 0.2) : 1); }
      else shadeUnder(p.pos, 1.15 * size); pies.set(i, s);
    },
    /** After all of them are set: whoever was not set is hidden. */
    show(): void { for (let i = 0; i < many; i++) if (!(live & (1 << i))) hide(i); mesh.visible = live !== 0; live = 0; for (const a of [at, pose]) a.needsUpdate = mesh.visible; },
    waves(state: GameState, dt: number, _time: number): void { bits.frame(dt); if (state.phase !== "boss" && state.phase !== "bossIntro") state.idea?.parts?.forEach((p, i) => { if (i < many && p.id === "pie") pies.part(i, p, 0.92); }); pies.show(); },
    dispose(): void { base.dispose(); g.dispose(); material.dispose(); bits.dispose(); },
  };
  return pies;
}
export type Pies = ReturnType<typeof createPies>;
