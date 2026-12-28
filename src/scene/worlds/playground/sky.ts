/** A clear October sky: pale gold low down, blue above, torn clouds that the wind drives along, the roofs of a small town and the woods behind them. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { PARK } from "./yard.ts";

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "playground sky", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${PARK}
    varying vec3 vP;
    float grit(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float puff(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(grit(i), grit(i + vec2(1., 0.)), f.x), mix(grit(i + vec2(0., 1.)), grit(i + 1.), f.x), f.y); }
    float cloud(vec2 p) { return puff(p) * .52 + puff(p * 2.1 + 3.) * .28 + puff(p * 4.3 + 9.) * .13 + puff(p * 9.1) * .07; }
    void main() {
      vec3 d = normalize(vP); float a = atan(d.x, -d.z), h = d.y; vec3 col = parkSky(vec3(d.x, max(h, 0.), d.z));
      col = mix(vec3(1.17,.83,.43),vec3(.137,.389,.52),smoothstep(.05,.44,h));
      float sun = distance(d,normalize(vec3(-.38,.31,-1.)));
      col += vec3(.98,.64,.22)*(1.-smoothstep(.143,.15,sun))
        + vec3(.22,.12,.01)*(1.-smoothstep(.15,.23,sun));
      vec2 q = d.xz / max(h + .16, .05) * 1.15 + vec2(-uTime * .012, uTime * .003); float c = cloud(q), lit = cloud(q + normalize(uKey.xz) * .22), k = smoothstep(.59, .61, c) * smoothstep(.03, .16, h);
      col = mix(col, mix(vec3(.70, .74, .80), vec3(1.42, 1.28, 1.08), smoothstep(-.10, .16, c - lit + .02)), k * .66);
      // Far woods, and before them a row of houses with lit fronts.
      float soft = fwidth(h) * .8 + .0005, woods = .058 + .020 * puff(vec2(a * 9., 1.)) + .014 * puff(vec2(a * 31., 4.)); vec3 tree = mix(vec3(.46, .40, .30), vec3(.72, .48, .22), puff(vec2(a * 14., h * 60.))); col = mix(col, tree, (1. - smoothstep(woods - soft, woods + soft, h)) * .9);
      float n = a * 11., i = floor(n), f = fract(n), tall = .022 + .018 * grit(vec2(i, 2.)), roof = tall + .016 * (1. - abs(f - .5) * 2.) ; float has = step(.42, grit(vec2(i, 7.)));
      vec3 wall = mix(vec3(.95, .82, .62), vec3(.80, .56, .44), grit(vec2(i, 5.))), tiles = mix(vec3(.55, .24, .16), vec3(.34, .30, .34), step(.6, grit(vec2(i, 9.)))); col = mix(col, tiles, has * (1. - smoothstep(roof - soft, roof + soft, h))); vec2 w = abs(vec2(fract(f * 4.) - .5, fract(h * 90.) - .5)); wall = mix(wall, vec3(.30, .36, .44), step(max(w.x * 1.2, w.y), .22) * step(.12, f) * step(f, .88)); col = mix(col, wall, has * (1. - smoothstep(tall - soft, tall + soft, h)));
      col = mix(col, vec3(.19, .16, .14), 1. - smoothstep(.012 - soft, .012 + soft, h - .004 * puff(vec2(a * 60., 0.))));
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
