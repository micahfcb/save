/** The dark ceiling with its rafters above everything, and small bright sparks of dust that drift in the light of the lanterns. */
import { BackSide, BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, calm, look } from "../../kit.ts";

const rolls = (i: number, k: number) => { const x = Math.sin((i + 1) * k) * 43758.5; return x - Math.floor(x); };
export function createCeiling(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(90, 24, 12), m = new ShaderMaterial({ name: "ceiling", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vP; void main() { vec3 d = normalize(vP); vec2 q = d.xz / max(d.y, .12) * 1.4; float beam = smoothstep(.36, .42, abs(fract(q.x) - .5)), cross1 = smoothstep(.44, .47, abs(fract(q.y * .5) - .5)); vec3 c = mix(vec3(.085, .042, .038), vec3(.20, .092, .055), max(beam, cross1)) * (1. - .35 * smoothstep(.2, .9, d.y)); c = mix(vec3(.23, .115, .085), c, smoothstep(.02, .38, d.y)); gl_FragColor = vec4(shadeGrade(c), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "ceiling"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
export function createMotes(many: number): { mesh: Mesh; dispose(): void } {
  const g = new InstancedBufferGeometry(), own = new Float32Array(many * 4); for (let i = 0; i < many; i++) { const a = rolls(i, 12.9) * Math.PI * 2, d = 4 + rolls(i, 78.2) * 19; own.set([Math.sin(a) * d, Math.cos(a) * d, rolls(i, 37.7), rolls(i, 5.3)], i * 4); }
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, 0, 0, -1, 0, 1, 0, 0, 0, 1, 0]), 3)); g.setAttribute("aOwn", new InstancedBufferAttribute(own, 4)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = many;
  const m = new ShaderMaterial({ name: "motes", transparent: true, depthWrite: false, side: DoubleSide, premultipliedAlpha: true, uniforms: { ...look }, vertexShader: `${SHADE}
    attribute vec4 aOwn; varying vec3 vW; varying vec2 vAt; void main() { vAt = position.xy; float up = fract(aOwn.z + uTime * .014 * (.5 + aOwn.w)); vec3 at = vec3(aOwn.x, .3 + up * 8., aOwn.y) + vec3(sin(uTime * .5 + aOwn.w * 40.), 0., cos(uTime * .4 + aOwn.w * 60.)); vW = at; vec4 p = viewMatrix * vec4(at, 1.); float big = (.03 + .05 * aOwn.w) * smoothstep(0., .1, up) * (1. - smoothstep(.8, 1., up)); p.xy += position.xy * big * 1.8 * smoothstep(5., 9., -p.z); gl_Position = projectionMatrix * p; }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vW; varying vec2 vAt; void main() { gl_FragColor = shadeBlend(vec4(vec3(1.5, .95, .42) * .5 * (1. - smoothstep(.1, 1., abs(vAt.x) + abs(vAt.y))), 0.), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "motes"; mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = !calm(); return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
