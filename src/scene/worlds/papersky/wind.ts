/** The wind of the fans, for everybody to see: paper ribbons that fly along its path, and arrows on the clouds below it. White while it blows to the wrong side, golden when a board is at its end. One draw call. */
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial, Vector2, Vector4 } from "three";
import type { GameState } from "../../../contract.ts";
import { BOARDS, FANS, MEET, WIND } from "../../../worlds/papersky.ts";
import { SHADE, look } from "../../kit.ts";

const VERTEX = /* glsl */ `
attribute vec4 aWay, aMore; uniform vec4 uLane[2]; uniform vec2 uGoal[2]; uniform float uTime; varying vec4 vWay; varying vec3 vW; varying vec2 vOn;
void main() {
  // aWay: across (-1 to 1), height, along (0 to 1), side of the ribbon. aMore: fan, half its width, phase, 1 for the arrows below.
  int i = int(aMore.x + .5); vec4 l = uLane[i]; vec2 g = uGoal[i]; float far = max(g.x - 1.2, .1), z = 1.2 + aWay.z * far, a = uTime * 5. - z * 1.3 + aMore.z * 6.283, spread = smoothstep(0., .3, aWay.z);
  float x = aWay.x * ${WIND.half.toFixed(2)} * (.55 + .45 * spread) + (1. - aMore.w) * .16 * sin(a) * spread, y = aWay.y + (1. - aMore.w) * .15 * cos(a * .8) * spread; vec2 d = vec2(sin(l.z), -cos(l.z)); x += aWay.w * aMore.y;
  vec3 p = vec3(l.x + d.x * z - d.y * x, y, l.y + d.y * z + d.x * x); vW = p; vWay = vec4(aWay.w, z, aMore.z, aMore.w); vOn = vec2(l.w * step(aWay.z, l.w + .001), g.y); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec4 vWay; varying vec3 vW; varying vec2 vOn;
void main() {
  if (vOn.x <= .001) discard; float z = vWay.y, right = vOn.y, k; vec3 c = mix(vec3(1.), vec3(1., .82, .22), right);
  if (vWay.w > .5) { float s = abs(vWay.x), f = fract((z + s * .8) * .62 - uTime * 2.1), e = max(fwidth(z) * .62, .02); k = smoothstep(.10, .10 + e, f) * (1. - smoothstep(.46, .46 + e, f)) * (1. - smoothstep(.86, .92, s)); k = k * mix(.62, .96, right) + .16 * (1. - smoothstep(.90, .98, s)); c = mix(vec3(.96, .99, 1.), vec3(1.05, .56, .02), right); }
  else { float f = fract(z * .15 - uTime * 1.55 + vWay.z); k = smoothstep(0., .22, f) * (1. - smoothstep(.55, .72, f)) * .95; c *= .82 + .18 * step(0., vWay.x); }
  k *= smoothstep(1.2, 1.9, z); if (k < .01) discard;
  gl_FragColor = vec4(shadeFinish(c * (uFillUp * .5 + uKeyColor * .62), vW), k);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createWind(low: boolean): { mesh: Mesh; frame(state: GameState): void; dispose(): void } {
  const way: number[] = [], more: number[] = [], index: number[] = [], strip = (fan: number, across: number, high: number, half: number, phase: number, arrows: number, n: number) => { const first = way.length / 4; for (let k = 0; k <= n; k++) for (const s of [-1, 1]) { way.push(across, high, k / n, s); more.push(fan, half, phase, arrows); } for (let k = 0; k < n; k++) { const q = first + k * 2; index.push(q, q + 1, q + 3, q, q + 3, q + 2); } };
  for (const f of [0, 1]) { strip(f, 0, 0.07, WIND.half, 0, 1, 1); const many = low ? 9 : 15; for (let i = 0; i < many; i++) strip(f, Math.sin(i * 2.4) * (0.35 + 0.6 * ((i * 0.618) % 1)), 0.8 + ((i * 0.38) % 1) * 2.7, 0.055 + 0.03 * (i % 3), (i * 0.618) % 1, 0, low ? 12 : 22); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(way.length / 4 * 3), 3)); g.setAttribute("aWay", new BufferAttribute(new Float32Array(way), 4)); g.setAttribute("aMore", new BufferAttribute(new Float32Array(more), 4)); g.setIndex(index);
  const lane = [new Vector4(), new Vector4()], goal = [new Vector2(1, 0), new Vector2(1, 0)], m = new ShaderMaterial({ name: "paper wind", transparent: true, depthWrite: false, side: DoubleSide, uniforms: { ...look, uLane: { value: lane }, uGoal: { value: goal } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "wind"; mesh.frustumCulled = false; mesh.renderOrder = 3;
  /** How far it is to a place in the middle of the path, or 0. */
  const reaches = (x: number, z: number, i: number, h: number) => { const f = FANS[i].pos, dx = Math.sin(h), dz = -Math.cos(h), along = (x - f[0]) * dx + (z - f[2]) * dz; return along > 2 && Math.abs((x - f[0]) * dz - (z - f[2]) * dx) < 0.8 ? along : 0; };
  return {
    mesh,
    frame(state) {
      /* When he lies there as a ball, nothing may hide him. */ const calm = state.boss && (state.boss.act === "crumple" || state.boss.solid && state.boss.act !== "stuck" || !state.boss.solid && state.boss.size < 1 || state.boss.act === "jailed") ? 0 : 1, fan = (i: number) => state.props[i], there = (i: number) => state.props[FANS.length + i];
      for (const i of [1, 0]) {
        const p = fan(i); if (!p) continue; const h = FANS[i].base + p.on * Math.PI / 2; let far = WIND.far, right = 0;
        BOARDS.forEach((b, k) => { const l = there(k).on > 0.5 ? reaches(b.pos[0], b.pos[2], i, h) : 0; if (l) { far = l - 0.1; right = 1; } });
        // The first fan is right too when the second one takes his wind over.
        if (!i && !right && (fan(1).cool ?? 0) > 0.5) { const l = reaches(MEET[0], MEET[2], 0, h); if (l) { far = l + 1.6; right = 0.55; } }
        lane[i].set(FANS[i].pos[0], FANS[i].pos[2], h, p.left * (p.cool ?? 0) * calm); goal[i].x = far; goal[i].y = right;
      }
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
