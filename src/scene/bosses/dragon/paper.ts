/** Paper for the folding of fold.ts: flat facets, cream cut edges, worn creases, another color on the back, and the sun through single sheets. No pictures are loaded. */
import { DoubleSide, type IUniform, ShaderMaterial, Vector3 } from "three";
import { look, SHADE } from "../../shade.ts";
import { PER } from "./fold.ts";

/** Numbers of the papers. */
export const PAPER = { leaf: 0, deep: 1, cream: 2, lime: 3, pink: 4, ink: 5, white: 6, blush: 7 };
const COLORS = [[0.055, 0.35, 0.07], [0.02, 0.17, 0.05], [0.80, 0.73, 0.58], [0.21, 0.56, 0.09], [0.86, 0.24, 0.38], [0.012, 0.014, 0.022], [0.94, 0.93, 0.88], [0.45, 0.10, 0.17]].map((c) => new Vector3(...c));
/** uSign: for each of the four flaps, how strongly it says: kick here. */
export type PaperUniforms = Record<"uPoints" | "uSign", IUniform>;

export function paper(own: PaperUniforms, low: boolean): ShaderMaterial {
  return new ShaderMaterial({ name: "folded paper", side: DoubleSide, defines: low ? {} : { FINE: 1 }, uniforms: { ...look, uPaper: { value: COLORS }, ...own },
    vertexShader: `attribute vec4 aTri, aHow; attribute vec3 aEdge; uniform highp sampler2D uPoints; varying vec3 vW, vN, vRest, vFar, vEdge; varying vec4 vHow; varying float vRim;
vec3 point(float i) { int k = int(i + .5); return (modelMatrix * vec4(texelFetch(uPoints, ivec2(k % ${PER}, k / ${PER}), 0).xyz, 1.)).xyz; }
void main() {
  vec3 a = point(aTri.x), b = point(aTri.y), c = point(aTri.z), n = cross(b - a, c - a); float area = length(n); n /= max(area, 1e-7); int code = int(aTri.w + .5), corner = code % 4; float side = float(code / 4) - 1.;
  // How far each corner is from the edge on its other side: in the facet this becomes the distance to all three edges, in meters.
  vec3 tall = area / max(vec3(distance(b, c), distance(c, a), distance(a, b)), 1e-5), one = corner == 0 ? vec3(1., 0., 0.) : corner == 1 ? vec3(0., 1., 0.) : vec3(0., 0., 1.);
  vFar = one * tall; vEdge = aEdge; vHow = aHow; vRest = position; vRim = abs(side); vN = n; vW = (corner == 0 ? a : corner == 1 ? b : c) + n * side * .011 * length(modelMatrix[0].xyz);
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,
    fragmentShader: `#define SHADE_FRAGMENT\nuniform vec3 uPaper[${COLORS.length}]; uniform vec4 uSign; varying vec3 vW, vN, vRest, vFar, vEdge; varying vec4 vHow; varying float vRim;\n${SHADE}
float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float soft(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y), mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y), f.z); }
/** A line along an edge of the facet, never thinner than a pixel, but then paler. */
float line(float d, float wide, float px) { float w = max(wide, px * .8); return (1. - smoothstep(w - px * .5, w + px * .6, d)) * min(1., .35 + .65 * wide / w); }
void main() {
  bool front = gl_FrontFacing; vec3 n = normalize(vN) * (front ? 1. : -1.), view = normalize(cameraPosition - vW); if (dot(n, view) < 0. && vRim > .5) n = -n;
  int id = int((front ? vHow.x : vHow.y) + .5); vec3 col = uPaper[id]; bool plain = id == ${PAPER.ink};
  // Fibers: cloudy, with a few long ones.
  float cloud = soft(vRest * 5.), fiber = soft(vRest * vec3(34., 9., 21.));
#ifdef FINE
  fiber = fiber * .6 + soft(vRest * vec3(23., 88., 61.)) * .4;
#endif
  col *= .84 + .16 * cloud + .20 * fiber;
  vec3 px = max(fwidth(vFar), 1e-5); float cut = 0., crease = 0., dip = 0.;
  for (int i = 0; i < 3; i++) { if (vEdge[i] > 1.5) cut = max(cut, line(vFar[i], .016, px[i])); else if (vEdge[i] > .5) { crease = max(crease, line(vFar[i], .009, px[i])); dip = max(dip, exp(-vFar[i] * 16.)); } }
  float ao = vHow.w; vec3 light = shadeLight(vW, n), edge = vec3(.90, .84, .70);
  // A crease is worn: the color is rubbed off there, more or less.
  if (!plain) col = mix(col, mix(col, edge, .55) * 1.1, crease * (.35 + .65 * cloud)); col = mix(col, edge, cut * (plain ? 0. : .92)); if (vRim > .5) col = plain ? col : edge;
  vec3 lit = col * light * mix(ao, 1., .15) * (1. - .26 * dip);
  // The sun behind a sheet shines through it. More layers let less through, and folded edges are double.
  float back = max(dot(-n, uKey), 0.), layers = mod(vHow.z + .1, 8.), thin = layers < 1.5 ? 1. : layers < 2.5 ? .34 : 0., web = .72 + .5 * fiber; vec3 glow = pow(uPaper[int(vHow.x + .5)], vec3(.72)) * pow(uPaper[int(vHow.y + .5)], vec3(.28));
  lit += glow * uKeyColor * (back * .95 + .12 * pow(max(dot(-view, uKey), 0.), 3.)) * thin * web * (1. - .45 * max(crease, cut)) * mix(ao, 1., .3);
  // The open flap shines from inside, in waves that run outward: kick here. Pale lime, never gold.
  int flap = int((vHow.z + .1) / 8.); if (flap > 0) { float sign_ = flap == 1 ? uSign.x : flap == 2 ? uSign.y : flap == 3 ? uSign.z : uSign.w; if (sign_ > .01) { float wave = .5 + .5 * sin(length(vRest.xy - vec2(0., 1.7)) * 3.2 - uTime * 9.); vec3 pale = mix(glow * 2.2, vec3(.80, 1., .62), .45 + .35 * wave); lit = mix(lit, pale * (.75 + .75 * wave) * mix(ao, 1., .5), sign_ * (.42 + .30 * wave) * (1. - .7 * crease)); lit += vec3(.9, 1., .75) * cut * sign_ * (.5 + wave); } }
  // Paper has a very soft shine, only where the sun grazes it. The ink has almost none: a pupil is one flat facet and would turn gray as a whole.
  lit += uKeyColor * pow(max(dot(n, normalize(uKey + view)), 0.), 14.) * (plain ? .008 : .07);
  gl_FragColor = vec4(shadeFinish(lit, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}
