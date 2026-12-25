/** The classroom far behind the boards, soft as in a photo from near: a pale wall, tall bright windows on the left, and dust that drifts in the light. */
import { AdditiveBlending, BackSide, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, calm, look } from "../../kit.ts";
import { PANES } from "./light.ts";

export function createRoom(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "classroom", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vP;
    /** A soft bright window in the direction a (around) and h (up). */
    float pane(float a, float h, float at) { float x = abs(a - at); return (1. - smoothstep(.13, .19, x)) * smoothstep(.012, .034, x) * smoothstep(.16, .24, h) * (1. - smoothstep(.80, .92, h)) * smoothstep(.02, .10, abs(fract(h * 5.2) - .5) + .02); }
    void main() {
      vec3 d = normalize(vP); float h = max(d.y, 0.) / max(length(d.xz), .2), a = atan(d.x, -d.z), left = max(dot(normalize(d.xz), normalize(uKey.xz)), 0.);
      vec3 wall = mix(uHazeColor, uSkyHigh, smoothstep(.05, 1.1, h)) * (1. + .30 * left * left);
      // The light of the windows lies on the wall too, in slanted panes, all far out of focus.
      vec2 q = vec2((a + h * .5) * 1.75 + .1, (h - a * .16) * 2.6 + .25); float lit = smoothstep(.03, .13, abs(fract(q.x) - .5)) * smoothstep(.03, .12, abs(fract(q.y) - .5)) * smoothstep(.03, .10, abs(fract(q.x + .5) - .5)) * smoothstep(-.75, -.25, a) * (1. - smoothstep(1.5, 2.2, a));
      wall *= mix(vec3(.80, .78, .84), vec3(1.55, 1.36, 1.10), lit);
      float w = 0.; for (int i = 0; i < 4; i++) w = max(w, pane(a, h, -1.02 - float(i) * .46)); vec3 col = wall + uKeyColor * w * 1.25;
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}

/** Chalk dust in the air. It shows only where the light of a pane goes through. */
export function createDust(many: number): { mesh: Mesh; dispose(): void } {
  const g = new InstancedBufferGeometry(), own = new Float32Array(many * 4); let s = 9; const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < many; i++) own.set([(roll() - 0.5) * 42, roll(), (roll() - 0.5) * 42, roll()], i * 4);
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setAttribute("aOwn", new InstancedBufferAttribute(own, 4)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = many;
  const m = new ShaderMaterial({ name: "dust", transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...look }, vertexShader: `${SHADE}
    ${PANES}
    attribute vec4 aOwn; varying vec2 vAt; varying float vLit; void main() { float t = uTime * .05; vec3 at = aOwn.xyz + vec3(sin(t * 3. + aOwn.w * 40.), 0., cos(t * 2.3 + aOwn.w * 70.)) * .9; at.y = fract(aOwn.y - t * (.12 + .2 * aOwn.w)) * 8.; vAt = position.xy; vec4 p = viewMatrix * vec4(at, 1.); vLit = panesAt(at) * smoothstep(2., 6., -p.z) * smoothstep(0., 1., at.y) * (1. - smoothstep(6.5, 8., at.y)); p.xy += position.xy * (.018 + .035 * aOwn.w * aOwn.w); gl_Position = vLit > .01 ? projectionMatrix * p : vec4(2., 2., 2., 1.); }`, fragmentShader: `
    varying vec2 vAt; varying float vLit; void main() { float d = 1. - smoothstep(0., 1., length(vAt)); gl_FragColor = vec4(vec3(1., .93, .8) * d * vLit * .55, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "dust in light"; mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = !calm(); return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
