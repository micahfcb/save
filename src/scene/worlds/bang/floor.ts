/**
 * The floor: a round slab of mother-of-pearl that swims in nothing. While the space around it is born it turns into dark glass with the clouds and galaxies in it, and gold dust in its veins.
 * In round 3 three stars are drawn on it in wax crayon, and a black scribble hides each one until somebody has run over it. All of it is computed.
 * `uStar`: x, z, how much of the scribble is gone (0 to 1), how much of the star is there (0 to 1). `uLines`: 0 to 1, the lines from star to star. `uPool`: warm light of the two lanterns, x, z, how bright.
 */
import { Mesh, PlaneGeometry, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import { SPACE, space } from "./space.ts";

export const EDGE = 25.4;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${SPACE}
uniform vec4 uStar[3], uPool[2]; uniform float uLines; varying vec3 vW;
float soft2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash12(i), hash12(i + vec2(1., 0.)), f.x), mix(hash12(i + vec2(0., 1.)), hash12(i + 1.), f.x), f.y); }
/** Distance to a five-pointed star of size 1. */
float starShape(vec2 p, float r, float rf) { const vec2 k1 = vec2(.809016994, -.587785252), k2 = vec2(-.809016994, -.587785252); p.x = abs(p.x); p -= 2. * max(dot(k1, p), 0.) * k1; p -= 2. * max(dot(k2, p), 0.) * k2; p.x = abs(p.x); p.y -= r; vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0., 1.); float h = clamp(dot(p, ba) / dot(ba, ba), 0., r); return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y); }
float wax(vec2 p, float dir) { vec2 q = vec2(p.x * cos(dir) + p.y * sin(dir), p.y * cos(dir) - p.x * sin(dir)); return soft2(q * vec2(3., 22.)) * .6 + soft2(p * 30.) * .4; }
float segment(vec2 p, vec2 a, vec2 b, float k) { vec2 v = b - a; float h = clamp(dot(p - a, v) / dot(v, v), 0., k); return length(p - a - v * h); }
void main() {
  vec3 view = cameraPosition - vW; float off = length(view); view /= off; vec2 p = vW.xz; float r = length(p), w = fwidth(r) + .002;
  // The rim is torn like the edge of a shell, and crumbs of it float around.
  float a = atan(p.y, p.x), rim = ${EDGE.toFixed(1)} + .55 * soft2(vec2(a * 9., 1.)) + .5 * sin(a * 5. + 1.) + .22 * soft2(vec2(a * 40., 2.));
  if (r > rim + .4) discard; float edge = 1. - smoothstep(rim - w, rim + w, r); if (edge < .01) discard;
  float k = .02 + .30 * clamp(r / ${EDGE.toFixed(1)}, 0., 1.), b = bornAt(k), dark = smoothstep(.02, .34, b);
  // Saw-cut shell petals meet in fine metal seams. Keep the tile work soft
  // where the lamps, card and wax stars carry the rules.
  float softWarp = soft2(p * .14 + 3.) * .72 + soft2(p * .47) * .28;
  float ring = r / 4.6;
  float cell = max(1., floor(ring + .95)), sectors = 8. * cell;
  float tile = a / 6.2832 * sectors + .5 * cell;
  float pane = hash12(vec2(floor(tile), cell));
  float angular = abs(fract(tile) - .5) * 6.2832 * max(2., r) / sectors;
  float radial = abs(fract(ring) - .5) * 4.6;
  float gap = min(2.3 - radial, angular);
  float seam = 1. - smoothstep(.023, .045 + w, gap);
  float bevel = (1. - smoothstep(.05, .12 + w, gap)) * (1. - seam);
  float balance = mix(.25, .72, smoothstep(5., 18., r));
  float strata = r * .47 + softWarp * 2.4 + .17 * sin(a * 7.);
  float wave = abs(fract(strata) - .5), lw = fwidth(strata);
  float vein = (1. - smoothstep(.03, .09 + lw, wave)) * (1. - smoothstep(.25, .7, lw));
  float sheen = softWarp * .74 + view.y * .50 + dot(view.xz, vec2(.31, .57)) + pane * .37;
  vec3 shell = mix(vec3(.87, .88, .94), .67 + .35 * pearl(sheen), .52 * balance);
  shell *= .87 + .15 * pane - .11 * vein + .21 * bevel;
  vec3 n = normalize(vec3((softWarp - .5) * .04, 1., (pane - .5) * .035));
  vec3 up = shadeLight(vW, n), d = reflect(-view, n);
  float graze = pow(1. - max(view.y, 0.), 3.);
  vec3 white = shell * up * .86 + spaceAt(d, 0., 0.) * (.04 + .14 * graze);
  white = mix(white, vec3(.58, .45, .31) * up, seam * balance * .73);
  // Dark glass: the space lies in it.
  vec3 deep = mix(vec3(.25, .070, .12), vec3(.034, .030, .115), smoothstep(.25, .62, b)); vec3 col = white;
  if (dark > .003) {
    vec3 down = spaceAt(normalize(d + vec3(0., .02, 0.)), b, 0.), glass = deep * (.54 + .38 * softWarp + .25 * pane) * up * .85; float dust = soft2(p * .42 + 7.) * soft2(p * 2.3); glass += down * (.26 + .55 * graze);
    vec2 cell = floor(p * 5.); float h = hash12(cell); vec2 at = fract(p * 5.) - .5 - (vec2(fract(h * 71.), fract(h * 37.)) - .5) * .7; glass += vec3(1., .86, .66) * step(.86, h) * (1. - smoothstep(.02, .055 + w * 3., length(at))) * .8 * (.6 + .4 * sin(uTime * (.7 + h) + h * 60.)) / (1. + w * 30.);
    glass += pearl(sheen) * (.14 + .15 * bevel) * balance + vec3(.78, .48, .19) * (seam * .16 + vein * .04 * dust); col = mix(white, glass, dark);
  }
  // The wave of the bang runs over it as a warm ring.
  col += vec3(1.25, .78, .44) * waveAt(k) * (1. - smoothstep(20., 26., r)) * .75;
  for (int i = 0; i < 2; i++) { float q = distance(p, uPool[i].xy); col += (col * 1.1 + vec3(.16, .09, .02)) * vec3(1.7, 1.05, .42) * uPool[i].z * (1. - smoothstep(.4, 3.6, q)); }
  // Stars of wax crayon, and what hides them.
  for (int i = 0; i < 3; i++) if (uStar[i].w > .01) {
    vec2 q = (p - uStar[i].xy) / (1.95 * uStar[i].w); float l = length(q); if (l > 1.45) continue;
    float grain = wax(p, .7), s = starShape(vec2(q.x, -q.y), 1.02, .46) + (soft2(p * 2.6) - .5) * .06, free = uStar[i].z, done = smoothstep(.93, 1., free), beat = .5 + .5 * sin(uTime * 2.6);
    float fill = (1. - smoothstep(-.02, .02, s)) * smoothstep(.20, .42, grain), line = (1. - smoothstep(.035, .06, abs(s))) * smoothstep(.12, .3, grain);
    vec3 gold = vec3(1., .66, .10) * (up * .55 + .30 + done * (.55 + .30 * beat)); col = mix(col, gold, fill * .92); col = mix(col, vec3(1., .93, .72) * (.75 + done * .5), line);
    col += vec3(1., .62, .18) * done * exp(-max(s, 0.) * 5.5) * (.30 + .14 * beat) * (1. - fill);
    // The scribble: loops of black wax. It gets thinner from many small places at once.
    vec2 z = q * 1.02; float loop = sin(z.x * 13. + 2.8 * sin(z.y * 5.2 + float(i))) * .5 + .5, loop2 = sin(z.y * 11. + 3.1 * sin(z.x * 4.4 + 2.)) * .5 + .5, blot = 1. - smoothstep(.96, 1.10, l + .16 * (soft2(vec2(atan(q.y, q.x) * 3.2 + float(i) * 5., 1.)) - .5)); float ink = blot * max(smoothstep(.22, .42, loop), smoothstep(.34, .54, loop2)) * smoothstep(.10, .26, grain);
    float keep = 1. - smoothstep(free * 1.25 - .16, free * 1.25, soft2(p * 1.9 + 11.) * .72 + soft2(p * 6.) * .28); ink *= 1. - (1. - keep) * step(.001, free); col = mix(col, vec3(.030, .022, .050) * (up + .3) + vec3(.02), ink * (1. - done));
  }
  if (uLines > .01) for (int i = 0; i < 3; i++) { vec2 s0 = uStar[i].xy, s1 = i == 0 ? uStar[1].xy : i == 1 ? uStar[2].xy : uStar[0].xy; float q = segment(p + (vec2(soft2(p * 3.), soft2(p * 3. + 5.)) - .5) * .12, s0, s1, uLines); col = mix(col, vec3(1.35, 1.05, .46), (1. - smoothstep(.09, .14, q)) * smoothstep(.12, .34, wax(p, 1.2))); col += vec3(1., .66, .24) * exp(-q * 3.2) * .30; }
  // The cut edge shines.
  float lip = smoothstep(rim - .62, rim - .57, r) * (1. - smoothstep(rim - .37, rim - .31, r));
  col = mix(col, vec3(.49, .25, .11) * (.77 + .48 * dark), lip * .83);
  col = mix(col, mix(vec3(.89, .78, .67), pearl(sheen) * .7 + .27, .5) * (.70 + .37 * dark), smoothstep(rim - .34, rim - .06, r) * .87);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(): { mesh: Mesh; stars: Vector4[]; pools: Vector4[]; lines: { value: number }; dispose(): void } {
  const stars = [0, 1, 2].map(() => new Vector4()), pools = [0, 1].map(() => new Vector4()), lines = { value: 0 };
  const g = new PlaneGeometry(56, 56).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "bang floor", uniforms: { ...look, ...space, uStar: { value: stars }, uPool: { value: pools }, uLines: lines }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, stars, pools, lines, dispose() { g.dispose(); m.dispose(); } };
}
