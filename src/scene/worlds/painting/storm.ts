/**
 * Rain in short strokes of thin paint, and lightning far away. One draw call. The rain is a block of strokes around the camera that
 * repeats, so it never ends and needs nothing from the processor. Nothing falls close to the eye. With reduced motion there is neither
 * rain nor lightning: the wet stones and the sky still tell of the storm.
 */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial, Vector3, Vector4 } from "three";
import { SHADE, look } from "../../shade.ts";
import { calm } from "../../kit.ts";
import type { Weather } from "./mood.ts";
import { dice } from "./plan.ts";

/** Side of the block and its height, in meters. */
const WIDE = 26, HIGH = 11;
/** Seconds between two flashes, at least. Each is one slow, weak swell of light: hard flicker can hurt people, and a storm must not scare small children. */
const PAUSE = 9;
/** Places that stay free of rain on the screen: the hero, the boss, the target and the two newest warnings. */
const FREE = 5;

const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aDrop; uniform vec3 uEye; uniform vec4 uFree[${FREE}]; varying vec2 vAt; varying float vShow, vBend;
void main() {
  float speed = 10. + 4. * aDrop.w, fall = uTime * speed; vec3 wind = vec3(.36 + .16 * aDrop.x, -1., .14);
  vec3 size = vec3(${WIDE.toFixed(1)}, ${HIGH.toFixed(1)}, ${WIDE.toFixed(1)}), low = vec3(uEye.x, 0., uEye.z) - vec3(size.x * .5, 0., size.z * .5);
  vec3 p = low + mod(aDrop.xyz * size + wind * fall - low, size);
  float far = distance(p, uEye), k = fract(aDrop.w * 7.3), long_ = .14 + .55 * k * k;
  vec3 way = normalize(wind), side = normalize(cross(way, uEye - p));
  vAt = position.xy; vBend = (fract(aDrop.w * 13.7) - .5) * 1.5;
  vShow = smoothstep(4., 7., far) * (1. - smoothstep(10., 14., far)) * (.45 + .55 * fract(aDrop.w * 3.1));
  mat4 toScreen = projectionMatrix * viewMatrix; vec4 at = toScreen * vec4(p, 1.);
  for (int i = 0; i < ${FREE}; i++) {
    if (uFree[i].w <= 0.) continue;
    vec4 c = toScreen * vec4(uFree[i].xyz, 1.); vec2 off = (at.xy / at.w - c.xy / c.w) * c.w / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
    vShow *= smoothstep(uFree[i].w, uFree[i].w * 1.5, length(off));
  }
  // Two and a half times as wide as the stroke, so that it has room to bend.
  gl_Position = toScreen * vec4(p + way * position.y * long_ + side * position.x * 2.5 * (.007 + .0011 * far), 1.);
}`;
const FRAGMENT = /* glsl */ `
uniform vec3 uDrop; varying vec2 vAt; varying float vShow, vBend;
void main() {
  // Thin at both ends like a stroke of a small brush, and drier toward the end.
  float y = vAt.y, wide = 1. - y * y, x = vAt.x * 2.5 - vBend * (1. - y * y) + vBend * .5, a = max(0., 1. - x * x / max(wide, .01)) * (.75 + .25 * y) * vShow; if (a < .01) discard;
  gl_FragColor = vec4(uDrop * a, 1.);
  #include <colorspace_fragment>
}`;

export function createStorm(low: boolean): Weather {
  const still = calm(), free = Array.from({ length: FREE }, () => new Vector4()), n = low ? 520 : 900, d = dice(41), corner = new Float32Array(n * 12), drop = new Float32Array(n * 16), index: number[] = [];
  for (let i = 0; i < n; i++) {
    const own = [d(), d(), d(), d()]; corner.set([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], i * 12); for (let k = 0; k < 4; k++) drop.set(own, (i * 4 + k) * 4);
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(corner, 3)); g.setAttribute("aDrop", new BufferAttribute(drop, 4)); g.setIndex(index);
  const m = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...look, uEye: { value: new Vector3() }, uFree: { value: free }, uDrop: { value: new Color(0.15, 0.23, 0.24) } } });
  const root = new Mesh(g, m); root.name = "rain"; root.visible = !still; root.frustumCulled = false; root.renderOrder = 6;
  let next = 5, t = 9;
  return {
    root,
    frame(dt, state, eye) {
      const hero = state.units.find((u) => u.id === state.active), boss = state.boss, target = state.units.find((u) => u.id === state.target);
      if (hero) free[0].set(hero.pos[0], 0.8, hero.pos[2], 1.2); else free[0].w = 0;
      if (boss) free[1].set(boss.pos[0], boss.pos[1] + 1.3 * boss.size, boss.pos[2], 0.6 + 1.5 * boss.size); else free[1].w = 0;
      if (target) free[2].set(target.pos[0], target.pos[1] + 0.6, target.pos[2], 1); else free[2].w = 0;
      for (let i = 0; i < 2; i++) {
        const w = state.warnings[state.warnings.length - 1 - i], to = w?.shape.kind === "line" ? w.shape.to : w?.pos;
        if (w && to) free[3 + i].set((w.pos[0] + to[0]) / 2, 0, (w.pos[2] + to[2]) / 2, w.shape.kind === "ring" ? w.shape.r : Math.hypot(to[0] - w.pos[0], to[2] - w.pos[2]) / 2); else free[3 + i].w = 0;
      }
      m.uniforms.uEye.value.copy(eye); t += dt; next -= dt; if (next < 0) { next = PAUSE + d() * 7; t = 0; }
      return still ? 0 : Math.sin(Math.min(1, t / 0.9) * Math.PI / 2) ** 2 * Math.exp(-Math.max(0, t - 0.9) * 1.4);
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
