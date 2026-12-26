/** The country behind the castle is one long tapestry: a sky of golden silk, a stitched sun with many rays, clouds in curls, and three rows of hills, each stitched in another direction. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { WEAVE } from "./weave.ts";

const SKY = /* glsl */ `
float skyHash(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 437.55); }
float curl(vec2 p, float r) { float d = length(p), a = atan(p.y, p.x); return (1. - smoothstep(.0, .012, abs(fract(d / r * 2.2 - a / 6.283) - .5) * r * .5 - .004)) * step(d, r); }
/** A cloud of round bows on a flat base. x, y: from its middle. */
float cloud(vec2 p, float w) { float d = max(-(p.y), 0.) * 90.; float k = 9.; for (int i = 0; i < 5; i++) { float f = float(i) - 2.; k = min(k, length(p - vec2(f * w * .42, w * (.17 - .055 * abs(f)))) - w * (.34 - .055 * abs(f))); } return max(k, -p.y); }
/** Rows of long stitches: they run along \`d\`, and each is a little lighter or darker. */
float satin(vec2 p, vec2 d, float n) { float u = dot(p, vec2(-d.y, d.x)) * n, row = floor(u), along = dot(p, d) * n * .22 + skyHash(vec2(row, 3.)) * 7.; float edge = abs(fract(u) - .5) * 2.; return (.80 + .36 * skyHash(vec2(row, floor(along)))) * (1. - .34 * smoothstep(.55, 1., edge)); }
vec3 skyAt(vec3 d) {
  float flat_ = max(length(d.xz), .15), h = d.y / flat_, a = atan(d.x, -d.z); vec2 p = vec2(a, h);
  // The silk: warm at the edge of the land, light blue high up. It is laid in flat rows.
  vec3 c = mix(vec3(1.0, .70, .32), vec3(.74, .78, .72), smoothstep(.02, .13, h)); c = mix(c, vec3(.26, .50, .88), smoothstep(.07, .36, h)); c *= satin(p, vec2(1., .0), 62.);
  // The sun, left of the jail: rays by turns straight and wavy.
  vec2 s = (p - vec2(-.385, .185)) / .46; float r = length(s), q = atan(s.y, s.x), n = 24.; float ray = abs(fract(q / 6.283 * n) - .5) * 2., odd = mod(floor(q / 6.283 * n), 2.), wave = odd * .10 * sin(r * 60.); float reach = mix(.40, .30, odd), beam = step(ray + wave, .72 * (1. - (r - .14) / (reach - .14))) * step(.15, r) * step(r, reach);
  c = mix(c, vec3(1.25, .70, .08) * satin(s, vec2(cos(q), sin(q)), 90.), beam); float disc = 1. - smoothstep(.135, .139, r); c = mix(c, vec3(1.50, .98, .22) * (.84 + .16 * sin(r * 300.)), disc); c = mix(c, vec3(.95, .42, .04), (1. - smoothstep(.003, .006, abs(r - .137))));
  // His sleeping face, in brown thread.
  vec2 e = vec2(abs(s.x) - .052, s.y - .018); float lid = (1. - smoothstep(.003, .0055, abs(length(e) - .024))) * step(e.y, .003), smile = (1. - smoothstep(.003, .0055, abs(length(s - vec2(0., -.012)) - .058))) * step(s.y, -.045); c = mix(c, vec3(.42, .16, .02), max(lid, smile)); c = mix(c, vec3(1.3, .52, .16), .55 * (1. - smoothstep(.016, .020, length(vec2(abs(s.x) - .088, s.y + .030)))));
  // Clouds, white with a blue curl.
  for (int i = 0; i < 6; i++) { float f = float(i); vec2 at = vec2(-2.75 + f * 1.02 + .2 * sin(f * 2.3) + step(2.5, f) * .25, .19 + .05 * sin(f * 1.7 + 1.)); vec2 o = p - at; float w = .10 + .025 * sin(f * 3.1), k = cloud(o, w); vec3 white = vec3(.98, .95, .86) * satin(o, vec2(.0, 1.), 80.); white = mix(white, vec3(.30, .50, .86), .75 * curl(o - vec2(-.02, w * .17), w * .30)); c = mix(c, vec3(.16, .30, .66), 1. - smoothstep(.006, .010, k)); c = mix(c, white, 1. - smoothstep(-.004, .0, k)); }
  // Hills. Far ones pale blue, then green, then deep green with little trees, each with a gold thread along its edge.
  float h1 = .092 + .026 * sin(a * 2.0 + .7) + .012 * sin(a * 5. + 1.), h2 = .056 + .02 * sin(a * 3. + 2.6) + .007 * sin(a * 7.), h3 = .022 + .012 * sin(a * 4. + .4) + .004 * sin(a * 11.);
  vec3 g1 = vec3(.24, .42, .66) * satin(p, normalize(vec2(1., .7)), 46.), g2 = vec3(.20, .46, .34) * satin(p, normalize(vec2(1., -.6)), 42.), g3 = vec3(.09, .30, .20) * satin(p, normalize(vec2(1., .35)), 38.);
  c = mix(c, g1, 1. - smoothstep(h1 - .002, h1 + .002, h)); c = mix(c, vec3(.95, .68, .22), (1. - smoothstep(.002, .004, abs(h - h1))));
  // Trees on the second row: a gold trunk and a pointed crown with a rim.
  { float x = a * 11., id = floor(x); vec2 t = vec2(fract(x) - .5 - .24 * (skyHash(vec2(id, 1.)) - .5), 0.); float foot = .056 + .02 * sin((id + .5) / 11. * 3. + 2.6) + .007 * sin((id + .5) / 11. * 7.) - .006, tall = .040 + .03 * skyHash(vec2(id, 2.)); t.y = (h - foot) / tall; float wide = .24 * (1. - t.y * t.y) * step(.12, t.y) * step(t.y, 1.), k = step(abs(t.x), wide) * step(.35, skyHash(vec2(id, 5.))); vec3 leaf = mix(vec3(.10, .34, .20), vec3(.16, .44, .22), step(.5, skyHash(vec2(id, 7.)))) * satin(p, vec2(0., 1.), 90.); c = mix(c, leaf, k); c = mix(c, vec3(.90, .62, .16), k * (1. - smoothstep(.02, .035, abs(abs(t.x) - wide)))); }
  c = mix(c, g2, 1. - smoothstep(h2 - .002, h2 + .002, h)); c = mix(c, vec3(.95, .68, .22), (1. - smoothstep(.0018, .0035, abs(h - h2))));
  c = mix(c, g3, 1. - smoothstep(h3 - .002, h3 + .002, h)); c = mix(c, vec3(.95, .68, .22), (1. - smoothstep(.0015, .003, abs(h - h3))));
  return c;
}`;
export function createSky(weave: Texture): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "silk sky", side: BackSide, depthWrite: false, uniforms: { ...look, uWeave: { value: weave } }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${WEAVE}
    ${SKY}
    varying vec3 vP;
    void main() { gl_FragColor = vec4(shadeGrade(skyAt(normalize(vP)) * .92), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
