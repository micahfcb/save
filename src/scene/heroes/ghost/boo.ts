/** The scare of the ghost hero: three rolls of pale clay run outward over the ground and get thinner until they are gone. One draw call. */
import { BufferAttribute, BufferGeometry, Mesh, Vector4 } from "three";
import { clay } from "../../cast/clay.ts";
import type { HeroPart } from "../types.ts";

const ROLLS = 3, ROUND = 54, SIDES = 5;
/** Each point: the angle around him, the number of the roll, and the angle around the roll. */
function rolls(): BufferGeometry {
  const at: number[] = [], index: number[] = [];
  for (let r = 0; r < ROLLS; r++) for (let i = 0; i <= ROUND; i++) for (let j = 0; j <= SIDES; j++) {
    at.push((i / ROUND) * Math.PI * 2, r, (j / SIDES) * Math.PI * 2);
    if (i < ROUND && j < SIDES) { const a = r * (ROUND + 1) * (SIDES + 1) + i * (SIDES + 1) + j, b = a + SIDES + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(at.length), 3)); g.setIndex(index);
  const uv: number[] = []; for (let i = 0; i < at.length; i += 3) uv.push(at[i] * 1.6, at[i + 1] * 0.37 + at[i + 2] * 0.08); g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2)); return g;
}
/** uBoo: middle on the ground and reach. uWave: 0 to 1 of the scare, and a number that makes each step a little different. */
const RUN = /* glsl */ `
  float late = position.y * .16, k = clamp((uWave.x - late) / (1. - late), 0., 1.), out_ = 1. - (1. - k) * (1. - k), a = position.x + position.y * .5;
  float wobble = sin(a * 7. + uWave.y * 2.1 + position.y * 2.) , far_ = mix(.35, uBoo.w, out_) * (1. + .035 * wobble), thick = (.15 - .025 * position.y) * smoothstep(.0, .12, k) * (1. - smoothstep(.55, 1., k));
  vec3 away = vec3(sin(a), 0., cos(a)), side = away * cos(position.z) + vec3(0., 1., 0.) * sin(position.z);
  p = uBoo.xyz + away * far_ + vec3(0., .18 + .55 * sin(3.14159 * min(k * 1.15, 1.)) * (1. - .22 * position.y) + .09 * wobble, 0.) + side * thick; n = side; tint = mix(vec3(1.), vec3(.62, .48, .95), position.y * .5); glow = .08;`;

export function createBoo(): HeroPart {
  const uBoo = { value: new Vector4(0, -9, 0, 0.01) }, uWave = { value: new Vector4(0.3, 0, 0, 0) };
  const mesh = new Mesh(rolls(), clay({ color: "#dccdff", grain: "uv", grainScale: 1, rim: 1, uniforms: { uBoo, uWave }, vertexHead: "uniform vec4 uBoo, uWave;", vertexMain: RUN })); mesh.frustumCulled = false; mesh.name = "boo";
  return {
    root: mesh,
    async prepare() { mesh.visible = true; },
    frame(m, shots) {
      const s = m && shots.find((x) => x.act === "boo"); mesh.visible = !!s; if (!s) return;
      uBoo.value.set(s.pos[0], 0, s.pos[2], s.r); uWave.value.x = Math.min(1, s.t / Math.max(0.01, s.dur)); uWave.value.y = m!.tick;
    },
    clear() { mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
