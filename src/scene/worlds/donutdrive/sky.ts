/** The wall of the shop: shelf over shelf of warm donuts under small lamps, wood between them, and on the left the big window with the sunrise and the roofs of the town. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "bakery wall", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vP; float h1(float n) { return fract(sin(n * 91.7) * 4375.5); }
    vec3 icing(float r) { return r < .22 ? vec3(1., .24, .46) : r < .40 ? vec3(.10, .025, .012) : r < .58 ? vec3(.95, .87, .72) : r < .72 ? vec3(.47, .30, .87) : r < .86 ? vec3(.27, .69, .53) : vec3(1., .67, .14); }
    void main() {
      vec3 d = normalize(vP); float a = atan(d.x, -d.z), h = d.y / max(length(d.xz), .05), w = fwidth(h) + .0008;
      // Wood behind everything.
      float board = a * 26., g = fract(board); vec3 col = mix(vec3(.30, .135, .052), vec3(.40, .20, .085), h1(floor(board) + 60.)) * (.86 + .14 * sin(h * 90. + sin(board) * 4.)); col *= .72 + .28 * smoothstep(0., .06, min(g, 1. - g));
      // Shelves: each with a row of donuts that lean against the wall, and light from above.
      float low = .085, row = .150, y = (h - low) / row, n = floor(y), f = fract(y);
      if (y > 0. && n < 5.) {
        col = mix(col * .55, vec3(.80, .46, .18), .38 + .42 * smoothstep(.2, 1., f)); float q = a * 8.5943 * 1.35 + n * .37, i = floor(q), x = (fract(q) - .5) / (8.5943 * 1.35), id = h1(i * 3.1 + n * 17.), up = (f - .43) * row; vec2 e = vec2(x, up) / .047; float r = length(e);
        if (id > .10) { float ring = abs(r - .66), s = .34, on = 1. - smoothstep(s - w * 14., s + w * 14., ring); vec3 nn = normalize(vec3(e / max(r, .01) * (r - .66) / s, sqrt(max(1. - pow(ring / s, 2.), .02)))); float wave = .235 + .035 * sin(atan(e.y, e.x) * 7. + id * 40.), ice = 1. - smoothstep(wave, wave + .03, ring); vec3 c = mix(vec3(.62, .27, .075), icing(fract(id * 7.3)), ice); float li = .48 + .62 * max(dot(nn, normalize(vec3(-.35, .8, .5))), 0.); c = c * li * 1.25 + ice * pow(max(dot(nn, normalize(vec3(-.25, .62, .75))), 0.), 26.) * .8; if (fract(id * 31.) > .5 && ice > .5) { vec2 z = e * 9. + id * 9.; float k = h1(dot(floor(z), vec2(7., 131.))); c = mix(c, k > .9 ? vec3(1., .75, .1) : k > .8 ? vec3(1.) : vec3(.2, .5, .95), step(.72, k) * (1. - smoothstep(.2, .34, length(fract(z) - .5)))); } float sh = 1. - smoothstep(.30, .55, abs(length((e - vec2(.14, -.12))) - .66)); col *= 1. - .45 * sh; col = mix(col, c, on); }
        float plank = 1. - smoothstep(.10, .10 + w / row * 1.5, f); col = mix(col, vec3(.66, .34, .13) * (.55 + .9 * smoothstep(0., .1, f)), plank); }
      if (h < low) col = vec3(.34, .60, .50) * (.55 + .6 * smoothstep(-.02, low, h)) * (.92 + .08 * step(.5, fract(a * 20.)));
      // The top: a scalloped awning in pink and cream.
      float top = low + row * 5., s = a * 9.549, sc = fract(s) - .5, hem = top - .02 - .055 * sqrt(max(1. - 4. * sc * sc, 0.)); float awn = smoothstep(hem - w, hem + w, h); vec3 cloth = mix(vec3(.95, .86, .72), vec3(.93, .30, .48), step(.5, fract(s * .5))) * (.62 + .5 * smoothstep(top + .35, top - .05, h)); col = mix(col * (1. - .35 * smoothstep(hem - .09, hem, h) * (1. - awn)), cloth, awn); if (h > top + .34) col = mix(vec3(.62, .42, .26), vec3(.36, .22, .15), smoothstep(.3, 1.6, h - top));
      // The window.
      vec2 q = vec2(a + 1.02, h - .47), b = vec2(.44, .35); vec2 ab = abs(q); float inn = step(ab.x, b.x) * step(ab.y, b.y);
      if (ab.x < b.x + .035 && ab.y < b.y + .035) { vec3 dawn = mix(vec3(1.45, .84, .42), vec3(.52, .74, 1.02), smoothstep(-.30, .32, q.y)); dawn += vec3(1.6, 1.0, .45) * exp(-dot(q - vec2(.10, -.15), q - vec2(.10, -.15)) * 26.); float roof = -.24 + .05 * abs(fract(a * 9.) - .5) * 2. * step(.4, h1(floor(a * 9.) + 40.)) + .05 * h1(floor(a * 9.) + 9.); dawn = mix(dawn, vec3(.50, .30, .36), 1. - smoothstep(roof - w, roof + w, q.y)); float bar = max(1. - smoothstep(.008, .010 + w, abs(abs(q.x) - .147)), 1. - smoothstep(.008, .010 + w, abs(q.y - .05))); vec3 frame = vec3(.95, .88, .76); col = mix(frame * .9, mix(dawn, frame, bar), inn); }
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
