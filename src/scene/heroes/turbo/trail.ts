/** The track of his zigzag: a strip of checks on the ground behind him, cyan and cream with a dark edge, that fades from its old end. One draw call. */
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, ShaderMaterial } from "three";
import { SHADE, look } from "../../kit.ts";
import type { HeroPart } from "../types.ts";

/** Points of the strip, how long one stays (seconds), half its width. */
const MANY = 48, LIFE = 0.75, HALF = 0.55, GAP = 0.28;
export function createTrail(): HeroPart {
  const g = new BufferGeometry(), pos = new Float32Array(MANY * 6), data = new Float32Array(MANY * 6), at = new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage), more = new BufferAttribute(data, 3).setUsage(DynamicDrawUsage), index: number[] = []; for (let i = 0; i < MANY - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  g.setAttribute("position", at); g.setAttribute("aData", more); g.setIndex(index);
  const m = new ShaderMaterial({ name: "zigzag", transparent: true, premultipliedAlpha: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { ...look }, vertexShader: "attribute vec3 aData; varying vec3 vData, vW; void main() { vData = aData; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vData, vW; void main() { if (vData.z <= 0.) discard; float side = abs(vData.x), age = vData.z, wide = .35 + .65 * age; if (side > wide) discard; vec2 q = vec2(vData.x * 1.5, vData.y * 1.6), w = fwidth(q) * .7 + 1e-4, a = clamp((abs(fract(q - .5) - .5) - .25) / w + .5, 0., 1.);
      vec3 c = mix(vec3(.10, .75, .95), vec3(1., .96, .85), abs(a.x - a.y)); c = mix(c, vec3(.03, .05, .12), smoothstep(wide - .16, wide - .10, side)); float k = smoothstep(0., .35, age) * .95; gl_FragColor = shadeBlend(vec4(c * (.75 + .35 * age) * k, k), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "zigzag"; mesh.frustumCulled = false; mesh.renderOrder = 3;
  const list: { x: number; z: number; far: number; born: number }[] = []; let far = 0, was = 0;
  return {
    root: mesh, async prepare() { mesh.visible = true; list.length = 0; far = 0; data.fill(0); more.needsUpdate = true; },
    frame(_m, shots, _state, _dt, time) {
      const s = shots.find((x) => x.act === "zoom"), end = list[list.length - 1]; if (s) { const d = end && s.id === was ? Math.hypot(s.pos[0] - end.x, s.pos[2] - end.z) : 0; if (s.id !== was) { list.length = 0; was = s.id; } if (!list.length || d > GAP) { far += d; list.push({ x: s.pos[0], z: s.pos[2], far, born: time }); if (list.length > MANY) list.shift(); } }
      while (list.length && time - list[0].born > LIFE) list.shift(); mesh.visible = list.length > 1; if (!mesh.visible) return;
      for (let i = 0; i < MANY; i++) {
        const k = Math.min(i, list.length - 1), p = list[k], a = list[Math.max(0, k - 1)], b = list[Math.min(list.length - 1, k + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, age = 1 - (time - p.born) / LIFE; for (const q of [0, 1]) { const sign = q ? 1 : -1, o = (i * 2 + q) * 3; pos[o] = p.x - (dz / l) * HALF * sign; pos[o + 1] = 0.05; pos[o + 2] = p.z + (dx / l) * HALF * sign; data[o] = sign; data[o + 1] = p.far; data[o + 2] = age; }
      }
      at.needsUpdate = more.needsUpdate = true;
    },
    clear() { g.dispose(); m.dispose(); },
  };
}
