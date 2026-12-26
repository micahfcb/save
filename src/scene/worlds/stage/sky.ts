/** The hall: velvet curtains all around with a scalloped edge and gold fringe, the dark roof above them, and wide beams of light that swing slowly through it. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

export function createSky(): { mesh: Mesh; joy: { value: number }; dispose(): void } {
  const joy = { value: 0 }, g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "stage hall", side: BackSide, depthWrite: false, uniforms: { ...look, uJoy: joy }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vP; uniform float uJoy;
    void main() {
      vec3 d = normalize(vP); float a = atan(d.x, -d.z), h = d.y / max(length(d.xz), .05);
      // Heavy folds. They are not even, and they gather below the valance.
      float w = a * 30. + sin(a * 9.) * 1.6 + sin(a * 4. + 1.) * 1.2, fold = .5 + .5 * sin(w), deep = pow(fold, .7), lean = cos(w);
      vec3 cloth = vec3(.29, .018, .090) * (.16 + .95 * deep) + vec3(.55, .10, .20) * pow(max(lean, 0.), 5.) * .42 * deep;
      float glow = exp(-max(h, 0.) * 3.2); cloth *= .42 + 1.05 * glow; cloth += vec3(.02, .10, .12) * glow * .5;
      // The valance: half rounds with a fringe of gold.
      float s = a * 7.0028, i = fract(s) - .5, low = .40 + .10 * (1. - 4. * i * i) * -1. + .035, f2 = .5 + .5 * sin(i * 34.), soft = fwidth(h) + .0015;
      vec3 val = vec3(.36, .022, .10) * (.35 + .8 * f2) + vec3(.6, .14, .22) * pow(f2, 6.) * .28; float gold = smoothstep(low - soft, low + soft, h) * (1. - smoothstep(low + .028, low + .028 + soft, h));
      vec3 col = mix(cloth, val, smoothstep(low - soft, low + soft, h)); col = mix(col, vec3(1.05, .62, .18) * (.45 + .55 * abs(sin(a * 260.))), gold);
      col *= 1. - .55 * smoothstep(low - .10, low, h) * (1. - smoothstep(low - soft, low + soft, h));
      // The roof, its bars, and the beams from it.
      vec3 roof = mix(vec3(.030, .022, .060), vec3(.012, .012, .030), smoothstep(.6, 1.6, h)); col = mix(col, roof, smoothstep(.60 - soft, .60 + soft, h)); float bar = 1. - smoothstep(.0, .010 + soft, abs(h - .62)); col = mix(col, vec3(.50, .55, .66), bar * .8);
      for (int k = 0; k < 5; k++) { float q = float(k), at = -1.9 + q * .95 + .20 * sin(uTime * (.21 + q * .03) + q * 2.1), top = 1.15, x = a - at - (h - top) * (.34 * sin(uTime * .17 + q * 1.7)), wide = .018 + .10 * max(top - h, 0.); float b = exp(-x * x / (wide * wide)) * smoothstep(-.05, .25, h) * (1. - smoothstep(top - .02, top + .02, h)); vec3 hue = k == 0 || k == 3 ? vec3(.95, .58, .20) : k == 1 || k == 4 ? vec3(.16, .75, .78) : vec3(.85, .82, .95); col += hue * b * (.30 + .22 * uJoy); }
      // Lamps on the bar.
      float l = a * 5.0929 + .5, li = floor(l); vec2 e = vec2((fract(l) - .5) / 5.0929, h - .655); float lamp = 1. - smoothstep(.016, .022, length(e)); col += (mod(li + 60., 3.) < .5 ? vec3(2.4, 1.5, .6) : mod(li + 60., 3.) < 1.5 ? vec3(.6, 2., 2.1) : vec3(2., 1.7, 2.2)) * (lamp + .12 * exp(-dot(e, e) * 900.));
      if (h < 0.) col = mix(vec3(.10, .02, .05), col, smoothstep(-.06, 0., h));
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, joy, dispose() { g.dispose(); m.dispose(); } };
}
