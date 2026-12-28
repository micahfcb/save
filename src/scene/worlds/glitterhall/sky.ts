/** The dome over the hall: gold ribs, a painted evening sky between them with small gold stars, and the soft dots of the great mirror ball that drift over it. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(140, 24, 12), m = new ShaderMaterial({ name: "dome", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vP;
    vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
    void main() {
      vec3 d = normalize(vP); float h = max(d.y, 0.), a = atan(d.x, -d.z), k = a / 6.28318 * 16., side = abs(fract(k + .5) - .5), w = fwidth(d.y) + .002;
      vec3 col = mix(uSkyLow, uSkyHigh, smoothstep(.08, .66, h));
      // Painted stars, larger toward the top.
      vec2 q = vec2(a * 9., h * 13.), c = floor(q), o = hash2(c), f = q - c - .25 - .5 * o; float r = .05 + .07 * o.x; col += vec3(1.1, .78, .36) * (1. - smoothstep(r * .5, r + .03, length(f))) * step(.45, o.y) * smoothstep(.16, .3, h) * .8;
      // Dots of light, slow.
      vec2 u = vec2(a * 5. + uTime * .035, h * 8. + .3 * sin(a * 2.)), e = floor(u), z = hash2(e + 7.), y = u - e - .3 - .4 * z; col += mix(vec3(.9, .35, .6), vec3(1., .7, .5), z.x) * (1. - smoothstep(.06, .24, length(y))) * .16;
      // Ribs and rings.
      float rib = 1. - smoothstep(.035, .035 + .02 + w * 3., side), ring = 1. - smoothstep(.008, .010 + w, min(abs(h - .47), abs(h - .72))); vec3 gold = vec3(.85, .50, .17) * (.55 + .7 * smoothstep(.9, .1, abs(fract(h * 3.) - .5) * 2.));
      col = mix(col, gold, max(rib, ring) * .8); col += vec3(1.5, .95, .55) * smoothstep(.80, 1., d.y) * .8;
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
