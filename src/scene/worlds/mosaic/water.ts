/** The sea itself: bright water above and blue depth around, long soft rays of colored light from the great window, and bubbles. */
import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, calm, look } from "../../kit.ts";
import { WATER } from "./tiles.ts";

const END = "#include <tonemapping_fragment>\n#include <colorspace_fragment>";
export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "sea", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${WATER}
    varying vec3 vP; void main() { vec3 d = normalize(vP); float up = max(d.y, 0.), sun = max(dot(d, uKey), 0.);
      vec3 col = mix(uHazeColor, uSkyHigh, smoothstep(0., .55, up)); col = mix(col, uSkyLow * 1.25, smoothstep(.45, 1., up) * .8 + pow(sun, 5.) * .5);
      // The surface from below: a net of light that gets smaller toward the horizon.
      col += uKeyColor * waterNet(d.xz / max(d.y, .12) * 2.2) * smoothstep(.16, .6, up) * .42;
      gl_FragColor = vec4(shadeGrade(col), 1.);
      ${END.replace("\n", "\n      ")}
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}

export type Ray = { from: [number, number, number]; to: [number, number, number]; wide: number; color: readonly number[] };
/** Each ray is one long pane that turns its face to the camera. */
export function createRays(rays: readonly Ray[]): { mesh: Mesh; dispose(): void } {
  const g = new BufferGeometry(), a: number[] = [], b: number[] = [], c: number[] = [], k: number[] = [], index: number[] = [];
  rays.forEach((r, i) => { for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { a.push(...r.from); b.push(...r.to); c.push(...r.color); k.push(u, v, r.wide, i); } index.push(...[0, 1, 2, 0, 2, 3].map((q) => q + i * 4)); });
  for (const [name, data, size] of [["position", a, 3], ["aTo", b, 3], ["aColor", c, 3], ["aAt", k, 4]] as const) g.setAttribute(name, new BufferAttribute(new Float32Array(data), size)); g.setIndex(index);
  const m = new ShaderMaterial({ name: "rays", transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { ...look }, vertexShader: `${SHADE}
    attribute vec3 aTo, aColor; attribute vec4 aAt; varying vec3 vC; varying vec2 vAt; void main() { vec3 p = mix(position, aTo, aAt.y), side = normalize(cross(aTo - position, cameraPosition - p)); vAt = aAt.xy; vC = aColor * (.75 + .25 * sin(uTime * (.35 + aAt.w * .07) + aAt.w * 2.1)); gl_Position = projectionMatrix * viewMatrix * vec4(p + side * aAt.x * aAt.z * mix(.45, 1., aAt.y), 1.); }`, fragmentShader: `
    varying vec3 vC; varying vec2 vAt; void main() { float s = 1. - vAt.x * vAt.x; gl_FragColor = vec4(vC * s * s * (1. - smoothstep(.55, 1., vAt.y)) * smoothstep(.12, .6, vAt.y), 1.);
      ${END.replace("\n", "\n      ")}
    }` }), mesh = new Mesh(g, m); mesh.name = "rays"; mesh.frustumCulled = false; mesh.renderOrder = 3; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}

/** Bubbles rise in a few loose chains, and wobble. They never end and need nothing from the processor. */
export function createBubbles(springs: readonly (readonly [number, number])[], each: number): { mesh: Mesh; dispose(): void } {
  const g = new InstancedBufferGeometry(), own = new Float32Array(springs.length * each * 4); springs.forEach(([x, z], s) => { for (let i = 0; i < each; i++) { const r = Math.sin((s * each + i) * 12.9898) * 43758.5; own.set([x, z, i / each + (r - Math.floor(r)) * 0.09, r - Math.floor(r)], (s * each + i) * 4); } });
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setAttribute("aOwn", new InstancedBufferAttribute(own, 4)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = springs.length * each;
  const m = new ShaderMaterial({ name: "bubbles", transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { ...look }, vertexShader: `${SHADE}
    attribute vec4 aOwn; varying vec2 vAt; varying vec3 vW; void main() { float up = fract(aOwn.z + uTime * .055), big = (.07 + .17 * aOwn.w * aOwn.w) * smoothstep(0., .06, up) * (.8 + .5 * up); vec3 at = vec3(aOwn.x, up * 13., aOwn.y) + vec3(sin(uTime * 1.3 + aOwn.w * 40. + up * 9.), 0., cos(uTime * 1.1 + aOwn.w * 60. + up * 8.)) * (.12 + .5 * up);
      vAt = position.xy; vW = at; vec4 p = viewMatrix * vec4(at, 1.); p.xy += position.xy * big * smoothstep(2.5, 5., -p.z); gl_Position = projectionMatrix * p; }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec2 vAt; varying vec3 vW; void main() { float d = length(vAt); if (d > 1.) discard; float rim = smoothstep(.55, .95, d) * (1. - smoothstep(.93, 1., d)), dot1 = 1. - smoothstep(.12, .24, distance(vAt, vec2(-.36, .40))), low = smoothstep(.5, .9, d) * (1. - smoothstep(-.7, .2, vAt.y));
      vec4 c = vec4(vec3(.75, .95, 1.) * (rim * .75 + low * .25) + vec3(1.4) * dot1, .10 + rim * .5 + dot1 * .8); gl_FragColor = shadeBlend(c, vW);
      ${END.replace("\n", "\n      ")}
    }` }), mesh = new Mesh(g, m); mesh.name = "bubbles"; mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = !calm(); return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
