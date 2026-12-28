import{B as e,R as i,xt as n,zt as r}from"./scene-0nP_afjM.js";import{t}from"./finish-BehnpI6B.js";var a=`
vec3 hallMirror(vec3 r, float soft) {
  float s = .03 + soft * .5;
  vec3 c = mix(vec3(.023, .034, .082), vec3(.38, .095, .20), smoothstep(-.22 - s, -s, r.y));
  c = mix(c, vec3(.055, .040, .16), smoothstep(.11 - s, .59 + s, r.y));
  float seam = exp(-pow((r.y + .035) / (.085 + s), 2.));
  c += mix(vec3(.92, .46, .32), vec3(.24, .82, 1.), smoothstep(-.6, .55, r.x)) * seam * mix(.82, .20, soft);
  float side = exp(-pow((abs(r.x) - .70) / (.065 + s), 2.)) * smoothstep(-.15, .35, r.y);
  c += mix(vec3(.92, .27, .58), vec3(.20, .59, .96), smoothstep(-.4, .4, r.x)) * side * mix(.8, .2, soft);
  c += uKeyColor * mix(3., .5, soft) * pow(max(dot(r, uKey), 0.), mix(240., 9., soft)); return c;
}`,o=`${i}
attribute vec4 aStuff; varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef PARTS
uniform mat4 uPart[PARTS]; uniform float uLit[PARTS];
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
#ifdef FANS
uniform float uJoy;
#endif
void main() {
  mat4 at = modelMatrix; vec3 p = position, n = normal; vC = color; vLit = 0.;
  #ifdef PARTS
  int no = int(aStuff.z + .5); at = at * uPart[no]; vLit = uLit[no];
  #endif
  #ifdef FANS
  // The audience hops, each one in his own time, and higher when Larry falls over.
  if (aStuff.z > .5) { float q = uTime * (3.1 + uJoy * 3.) + aStuff.z * 2.4; p.y += abs(sin(q)) * (.22 + .75 * uJoy); p.xz += normalize(vec2(-position.z, position.x)) * sin(q * .5) * .16; }
  #endif
  vec4 q = at * vec4(p, 1.); vL = p;
  #ifdef SWING
  // A drum that was hit swells and jumps.
  for (int i = 0; i < SWING; i++) { vec2 d = q.xz - uSwing[i].xy; float k = uSwing[i].z * (1. - smoothstep(2.0, 2.6, length(d))) * smoothstep(0., 1., q.y); q.x += normal.x * k * .24; q.z += normal.z * k * .24; q.y += k * .26; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`,s=`
${t}
float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 staged(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float size, float open, float lit, vec3 place) {
  vec3 r = reflect(-view, n), light = shadeLight(at, n); float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 4.), fine = length(fwidth(place)); vec3 col;
  if (kind > 12.5 && kind < 13.5) {
    base = tourBurst(vec2(place.x, place.y - 1.42) * vec2(1.06, 1.14));
    kind = 0.;
  }
  if (kind > 11.5 && kind < 12.5) { vec2 q = vec2(atan(place.x, place.z + .001) * .80, place.y * .95) / size; q.x += .5 * mod(floor(q.y), 2.); vec2 c = fract(q) - .5; float w = min(fwidth(place.y) * 4., .2) + 1e-4; base = mix(vec3(.93, .18, .42), base, smoothstep(.24 - w, .24 + w, length(c))); kind = 3.; }
  if (kind < .5) col = base * light * open + hallMirror(r, .08) * (.07 + .72 * rim) * open + base * uFillUp * .10;
  else if (kind < 1.5) { // Velvet: dark where you look into it, light where it turns away.
    float edge = pow(1. - ndv, 2.); col = base * light * (.42 + 1.25 * edge) * open + base * .05; }
  else if (kind < 2.5) col = base * (hallMirror(r, .07) * 1.05 + light * .22 + .06) * open;
  else if (kind < 3.5) { float close = 1. - smoothstep(.012, .05, fine), g = hash13(floor(place * 34.)); col = base * light * open * (1. + (g - .5) * .30 * close) + hallMirror(r, .8) * (.05 + .30 * rim) * open; }
  else if (kind < 4.5) { vec3 shine = lit < 0. ? vec3(.62, .95, 1.) : base; float l = abs(lit); col = mix(base, shine, min(l * 2., 1.)) * (light * .30 + .10 + l * 2.7) + hallMirror(r, .2) * (.05 + .4 * rim); }
  else if (kind < 5.5) { vec2 q = uv * 22., w = fwidth(q); float close = 1. - smoothstep(.35, .9, max(w.x, w.y)), g = (abs(sin(q.x * 1.571)) * .5 + abs(sin(q.y * 1.571)) * .5); col = base * light * open * mix(.82, .55 + .55 * g, close); }
  else if (kind < 6.5) { // Glitter under a clear coat.
    float g = hash13(floor(place * 46.)), h = hash13(floor(place * 46.) + 7.), close = 1. - smoothstep(.008, .034, fine); vec3 tilt = normalize(n + (vec3(g, h, fract(g * 7.7)) - .5) * 1.1); float flash = pow(max(dot(reflect(-view, tilt), normalize(uKey + vec3(0., .25, 0.))), 0.), 10.) * close; col = base * light * (.55 + .5 * ndv) * open + (base * 2.2 + .35) * flash * open + hallMirror(r, .06) * (.06 + .7 * rim) * open; }
  else if (kind < 7.5) col = base * light * .45 * open + hallMirror(r, .03) * (.20 + .8 * rim);
  else if (kind < 8.5) { float g = .5 + .5 * sin(place.y * 9. + sin(place.x * 5. + place.y * 1.7) * 2.); base *= mix(1., .80 + .32 * g, 1. - smoothstep(.04, .14, fine)); col = base * light * open + hallMirror(r, .35) * (.05 + .45 * rim) * open; }
  else if (kind < 9.5) col = base * (light * .8 + .18) * open + hallMirror(r, .02) * (.05 + .5 * rim);
  else if (kind < 10.5) col = base * (light * .88 + .06) * open + hallMirror(r, .22) * (.035 + .4 * rim) * open;
  else if (kind < 11.5) { // Hair: locks with a band of light across them.
    float lock = .5 + .5 * sin(uv.y * 34. + sin(uv.x * 5.) * 1.5), close = 1. - smoothstep(.03, .10, length(fwidth(uv))); float band = pow(max(1. - abs(dot(n, normalize(uKey + view))  - .82) * 5., 0.), 2.); col = base * light * mix(1., .62 + .55 * lock, close) * open + (base + .12) * band * .55 * open + uRimColor * rim * .25; }
  else if (kind < 14.5) { float w = fwidth(length(place.xz)) * 9., g = .5 + .5 * sin(length(place.xz) * 62.); col = base * light * mix(.8, .55 + .5 * g, 1. - smoothstep(.2, .7, w)) + hallMirror(normalize(r + vec3(place.x, 0., place.z) * .14 * (g - .5)), .3) * (.12 + .5 * rim); }
  else if (kind < 15.5) {
    vec2 pane = vec2((place.x - sign(place.x) * .33) / .29, place.y / .29);
    col = prismLens(pane, r) * (light * .29 + .60) + hallMirror(r, .15) * (.09 + .23 * rim);
  } else {
    float glaze = pow(max(dot(r, uKey), 0.), 28.);
    col = base * (light * .93 + .13) + hallMirror(r, .20) * (.08 + .29 * rim) + glaze * vec3(.30, .25, .31);
  }
  return col + (kind > 3.5 && kind < 4.5 ? vec3(0.) : base * abs(lit) * .7);
}`,c=`
#define SHADE_FRAGMENT
${i}
${a}
${s}
varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #elif !defined(FAR)
  shadeSee(vW);
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 col = staged(vC, vStuff.x, n, view, vW, vUv, vStuff.w, vStuff.y, vLit, vL);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function l({parts:i=0,swing:t=0,fans:a=!1,far:s=!1,double:l=!1,figure:u=!1}={}){let d={};return i&&(d.PARTS=`${i}`),t&&(d.SWING=`${t}`),a&&(d.FANS=`1`),s&&(d.FAR=`1`),u&&(d.FIGURE=`1`),new r({name:`stage stuff`,vertexShader:o,fragmentShader:c,vertexColors:!0,side:l?2:0,defines:d,uniforms:{...e,...i&&{uPart:{value:Array.from({length:i},()=>new n)},uLit:{value:Array.from({length:i},()=>0)}},...t&&{uSwing:{value:[]}},...a&&{uJoy:{value:0}}}})}export{l as n,a as t};