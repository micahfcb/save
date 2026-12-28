import{B as e,R as t,St as n,Wt as r,Xt as i,xt as a,zt as o}from"./scene-0nP_afjM.js";import{n as s,t as c}from"./forge-B0-KhgjJ.js";import{r as l}from"./plan-HQP5NkIA.js";var u={uBorn:{value:1},uWas:{value:1},uWave:{value:1},uCheer:{value:0}},d=`
uniform float uBorn, uWas, uWave, uCheer;
float hash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float cloudy(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hash13(i), hash13(i + vec3(1., 0., 0.)), f.x), mix(hash13(i + vec3(0., 1., 0.)), hash13(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hash13(i + vec3(0., 0., 1.)), hash13(i + vec3(1., 0., 1.)), f.x), mix(hash13(i + vec3(0., 1., 1.)), hash13(i + 1.), f.x), f.y), f.z); }
/** The colors of a soap bubble, soft. */
vec3 pearl(float t) { return .5 + .5 * cos(6.2832 * (t + vec3(.0, .33, .67))); }
/** Which of the five moods, as weights: how much of the clouds is rose and gold (x), violet (y), teal (z), and how dark it is between them (w). */
vec4 moodOf(float b) { return vec4(smoothstep(.02, .22, b) * (1. - .72 * smoothstep(.3, .6, b)), smoothstep(.22, .5, b), smoothstep(.5, .8, b), smoothstep(.0, .25, b) * (.42 + .58 * smoothstep(.2, .72, b))); }
/** A galaxy: \`c\` its middle in the sky, \`tilt\` how flat we see it. */
vec3 galaxy(vec3 d, vec3 c, float size, float lean, float tilt, float turn, vec3 arm, vec3 far) {
  float front = dot(d, c); if (front < .5) return vec3(0.); vec3 x = normalize(cross(vec3(0., 1., 0.), c)), y = cross(c, x); vec2 p = vec2(dot(d, x), dot(d, y)) / size; float s = sin(lean), k = cos(lean); p = vec2(p.x * k + p.y * s, (p.y * k - p.x * s) / tilt);
  float r = length(p); if (r > 1.5) return vec3(0.); float a = atan(p.y, p.x) + uTime * turn, w = .5 + .5 * cos(2. * a - 5.2 * log(r + .12)), fine = cloudy(vec3(p * 7., 3.)) * .6 + cloudy(vec3(p * 17., 5.)) * .4, body = exp(-r * 2.6), edge = 1. - smoothstep(.7, 1.35, r);
  float dust = pow(w, 1.8) * (.35 + 1.1 * fine) * edge; vec3 col = mix(arm, far, smoothstep(.15, .9, r)) * dust * (.35 + 1.5 * body) + vec3(1.5, 1.18, .82) * exp(-r * r * 26.) * 1.5 + vec3(1.0, .74, .62) * exp(-r * 5.5) * .55;
  float spark = hash12(floor(p * 58.)); col += vec3(1., .92, .86) * step(.965, spark) * edge * w * 1.1; return col;
}
/** Stars: each cell of a grid on the sky has one, or none. They breathe slowly and never flash. */
float starsAt(vec3 d, float n, float few) {
  vec2 q = vec2(atan(d.x, -d.z) * n * .5, d.y * n * .62), i = floor(q), f = fract(q) - .5; float h = hash12(i + 7.), k = hash12(i + 91.); if (h < few) return 0.;
  vec2 o = (vec2(k, fract(k * 17.3)) - .5) * .6; float r = length(f - o), size = .06 + .10 * pow(fract(h * 53.), 4.), w = fwidth(q.y) * .8; float s = 1. - smoothstep(size * .4, size + w, r);
  // The largest ones have four soft rays.
  vec2 e = abs(f - o); float ray = step(.9, fract(h * 53.)) * max(1. - smoothstep(.0, .03 + w, min(e.x, e.y)), 0.) * (1. - smoothstep(.05, .42, max(e.x, e.y))); return (s + ray * .8) * (.72 + .28 * sin(uTime * (.6 + k) + k * 40.));
}
/** detail 1: the sky itself. 0: what a shiny thing sees of it, without the small things. */
vec3 spaceAt(vec3 d, float b, float detail) {
  vec4 m = moodOf(b); float up = d.y, t = uTime * .012;
  // Nothing: white, with the faintest colors of a shell.
  vec3 q = d * 2.7 + vec3(t, 0., t * .6); float n0 = cloudy(q), n1 = cloudy(q * 2.3 + 4.), n2 = detail > .5 ? cloudy(q * 5.1 + 9.) : .5, soft = n0 * .55 + n1 * .3 + n2 * .15;
  vec3 none = mix(vec3(.80, .79, .85), vec3(.97, .96, .98), smoothstep(-.12, .5, up)); none = mix(none, none * (.86 + .26 * pearl(soft * 1.7 + up * .7)), .75);
  if (b < .005) return none;
  // Clouds of gas. They lie in a band that goes up from the left to the right, with dark lanes of dust in them.
  float n3 = detail > .5 ? cloudy(d * 4.3 + vec3(n1, n0, n2) * 1.5 + 20.) : n1, band = 1. - smoothstep(.0, .62, abs(up - .16 - .24 * d.x)), body = n0 * .42 + n1 * .30 + n3 * .28 + band * .15, thick = smoothstep(.50, .84, body), core = smoothstep(.68, .92, body), lane = mix(1., .30 + .70 * smoothstep(.30, .56, n3 * .6 + n2 * .4), detail);
  vec3 dark = mix(vec3(.21, .045, .11), vec3(.012, .012, .055), smoothstep(.40, 1., m.w)); dark = mix(dark, dark * 2.2 + vec3(.03, .012, .05), exp(-abs(up) * 5.));
  vec3 rose = mix(vec3(.55, .10, .17), vec3(1.15, .48, .16), core), violet = mix(vec3(.15, .035, .34), vec3(.62, .15, .46), core), teal = mix(vec3(.012, .12, .30), vec3(.12, .52, .66), core); float side = smoothstep(-.45, .5, d.x + .7 * (n0 - .5) + .3 * d.z);
  vec3 gas = rose * m.x * (1. - .6 * m.y); gas += violet * m.y * mix(1., .95 * (1. - side) + .12, m.z); gas += teal * m.z * (.10 + .95 * side);
  vec3 col = dark + gas * thick * lane * (.55 + .45 * core);
  // The glow of the beginning, low behind the jail.
  col += (vec3(1.05, .38, .13) * m.x * (1. - .75 * m.y) + vec3(.10, .035, .20) * m.y) * exp(-dot(d.xz - vec2(0., -1.), d.xz - vec2(0., -1.)) * 1.7 - max(up, 0.) * 4.2) * .62;
  if (detail > .5) {
    float lit = smoothstep(.1, .5, b); col += vec3(1., .95, .90) * (starsAt(d, 58., mix(.95, .66, lit)) * .75 + starsAt(d.zyx * vec3(1., 1., -1.) + vec3(.0, .3, 0.), 30., mix(.985, .90, lit)) * 1.1) * smoothstep(.05, .35, b) * (1. - .55 * thick * (1. - lit)) * smoothstep(-.02, .06, up);
  }
  float g1 = smoothstep(.30, .56, b), g2 = smoothstep(.55, .80, b), g3 = smoothstep(.80, 1., b);
  if (g1 > .01) col += galaxy(d, normalize(vec3(-.40, .205, -.89)), .205 * (.5 + .5 * g1) * (1. + .14 * uCheer), .42, .50, .05, vec3(.62, .52, 1.25), vec3(.18, .48, 1.2)) * g1 * (1.0 + .35 * uCheer);
  if (g2 > .01) col += galaxy(d, normalize(vec3(.36, .195, -.91)), .125 * (.4 + .6 * g2) * (1. + .2 * uCheer), -.5, .42, -.06, vec3(1.25, .52, .66), vec3(.85, .26, .72)) * g2 + galaxy(d, normalize(vec3(.96, .20, -.05)), .19 * g2, .5, .5, .05, vec3(1.2, .80, .42), vec3(1.0, .36, .30)) * g2;
  if (g3 > .01) col += galaxy(d, normalize(vec3(-.95, .20, -.10)), .20 * g3, .9, .6, .05, vec3(.42, 1.0, .86), vec3(.16, .56, .72)) * g3 + galaxy(d, normalize(vec3(-.05, .25, -.95)), .070 * g3, .2, .8, .08, vec3(1.3, .96, .5), vec3(1.1, .52, .32)) * g3 + galaxy(d, normalize(vec3(.15, .22, .95)), .24 * g3, -.3, .5, .05, vec3(.62, .52, 1.25), vec3(.2, .4, 1.2)) * g3;
  return mix(none, col, smoothstep(.0, .06, b));
}
/** With the wave of the last bang in it. \`k\`: how far away from the middle this place is, 0 to 1. */
float bornAt(float k) { return mix(uWas, uBorn, smoothstep(k - .16, k, uWave * 1.2)); }
float waveAt(float k) { float e = uWave * 1.2 - k; return smoothstep(-.02, .03, e) * (1. - smoothstep(.02, .20, e)) * (1. - smoothstep(.75, 1., uWave)); }`;function f(){let i=new r(120,24,12),a=new o({name:`bang sky`,side:1,depthWrite:!1,uniforms:{...e,...u},vertexShader:`varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,fragmentShader:`#define SHADE_FRAGMENT
    ${t}
    ${d}
    varying vec3 vP;
    void main() {
      vec3 d = normalize(vP); float k = .30 + .70 * smoothstep(-.05, .95, d.y); vec3 col = spaceAt(d, bornAt(k), 1.);
      col += vec3(1.2, .82, .50) * waveAt(k) * .8;
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}),s=new n(i,a);return s.name=`sky`,s.frustumCulled=!1,s.renderOrder=-1,{mesh:s,dispose(){i.dispose(),a.dispose()}}}var p=`${t}
attribute vec4 aStuff; varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef PARTS
uniform mat4 uPart[PARTS]; uniform float uLit[PARTS];
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
void main() {
  mat4 at = modelMatrix; vec3 p = position, n = normal; vC = color; vLit = 0.;
  #ifdef PARTS
  int no = int(aStuff.z + .5); at = at * uPart[no]; vLit = uLit[no];
  #endif
  vec4 q = at * vec4(p, 1.); vL = p;
  #ifdef SWING
  for (int i = 0; i < SWING; i++) { vec2 d = q.xz - uSwing[i].xy; float k = uSwing[i].z * (1. - smoothstep(1.9, 2.5, length(d))) * smoothstep(0., 1.3, q.y); q.x += normal.x * k * .28; q.z += normal.z * k * .28; q.y += k * .16; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`,m=`
#define SHADE_FRAGMENT
${t}
${d}

/** Points of light in glass, in cells. */
float sparks(vec3 p, float few) { vec3 i = floor(p), f = fract(p) - .5; float h = hash13(i); vec3 o = (vec3(h, fract(h * 13.7), fract(h * 71.3)) - .5) * .6; return step(few, fract(h * 7.31)) * (1. - smoothstep(.03, .20, length(f - o))); }
vec3 matter(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float size, float open, float lit, vec3 place) {
  float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 4.), fine = length(fwidth(place)), close = 1. - smoothstep(.012, .05, fine); vec3 col, r = reflect(-view, n);
  if (kind < .5) { // Oil paint: short thick strokes that follow each other, each with its own tone and a bright ridge.
    vec2 q = uv * vec2(5.5, 11.); q.x += .5 * floor(q.y) + .35 * sin(q.y * .9); float h = hash12(floor(q)), ridge = fract(q.y); vec2 f = fract(q); base *= .74 + .52 * h; base = mix(base, base.gbr, (h - .5) * .16); n = normalize(n + vec3(0., (ridge - .5) * .7 * close, 0.)); col = base * shadeLight(at, n) * open * mix(1., .72 + .4 * smoothstep(.0, .25, ridge), close) + uKeyColor * .10 * pow(max(dot(normalize(uKey + view), n), 0.), 18.);
  } else if (kind < 1.5) { // Comic print: flat color, and dots where the shade is.
    float light = dot(n, uKey) * .5 + .5; vec2 q = mat2(.707, .707, -.707, .707) * uv / max(size, .05) ; float d = length(fract(q) - .5), w = fwidth(q.x) + .01, dots = 1. - smoothstep(.42 - light * .42 - w, .42 - light * .42 + w, d); dots = mix(dots, .3, smoothstep(.3, .8, w)); vec3 lights = shadeLight(at, vec3(0., 1., 0.)); col = mix(base, base * vec3(.42, .30, .52), dots) * lights * .92; col *= smoothstep(.10, .20, ndv + .02);
  } else if (kind < 2.5) { // Paper: matte, with fibers and a soft light through it.
    float fiber = cloudy(place * vec3(31., 9., 31.)); base *= .95 + .10 * fiber * close; col = base * (shadeLight(at, n) * .92 + uKeyColor * .07) * open;
  } else if (kind < 3.5) { // Tin: printed varnish, a hard shine, scratches at the edges.
    float worn = cloudy(place * 6.) * .6 + cloudy(place * 19.) * .4, bare = smoothstep(.70, .74, worn) * close; base = mix(base, vec3(.62, .60, .58), bare); col = base * shadeLight(at, n) * open * .82 + spaceAt(r, uBorn, 0.) * mix(.22, .42, bare) * open * (.6 + rim) + uKeyColor * 1.1 * pow(max(dot(r, uKey), 0.), 90.);
  } else if (kind < 4.5) { // Felt: wool that catches the light at its edge.
    float hair = cloudy(place * 26.) * .6 + cloudy(place * 61.) * .4; base *= .74 + .5 * mix(.5, hair, close); col = base * shadeLight(at, normalize(n + (hair - .5) * .5 * close)) * open + base * (uFillUp + uKeyColor * .4) * pow(1. - ndv, 2.) * .55;
  } else if (kind < 5.5) { // Mosaic: small glass tiles in cement, each a little askew.
    vec2 q = uv / max(size, .05), cell = floor(q), f = abs(fract(q) - .5); float h = hash12(cell), w = max(fwidth(q.x), fwidth(q.y)), gap = smoothstep(.40 - w, .44 + w, max(f.x, f.y)); vec3 m = normalize(n + (vec3(h, fract(h * 9.), fract(h * 31.)) - .5) * .34); base *= .72 + .56 * h; col = base * shadeLight(at, m) * open + spaceAt(reflect(-view, m), uBorn, 0.) * .16 + uKeyColor * .8 * pow(max(dot(reflect(-view, m), uKey), 0.), 40.); col = mix(col, vec3(.50, .46, .44) * shadeLight(at, n) * open * .8, gap * (1. - smoothstep(.3, .7, w)));
  } else if (kind < 6.5) { // Chalk on slate.
    float dust = cloudy(place * 3.1) * .6 + cloudy(place * 17.) * .4; base = mix(base * .82, base + .10, dust * dust); col = base * shadeLight(at, n) * open;
  } else if (kind < 7.5) { // Wax: soft, a little see-through, with strokes.
    float stroke = cloudy(place * vec3(4., 30., 4.)); base *= .84 + .28 * stroke; col = base * (shadeLight(at, n) * .86 + .12) * open + uKeyColor * .16 * pow(max(dot(normalize(uKey + view), n), 0.), 22.) + base * rim * .4;
  } else if (kind < 8.5) col = base * shadeLight(at, n) * .16 + spaceAt(r, uBorn, 0.) * (.20 + .75 * rim) + uKeyColor * 1.6 * pow(max(dot(r, uKey), 0.), 220.) + base * lit;
  else if (kind < 9.5) col = base * shadeLight(at, n) * open + spaceAt(r, uBorn, 0.) * (.035 + .20 * rim);
  else if (kind < 10.5) { // The rock of a broken world. In its cracks it still glows from the bang.
    float a = cloudy(place * 1.7), b = cloudy(place * 5.3), crack = 1. - smoothstep(.0, .055, abs(a * .7 + b * .3 - .5)); base *= .66 + .6 * b; col = base * shadeLight(at, normalize(n + (vec3(a, b, a) - .5) * .5)) * open + vec3(1.4, .62, .24) * crack * (.35 + .55 * smoothstep(.02, .3, uBorn));
  } else if (kind < 11.5) col = base * (shadeLight(at, n) * .40 + .30 + lit * 2.6);
  else if (kind < 12.5) col = base * (shadeLight(at, n) * .62 + .34) * open + uKeyColor * .8 * pow(max(dot(r, uKey), 0.), 120.) + uFillUp * rim * .3;
  else if (kind < 13.5 || (kind > 18.5 && kind < 19.5)) { // Glass with a universe in it. The deeper layers move against the skin when one walks around it.
    vec3 q = place * size - view * .32, z = place * size - view * .75; float swirl = atan(q.z, q.x) + length(q.xz) * 2.6 - uTime * .22; float c0 = cloudy(q * 2.1 + vec3(0., uTime * .05, 0.)), c1 = cloudy(q * 4.7 + vec3(sin(swirl), 0., cos(swirl)) * .8 + 5.), gas = smoothstep(.42, .86, c0 * .6 + c1 * .5);
    vec3 far = mix(vec3(.030, .016, .13), vec3(.16, .035, .26), smoothstep(-.6, .8, place.y)), hot = mix(vec3(.95, .18, .46), vec3(1.25, .66, .24), smoothstep(.55, .85, c1)), cold = vec3(.12, .46, 1.05); col = far * (.8 + .4 * shadeLight(at, n)) + mix(cold, hot, smoothstep(-.35, .45, q.x + (c1 - .5))) * gas * .95;
    col += vec3(1., .94, .86) * (sparks(z * 7., .72) * .9 + sparks(z * 12. + 3., .80) * .6) * (1. - smoothstep(.02, .10, fine)); col += base * (.25 + lit) * pow(1. - ndv, 2.2) * 1.5; col += (spaceAt(r, uBorn, 0.) * .10 + uKeyColor * 1.3 * pow(max(dot(r, uKey), 0.), 130.) + uKeyColor * .22 * pow(max(dot(r, normalize(uKey + vec3(.4, .1, .2))), 0.), 12.)) * (.35 + ndv * .65);
    if (kind > 18.5) {
      // A setting of individually cut pieces surrounds the clear crystal at the front.
      vec3 shell = normalize(place);
      float az = atan(shell.y, shell.x), slope = shell.z + .055 * sin(az * 3.);
      float seam = 1. - smoothstep(.010, .035, abs(slope - .48));
      float sector = az * 1.59 + .5, facet = floor(sector);
      float spokes = 1. - smoothstep(.015, .059, abs(fract(sector) - .5));
      float nacre = 1. - smoothstep(.10, .44, slope);
      vec3 inlay = mix(vec3(.15, .11, .26), vec3(.46, .58, .72), hash12(vec2(facet, 2.)));
      inlay += pearl(slope * 1.2 + facet * .145 - ndv * .40) * (.24 + .17 * rim);
      float strata = .5 + .5 * sin((shell.z + .07 * cos(az * 3.6)) * 88.);
      col = mix(col, inlay * (.90 + strata * .13) * (shadeLight(at, n) * .56 + .21), nacre * .90);
      col = mix(col, vec3(.51, .27, .078) * (.60 + .29 * shadeLight(at, n)), seam * .85 + spokes * nacre * .62 * (1. - seam));
    }

  } else if (kind < 14.5) { // Flames of the bang: soft like clay, and brightest at their roots.
    float tip = clamp(uv.y, 0., 1.), flick = cloudy(place * 3. - vec3(0., uTime * .9, 0.)); col = base * (shadeLight(at, n) * .52 + .42 + lit) + vec3(1.2, .55, .16) * (1. - tip) * .16 + base * flick * .22 + vec3(1., .8, .5) * rim * .25;
  } else if (kind < 15.5) col = base * shadeLight(at, n) * open + base * pow(ndv, 6.) * uKeyColor * .22 + spaceAt(r, uBorn, 0.) * .10 * (.4 + rim);
  else if (kind < 16.5) {
    float layer = place.y * .95 + place.x * .35 + .17 * sin(place.z * 9.);
    float stripe = .5 + .5 * sin(layer * 49. + .9 * sin(place.x * 7. + place.z * 3.));
    vec3 tint = pearl(ndv * .54 + layer * .65);
    col = (base * (.74 + .14 * stripe) + tint * (.15 + .25 * rim)) * (shadeLight(at, n) * .72 + .18) + uKeyColor * .42 * pow(max(dot(r, uKey), 0.), 35.);
  } else if (kind < 17.5) {
    float glass = .5 + .5 * sin(uv.y * 16. + uv.x * 3.5);
    vec3 film = pearl(.24 + ndv * .42 + (place.x + place.z) * .31);
    col = base * (.27 + shadeLight(at, n) * .69 + lit * .52) * (.92 + .11 * glass);
    col += film * (.014 + rim * .17) * (.5 + base) + uKeyColor * .45 * pow(max(dot(r, uKey), 0.), 49.);
  } else if (kind < 18.5) {
    col = base * (shadeLight(at, n) * .74 + .21) + uKeyColor * .52 * pow(max(dot(r, uKey), 0.), 41.);
  } else {
    // Broad stained-glass seams on the cape make its fold readable from behind.
    vec2 p = place.xy * vec2(5., 4.);
    vec2 g = vec2(p.x + p.y, p.x - p.y * .7);
    float edge = min(abs(fract(g.x) - .5), abs(fract(g.y) - .5));
    float aa = clamp(length(fwidth(g)) * .5, .015, .20);
    float seam = (1. - smoothstep(.028, .044 + aa, edge)) * (1. - smoothstep(.10, .26, aa));
    float tile = hash12(floor(g + .5));
    vec3 film = mix(base, pearl(ndv * .43 + tile * .45) * .40, .25);
    col = mix(film * (.76 + .37 * tile), vec3(.72, .43, .14), seam * .68) * (shadeLight(at, n) * .74 + .17);
  }
  return col + base * lit * (kind > 10.5 && kind < 11.5 ? .3 : .45);
}
varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef HERO
uniform vec4 uBad;
#endif
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #elif !defined(FAR)
  if (vW.y > .45) shadeSee(vW);
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 col = matter(vC, vStuff.x, n, view, vW, vUv, vStuff.w, vStuff.y, vLit, vL);
  #ifdef HERO
  // Turned: the colors run out of him. Cracked: a pale zigzag over ball and cape.
  float gray = dot(col, vec3(.3, .55, .15)); col = mix(col, vec3(.42, .30, .62) * (gray * 1.1 + .05), uBad.x * (abs(vStuff.x - 12.) < .5 ? .15 : .78));
  if (uBad.y > .5 && (abs(vStuff.x - 19.) < .5 || abs(vStuff.x - 20.) < .5 || abs(vStuff.x - 15.) < .5) && abs(vL.y) < .62 && abs(vL.z) > .3) { float zig = abs(vL.x - (vL.z < 0. ? .02 : .42) - .16 * (abs(fract(vL.y * 2.1) - .5) * 4. - 1.)); col = mix(col, vec3(.10, .03, .12), 1. - smoothstep(.085, .10, zig)); col = mix(col, vec3(1., .95, .82) * shadeLight(vW, n), 1. - smoothstep(.045, .06, zig)); }
  #endif
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function h({parts:t=0,swing:n=0,far:r=!1,figure:s=!1,hero:c=!1}={}){let l={};return t&&(l.PARTS=`${t}`),n&&(l.SWING=`${n}`),r&&(l.FAR=`1`),s&&(l.FIGURE=`1`),c&&(l.HERO=`1`),new o({name:`bang`,vertexShader:p,fragmentShader:m,vertexColors:!0,defines:l,uniforms:{...e,...u,...c&&{uBad:{value:new i}},...t&&{uPart:{value:Array.from({length:t},()=>new a)},uLit:{value:Array.from({length:t},()=>0)}},...n&&{uSwing:{value:[]}}}})}var g=class extends c{tube(e,t,n,r,i=!1){let a=this.index,o=a.length;super.tube(e,t,n,r,i);for(let e=o;e<a.length;e+=3)[a[e],a[e+1]]=[a[e+1],a[e]];return this}};function _(e,t,n,r,i,a){let o=[[-t*.42,0],[t*.43,0],[t*.63,n*.42],[t*r+t*.12,n],[t*r-t*.14,n*.92],[-t*.6,n*.36]],s=([e,t],n)=>[e,t,n],c={c:`#91704e`,k:18,b:a};e.press(o,.037,c,c,!0);let l=o.map(([e,i])=>[e*.82+t*r*.025,i*.91+n*.033]),u=[t*r*.2,n*.45,.037+t*.24],d=[u[0],u[1],-t*.19];for(let[t,n]of l.entries()){let r=l[(t+1)%l.length],o=s(n,.043),c=s(r,.043),f={c:i[t<3?0:1],k:17,b:a},p={c:i[+(t<3)],k:17,b:a};e.quad(o,c,u,u,f),e.quad(s(r,-.007),s(n,-.007),d,d,p)}}var v={night:`#1d3f7a`,moon:`#ffcf4a`,grass:`#3f8f4e`,red:`#e0423c`,sun:`#ffc629`,sky:`#3fa7e0`,cream:`#fbf2dd`,coral:`#f0705a`,mint:`#69c9a4`,plum:`#8d5bb8`,rose:`#f08cb0`,navy:`#27346b`,slate:`#2d4a45`,stone:`#8b7f96`,stoneDark:`#5f5570`,black:`#33323c`,gold:`#e8a92c`,wood:`#a56f42`},y=(e,t,n,r=0)=>({c:e,k:t,b:r,...n!==void 0&&{m:n}}),b=(e,t,n,r=0)=>Array.from({length:n*2},(i,a)=>{let o=a/(n*2)*Math.PI*2+r,s=a%2?t:e;return[Math.sin(o)*s,Math.cos(o)*s]});function x(e,t,n,r,i,a,o,s=0,c){let u=l(o),d=a?9:15,f=Array.from({length:d},()=>.84+u()*.3),p=r>0?[[.04,-r],[.34,-r*.72],[.68,-r*.34],[1,-.04],[.97,.06]]:[[1.02,0],[.98,.1],[.86,.17]],m=(e,t,i)=>f.map((a,o)=>{let s=o/d*Math.PI*2,c=e*n*(1+(a-1)*i);return[Math.sin(s)*c,t+(r>0&&t<0?(u()-.5)*r*.16:0),Math.cos(s)*c]});e.place(t).net(p.map(([e,t],n)=>m(e,t,n?1:.6)),{c:i,k:10,b:s},!0);let h=p[p.length-1][1],g=p[p.length-1][0];e.net([m(g,h,1),m(g*.5,h+.05,1),m(.001,h+.06,0)],c??{c:i,k:10,b:s},!0)}var S=(e,t,n,r,i,a)=>{e.tire(t,n,r,y(v.black,9),i?12:22,.05);for(let o of[1,-1]){let s=i?12:22;e.net([[.62,.41],[.8,.505]].map(([e,i])=>Array.from({length:s},(a,c)=>{let l=c/s*Math.PI*2;return[t[0]+o*i*r,t[1]+Math.cos(l)*e*n,t[2]+Math.sin(l)*e*n]})),y(a,3),!0,o<0)}};function C(e,t,n,r,i=0){let a=r?7:11;e.place(t).lathe([[n*.06,0],[n*.05,n*.2]],6,y(v.wood,2,void 0,i));for(let t=0;t<3;t++){let r=n*(.16+t*.25),o=n*(.34-t*.085);e.lathe([[o,r],[o*.86,r+n*.05],[.01,r+n*.36]],a,e=>y(e?`#2f8a5b`:`#ffffff`,4,void 0,i))}e.egg([0,n*1.03,0],[n*.05,n*.05,n*.05],y(v.sun,11,void 0,i),6,4)}function w(e,t,n,r,i,a,o=0){let s=a?7:12;e.place(t).lathe([[r,0],[r,n*.12],[r*1.02,n*.13],[r*1.02,n*.68],[r,n*.69],[r,n*.76],[r*.32,n*.97],[.001,n]],s,e=>y(e===2?v.cream:i,e===2?2:7,void 0,o))}function T(e,t,n,r,i,a,o=0){let s=(e,t,r)=>[e*n,t*n,r*n],c=(t,n,r,i)=>{let a=y(i,2,void 0,o);e.quad(t,n,r,r,a).quad(n,t,r,r,a)};e.place(t);for(let e of[1,-1])c(s(0,.9,.5),s(e*.34,.32,0),s(0,.1,.3),r),c(s(0,.9,-.5),s(0,.1,-.3),s(e*.34,.32,0),i),c(s(0,.1,.3),s(e*.34,.32,0),s(0,.1,-.3),i),c(s(e*.06,.72,.36),s(e*1.5,.9+a,-.12),s(e*.06,.72,-.36),r),c(s(e*.1,.42,.34),s(0,1.62,1.1),s(0,.24,.4),r),c(s(e*.1,.42,-.34),s(0,.24,-.4),s(0,1.45,-1.2),i),c(s(e*.05,1.56,1.04),s(0,1.34,1.52),s(0,1.62,1.1),v.coral)}function E(e,t,n,r,i,o,s,c=0){let l=[];for(let e=0;e<r;e++)for(let[t,i]of[[0,.82],[.22,.84],[.32,1],[.68,1],[.78,.84]]){let a=(e+t)/r*Math.PI*2;l.push([Math.sin(a)*i*n,Math.cos(a)*i*n])}e.place(t.clone().multiply(new a().makeTranslation(0,0,-i/2))).press(l,i,y(o,3,void 0,c),y(s,3,void 0,c),!0)}var D={tires(e,t,n,r){let i=t.shape.w;[v.sun,v.sky,v.coral].forEach((t,a)=>{e.place(n.clone().multiply(s((a-1)*(i/3),0,0,.1*(a-1)))),S(e,[0,.56,0],.86,.95,r,t)}),e.place(n.clone().multiply(s(0,1.45,0,.12)))},crayons(e,t,n,r){x(e,n,1.7,0,`#c9b6a4`,r,3),[[0,.05,4.4,v.red,.05,0],[.78,.25,3.5,v.sun,-.1,-.16],[-.76,.2,3.8,v.sky,.02,.14],[.3,-.75,3,v.grass,-.16,-.05],[-.35,.8,2.6,v.plum,.2,.08],[.55,.92,2,v.coral,.22,-.18]].slice(0,r?5:6).forEach(([t,i,a,o,c,l])=>w(e,n.clone().multiply(s(t,.05,i,0,1,c,l)),a,.44,o,r))},globe(e,t,n,r){let i=r?14:26;e.place(n).lathe([[1.5,0],[1.42,.3],[1.12,.52],[1.16,.72],[.9,.8]],i,e=>y(e===3||e===1?v.gold:`#a8323e`,3));let a=Array.from({length:i},(e,t)=>2.12+.3*Math.sin(t*2.4)+.16*Math.sin(t*5.1));e.net([[.8,.8],[1.24,1.15],[1.46,1.7]].map(([e,t])=>Array.from({length:i},(n,r)=>{let a=r/i*Math.PI*2;return[Math.sin(a)*e,t,Math.cos(a)*e]})).concat([a.map((e,t)=>{let n=t/i*Math.PI*2,r=1.46-(e-1.7)*.16;return[Math.sin(n)*r,e,Math.cos(n)*r]})]),y(`#bfe4f2`,8),!0),e.lathe([[1.44,1.72],[1,1.95],[.4,2.08],[0,2.1]],i,y(`#ffffff`,4)),C(e,n.clone().multiply(s(.1,1.95,0,0,1,.06,-.1)),2.1,r),e.place(n).egg([-.65,2.2,.5],[.3,.26,.3],y(`#ffffff`,4),8,6).egg([-.62,2.52,.52],[.2,.2,.2],y(`#ffffff`,4),8,6)},canvas(e,t,n,r){let i=t.shape.w;x(e,n.clone().multiply(s(0,0,.1,0,[1.35,1,.55])),2,0,`#6f8a55`,r,5);let a=n.clone().multiply(s(0,1.95,0,0,1,-.1,.13));e.place(a);let o=i-.7;for(let t of[1,-1])e.brick([0,t*3.1/2,0],[o+.84,.42,.44],.1,y(v.gold,3)),e.brick([t*(o+.42)/2,0,0],[.42,3.1,.44],.1,y(v.gold,3));let c=o/2,l=1.55-.12;e.quad([-c,-1.4300000000000002,.06],[c,-1.4300000000000002,.06],[c,l,.06],[-c,l,.06],y(v.night,0)).quad([c,-1.4300000000000002,-.06],[-c,-1.4300000000000002,-.06],[-c,l,-.06],[c,l,-.06],y(v.cream,2));let u=(t,n,r,i)=>e.press([[-c,-1.4300000000000002],[c,-1.4300000000000002],...Array.from({length:9},(e,r)=>{let i=r/8;return[c-2*c*i,-1.4300000000000002+n*(.55+.45*Math.sin(i*3.1+t))]})],r,y(i,0));u(.4,1.35,.1,`#2f6a7c`),u(2.6,.95,.14,v.grass);for(let[t,n,i]of[[.66,`#5f8fc4`,.09],[.5,`#ffe08a`,.12],[.36,v.moon,.15]])e.press(Array.from({length:r?12:22},(e,n)=>{let i=n/(r?12:22)*Math.PI*2;return[.55+Math.cos(i)*t,.55+Math.sin(i)*t]}),i,y(n,0));for(let[t,n,r]of[[-.95,.85,.17],[-.4,.3,.12],[-1.15,.05,.11]])e.press(b(r*1.4,r*.6,5).map(([e,r])=>[e+t,r+n]),.12,y(`#fff2b8`,0))},burst(e,t,n,r){x(e,n,1.5,0,`#d9c46a`,r,7),e.place(n).tube([[0,0,0],[.05,1.6,0]],.2,r?7:11,y(v.black,1,.1));let i=e=>n.clone().multiply(s(.05,2.55,e,.1,1,0,.12));e.place(i(-.22)).press(b(2,1.22,11),.2,y(v.black,1,.12),y(v.black,1,.12),!0),e.place(i(-.02)).press(b(1.84,1.12,11),.16,y(v.red,1,.15),y(v.black,1,.12)),e.place(i(.14)).press(b(1.42,.88,11,.14),.12,y(v.sun,1,.15),y(v.black,1,.12)),e.place(i(.26)).press([[-.15,.62],[.17,.62],[.1,-.16],[-.08,-.16]],.1,y(v.cream,1,.15),y(v.black,1,.1)),e.egg([.01,-.42,.06],[.14,.14,.1],y(v.cream,1,.15),10,6)},house(e,t,n,r){x(e,n,1.9,0,`#d8cdbb`,r,9),e.place(n),e.quad([-2,.2,1.4],[2,.2,1.4],[2,.24,-1.1],[-2,.24,-1.1],y(`#9ed8c2`,2)),e.place(n.clone().multiply(s(0,.24,-1.1,0,1,-.16))).press([[-2,0],[2,0],[2,2.7],[-2,2.7]],.07,y(`#8fcdf0`,2),y(v.cream,2),!0);for(let[t,n,i]of[[-1.2,2.1,.42],[-.75,2.2,.52],[-.25,2.08,.4]])e.egg([t,n,.1],[i,i*.8,.05],y(`#ffffff`,2),r?10:16,5);e.place(n);let i=y(v.coral,2),a=y(`#c9543f`,2),o=y(`#35588f`,2);e.quad([-.9,.2,.75],[.7,.2,.75],[.7,1.75,.75],[-.9,1.75,.75],i).quad([.7,.2,.75],[.7,.2,-.75],[.7,1.75,-.75],[.7,1.75,.75],a).quad([-.9,.2,-.75],[-.9,.2,.75],[-.9,1.75,.75],[-.9,1.75,-.75],a),e.quad([-.9,1.75,.75],[.7,1.75,.75],[-.1,2.75,.75],[-.1,2.75,.75],i),e.quad([-1.06,1.58,.95],[-.1,2.86,.95],[-.1,2.86,-.95],[-1.06,1.58,-.95],o).quad([.86,1.58,-.95],[-.1,2.86,-.95],[-.1,2.86,.95],[.86,1.58,.95],o).quad([-1.06,1.58,.95],[-1.06,1.58,-.95],[-.1,2.86,-.95],[-.1,2.86,.95],o).quad([.86,1.58,.95],[-.1,2.86,.95],[-.1,2.86,-.95],[.86,1.58,-.95],o);for(let[t,n,r,i,a]of[[-.45,1.2,.36,.42,`#fff0b0`],[.25,1.2,.36,.42,`#fff0b0`],[-.1,.55,.42,.74,v.wood]])e.quad([t-r/2,n-i/2,.77],[t+r/2,n-i/2,.77],[t+r/2,n+i/2,.77],[t-r/2,n+i/2,.77],y(a,n>1?11:2));C(e,n.clone().multiply(s(1.35,.22,.3)),1.6,r)},gear(e,t,n,r){x(e,n,1.7,0,`#9c8f86`,r,11),E(e,n.clone().multiply(s(-.15,1.75,0,.12,1,0,.1)),1.75,r?9:12,.5,v.mint,`#2f8f7a`),e.place(n.clone().multiply(s(-.15,1.75,.1,.12,1,Math.PI/2))).lathe([[1,.18],[1,.3],[.84,.3],[.84,.2]],r?14:26,y(v.cream,3)).lathe([[.36,.18],[.34,.5],[0,.56]],r?9:16,y(v.red,3)),E(e,n.clone().multiply(s(1.1,.85,.62,-.25,1,0,.4)),.92,8,.34,v.sun,`#c98a1c`)},hill(e,t,n,r){let i=r?14:24;e.place(n).egg([0,0,0],[2.15,2,2],y(`#7cc06a`,4),i,r?8:14).egg([1.15,0,.8],[1.35,1.15,1.25],y(`#4fa37e`,4),i,r?7:11);let a=(e,t)=>{let n=Math.sin(t)*2.05,r=Math.cos(t);return[Math.sin(e)*r*2.2,n,Math.cos(e)*r*2.05]};for(let t=0;t<(r?5:8);t++)e.tube([a(-.5+t*.09,.2+t*.13),a(-.46+t*.09,.27+t*.13)],.05,5,y(`#fff6e4`,4));for(let[t,n,r]of[[.35,.75,v.red],[-.9,.55,v.sun],[.05,.38,v.sky]]){let i=a(t,n);e.egg(i,[.24,.24,.24],y(r,7),9,6)}e.tube([[-.3,1.9,0],[-.38,2.5,.1],[-.3,2.95,.16]],.06,6,y(`#3a8f5a`,4));for(let t=0;t<6;t++){let n=t/6*Math.PI*2;e.egg([-.3+Math.cos(n)*.3,3+Math.sin(n)*.3,.2],[.2,.2,.08],y(v.rose,4),8,5)}e.egg([-.3,3,.26],[.17,.17,.1],y(v.sun,4),9,6)},arch(e,t,n,r){x(e,n.clone().multiply(s(0,0,0,0,[1.3,1,.6])),1.9,0,`#a8a0b4`,r,13);let i=[v.sky,v.sun,`#2f7fb8`,v.coral,`#46b7b0`],a=r?7:9;for(let t of[1.45,-1.45])for(let r=0;r<2;r++)e.place(n).brick([t,.5+r*.78,0],[.86,.76,.86],.05,y(i[(r+ +(t>0))%5],17),y(`#c99250`,18));for(let t=0;t<a;t++){if(t===Math.floor(a*.62))continue;let r=(t+.5)/a*Math.PI;e.place(n.clone().multiply(s(Math.cos(r)*1.45,1.72+Math.sin(r)*1.35,0,0,1,0,r))).brick([0,0,0],[.86,Math.PI*1.4/a,.86],.05,y(i[t%5],17),y(`#c99250`,18))}let o=.62*Math.PI;e.place(n.clone().multiply(s(Math.cos(o)*2.3,3.25,.2,.5,1,.3,o+.6))).brick([0,0,0],[.8,.55,.8],.05,y(v.sun,16),y(`#d29344`,18))},crane(e,t,n,r){x(e,n,1.4,0,`#d8b9a8`,r,17),T(e,n.clone().multiply(s(0,.1,0,.5)),1.35,`#fff3e2`,`#f0b9a0`,.35)},board(e,t,n,r){for(let t of[1,-1])e.place(n).tube([[t*1.1,0,.42],[t*.7,2.7,-.1]],.09,r?5:8,y(v.wood,2));e.tube([[0,0,-.75],[0,2.6,-.15]],.08,6,y(v.wood,2));let i=n.clone().multiply(s(0,1.62,.18,0,1,-.19));e.place(i).brick([0,0,0],[2.7,1.8,.14],.05,y(v.wood,2)),e.quad([-1.22,-.78,.08],[1.22,-.78,.08],[1.22,.78,.08],[-1.22,.78,.08],y(v.slate,6));let a=(t,n)=>e.tube(t.map(([e,t])=>[e,t,.09]),.035,4,y(n,6));a(Array.from({length:13},(e,t)=>{let n=t/12*Math.PI*2;return[-.4+Math.cos(n)*.32,.12+Math.sin(n)*.32]}),`#ffe9a8`);for(let e=0;e<8;e++){let t=e/8*Math.PI*2;a([[-.4+Math.cos(t)*.42,.12+Math.sin(t)*.42],[-.4+Math.cos(t)*.62,.12+Math.sin(t)*.62]],`#ffe9a8`)}a([[.35,-.5],[.35,.05],[.68,.38],[1,.05],[1,-.5],[.35,-.5]],`#ffffff`)}};function O(e,t){let n=new g(.7,t);for(let r of e.solids)D[r.look](n,r,s(r.pos[0],0,r.pos[2],-r.turn),t);return n.done()}export{C as a,y as c,g as d,h as f,u as h,w as i,b as l,f as m,T as n,E as o,d as p,O as r,x as s,v as t,_ as u};