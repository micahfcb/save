/** Soap bubbles that sail through the room, and the steam before the walls. */
import { CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, SphereGeometry, BackSide } from "three";
import { SHADE, calm, look } from "../../kit.ts";

export function createAir(many: number): { mesh: Mesh; dispose(): void } {
  const g = new InstancedBufferGeometry(), own = new Float32Array(many * 4); for (let i = 0; i < many; i++) { const r = (k: number) => { const x = Math.sin((i + 1) * k) * 43758.5; return x - Math.floor(x); }, a = r(12.9) * Math.PI * 2, d = 6 + r(78.2) * 20; own.set([Math.sin(a) * d, Math.cos(a) * d, r(37.7), r(5.3)], i * 4); }
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setAttribute("aOwn", new InstancedBufferAttribute(own, 4)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = many;
  const m = new ShaderMaterial({ name: "soap bubbles", transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { ...look }, vertexShader: `${SHADE}
    attribute vec4 aOwn; varying vec2 vAt; varying vec3 vW; varying float vOwn; void main() { float up = fract(aOwn.z + uTime * .022 * (.7 + aOwn.w)), big = (.13 + .34 * aOwn.w * aOwn.w) * smoothstep(0., .08, up) * (1. - smoothstep(.96, 1., up)); vec3 at = vec3(aOwn.x, .6 + up * 12., aOwn.y) + vec3(sin(uTime * .7 + aOwn.w * 40.), 0., cos(uTime * .6 + aOwn.w * 60.)) * (.4 + .8 * up); vAt = position.xy; vW = at; vOwn = aOwn.w;
      vec4 p = viewMatrix * vec4(at, 1.); p.xy += position.xy * big * (1. + .05 * sin(uTime * 3. + aOwn.w * 20. + vec2(0., 1.6))) * smoothstep(3., 6., -p.z); gl_Position = projectionMatrix * p; }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec2 vAt; varying vec3 vW; varying float vOwn; void main() { float d = length(vAt); if (d > 1.) discard; float rim = smoothstep(.55, .97, d) * (1. - smoothstep(.96, 1., d)), shine = 1. - smoothstep(.10, .20, distance(vAt * vec2(1., 1.5), vec2(-.36, .66))), low = 1. - smoothstep(.05, .12, distance(vAt, vec2(.42, -.45)));
      vec3 film = .55 + .45 * cos(6.283 * (vec3(0., .33, .67) + d * 1.4 + vAt.y * .5 + vOwn * 3.)); vec4 c = vec4(film * (rim * .85 + .05) + vec3(1.5) * (shine + low * .5), .05 + rim * .45 + shine * .8); gl_FragColor = shadeBlend(c, vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "soap bubbles"; mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = !calm(); return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
/** Behind and above everything: warm steam. */
export function createSteam(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 20, 10), m = new ShaderMaterial({ name: "steam", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vP; void main() { vec3 d = normalize(vP); gl_FragColor = vec4(shadeGrade(mix(uHazeColor, uHazeKey, pow(max(dot(d, uKey), 0.), 2.))), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
