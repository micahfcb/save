/** The shaders of the Black Hole: a skin of dark optical glass with stars in it and a hot bright edge, a throat full of light that turns, belts of light, the whirl on the floor, and the crumbs that he spits. */
import { AdditiveBlending, CustomBlending, DoubleSide, OneFactor, OneMinusSrcAlphaFactor, type IUniform, ShaderMaterial } from "three";
import { SHADE, look } from "../../kit.ts";
import { OPTICS, POWER_LENS } from "./optics.ts";
import { BONES, STUFF } from "./shape.ts";

export type NightUniforms = { /** Half width and half height of the mouth, its middle, and its curve: above 0 he smiles. In radii of the body. */ uMouth: IUniform; /** x fat, y puffed cheeks, z how hot he is, w thickness of the lips. */ uFat: IUniform; /** x, y where he looks, z slant of the lids. */ uGaze: IUniform; /** x upper lid, y lower lid, z size of the pupil or the turn of the spiral, w 1 for spirals. */ uEye: IUniform; uBone: IUniform; /** Brightness of the three belts. */ uBelt: IUniform; /** x how fast the light in his throat turns: its angle. */ uSpin: IUniform; /** The hero: x turned by the bad guys, y the crack on his back. */ uBad?: IUniform };
const is = (n: number) => `abs(vPart - ${n}.) < .5`;
const VERTEX = /* glsl */ `
attribute vec2 aPart; uniform mat4 uBone[${BONES}]; uniform vec4 uMouth, uFat; varying vec3 vW, vN, vP, vC; varying vec2 vUv; varying float vPart, vBone;
vec3 onBall(vec2 c) { float x = c.x * uMouth.x, y = uMouth.z + c.y * uMouth.y + uMouth.w * c.x * c.x; return vec3(x, y, sqrt(max(.04, 1. - x * x - y * y))); }
/** The belly gets round below, and the cheeks come out beside the mouth. */
vec3 full(vec3 p) { float low = 1. - smoothstep(-.7, .95, p.y); p.xz *= 1. + uFat.x * low; p.y -= uFat.x * .35 * low * max(-p.y + .3, 0.); vec3 c = vec3(abs(p.x) - .66, p.y - uMouth.z - .04, p.z - .60); float k = exp(-dot(c, c) * 4.6) * uFat.y; p += vec3(p.x / (.18 + abs(p.x)) * .27, .03, .16) * k; return p; }
void main() {
  vec3 p = position, n = normal; vPart = aPart.y; vBone = aPart.x; vUv = uv; vC = color; vP = position;
  if (${is(STUFF.lip)}) { float a = position.x * 6.28318, t = position.y * 6.28318; vec2 c = vec2(cos(a), sin(a)); vec3 m = onBall(c), up = normalize(m), side = normalize(vec3(c.x * uMouth.y, c.y * uMouth.x, .0001)); n = side * cos(t) + up * sin(t); p = m + n * uFat.w * (1. + .12 * sin(a * 2. + 1.)); }
  else if (${is(STUFF.bowl)}) { float a = position.x * 6.28318, d = position.y; float r = 1. - d * d * .98; p = onBall(vec2(cos(a), sin(a)) * r); p.z = mix(p.z, .05, smoothstep(0., 1., d)); n = vec3(-cos(a), -sin(a), .7); vP = vec3(cos(a) * r, sin(a) * r, d); }
  else if (${is(STUFF.tooth)}) { float k = smoothstep(.10, .34, uMouth.y), x = position.x > 0. ? .24 : -.24; vec3 m = onBall(vec2(x / max(uMouth.x, .3) * .8, .97)); p = m + (position - vec3(x, .10, 0.)) * vec3(1., 1.1, 1.) * k - vec3(0., 0., .07); }
  if (${is(STUFF.skin)} || ${is(STUFF.lip)} || ${is(STUFF.bowl)} || ${is(STUFF.tooth)} || ${is(STUFF.bib)}) p = full(p);
  mat4 b = uBone[int(aPart.x + .5)]; vec3 s = vec3(dot(b[0].xyz, b[0].xyz), dot(b[1].xyz, b[1].xyz), dot(b[2].xyz, b[2].xyz)); n = mat3(modelMatrix) * (mat3(b) * (n / max(s, vec3(1e-5)))); vec4 w = modelMatrix * (b * vec4(p, 1.)); vW = w.xyz; vN = n; gl_Position = projectionMatrix * viewMatrix * w; }`;
const NOISE = /* glsl */ `
float hh(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float nn(vec3 p) { vec3 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(mix(hh(i), hh(i + vec3(1., 0., 0.)), f.x), mix(hh(i + vec3(0., 1., 0.)), hh(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hh(i + vec3(0., 0., 1.)), hh(i + vec3(1., 0., 1.)), f.x), mix(hh(i + vec3(0., 1., 1.)), hh(i + 1.), f.x), f.y), f.z); }
/** Stars that lie in the skin, one in some cells. */
float dust(vec3 p, float many, float share) { p *= many; vec3 i = floor(p), f = p - i - .5; float o = hh(i + 3.); if (o > share) return 0.; f -= (vec3(hh(i + 1.7), hh(i + 5.1), hh(i + 8.3)) - .5) * .5; float r = .13 + .12 * hh(i + 2.2); return (1. - smoothstep(r * .3, r, length(f))) * (.55 + .45 * sin(uTime * (1.2 + 3. * o) + o * 80.)); }`;
/** Dust, swirl and edge of the skin. The hero has them too. */
export const SKIN = /* glsl */ `${NOISE}
vec3 nightSkin(vec3 p, vec3 col, float edge, float hot) { float a = atan(p.x, p.z) + p.y * 2.6 + uTime * .10, cloud = nn(vec3(cos(a) * 1.7, p.y * 3., sin(a) * 1.7)); vec3 glow = mix(vec3(.10, .05, .42), vec3(.52, .10, .50), nn(p * 2.1 + 4.)) * smoothstep(.48, .85, cloud) * .42 + vec3(1.1, 1.05, 1.3) * dust(p, 6., .55) * 1.8 + vec3(1.2, .95, .55) * dust(p + 4.2, 3.6, .42) * 2.; return col + glow * (1. - hot * .7) + mix(mix(vec3(.95, .22, .62), vec3(2.6, 1.35, .42), smoothstep(.45, .85, edge)), vec3(2.4, .6, .1), hot) * pow(edge, 3.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${SKIN}
${OPTICS}
uniform vec4 uMouth, uFat, uGaze, uEye; uniform vec3 uBelt; uniform float uSpin;
#ifdef HERO
uniform vec4 uBad;
#endif
 varying vec3 vW, vN, vP, vC; varying vec2 vUv; varying float vPart, vBone;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col = vC, add = vec3(0.); if (dot(n, v) < 0.) n = -n; float edge = 1. - max(dot(n, v), 0.), gloss = .25, tight = 28., hot = uFat.z;
  if (${is(STUFF.skin)}) {
    vec2 q = vec2(vP.x / uMouth.x, (vP.y - uMouth.z - uMouth.w * pow(abs(vP.x / uMouth.x), 2.)) / uMouth.y); if (vP.z > 0. && dot(q, q) < 1.) discard;
    col = mix(col, vec3(.55, .05, .03), hot * (.55 + .45 * smoothstep(-1., 1., vP.y))); vec2 cheek = vec2(abs(vP.x) - .70, vP.y - .10); col = mix(col, vec3(.62, .10, .34), vP.z > 0. ? .75 * exp(-dot(cheek, cheek) * 42.) : 0.); vec3 lit = col * shadeLight(vW, n); col = nightSkin(vP, lit, edge, hot); col *= .53 + .47 * max(hot, smoothstep(.33, .82, edge)); gloss = .02; tight = 80.;
    // Golden fire surrounds a deep glass lens. The second image of the
    // filament is upside down, behind the stars in the middle.
    vec2 xy = lensXY(n,v);
    vec3 front = lensLight(n,v,xy,edge);
    // Keep the brow and bright whites separated from the window.
    float eyes = smoothstep(.18,.72,vP.z)*smoothstep(.1,.34,vP.y);
    front *= 1.-.69*eyes;
    front *= 1.-.57*smoothstep(.68,.92,vP.y);
    float wire = length(xy + vec2(.04,-.15))-.985;
    float crescent = (1.-smoothstep(.01,.065,abs(wire)))*smoothstep(.48,.79,-xy.y);
    col += front * mix(vec3(.88,1.,1.),vec3(1.,.57,.27),hot) * (1.-smoothstep(.64,.86,edge));
    col += vec3(1.5,.38,.075)*crescent + vec3(.28,.04,.64)*smoothstep(.32,.74,edge)*(1.-hot);
    col += vec3(.32,.83,1.12)*glint(xy-vec2(.68,.48));
    #ifdef HERO
    col = mix(col, vec3(dot(col, vec3(.33))) * vec3(.9, .8, 1.15), uBad.x * .6); float band = smoothstep(.20, .23, abs(vP.y - .56)); col = mix(col, mix(vec3(.02, .015, .03), vec3(.75), smoothstep(.17, .19, abs(vP.y - .56)) * (1. - band)) * shadeLight(vW, n), uBad.x * (1. - band));
    #endif
  } else if (${is(STUFF.bowl)}) {
    // The throat: arms of light that turn and fall into the dark. At the end there is nothing.
    float d = vP.z, a = atan(vP.y, vP.x), arms = .5 + .5 * sin(a * 3. + d * 7. - uSpin * 3.), fine = .5 + .5 * sin(a * 7. + d * 13. - uSpin * 5. + 1.); float band = (.22 + .78 * arms * arms) * (.7 + .3 * fine); vec3 c = mix(vec3(2.6, 1.25, .38), vec3(2.0, .30, 1.05), smoothstep(.12, .42, d)); c = mix(c, vec3(.40, .22, 2.1), smoothstep(.40, .70, d)); c = mix(c, vec3(2.6, .7, .1), hot);
    col = c * band * (1. - smoothstep(.62, .84, d)) * (.45 + .55 * smoothstep(0., .22, d)) + vec3(1.3, 1.2, 1.5) * smoothstep(.55, .62, d) * (1. - smoothstep(.62, .67, d)) * .8; gloss = 0.;
  } else if (${is(STUFF.eye)}) {
    vec2 g = vP.xy - uGaze.xy * .38; float up = uEye.x + uGaze.z * vP.x * (vBone < 1.5 ? -1. : 1.), lid = vP.y > up || vP.y < -uEye.y ? 1. : 0., r = length(g); col = vec3(1., .98, .94);
    if (uEye.w > .5) { float s = sin(atan(g.y, g.x) + r * 15. - uEye.z * 6.); col = mix(col, vec3(.30, .10, .62), smoothstep(-.1, .1, s) * step(r, .92)); }
    else { float p = uEye.z; col = mix(col, vec3(.98, .62, .10), 1. - smoothstep(p * 1.28 - .03, p * 1.28 + .03, r)); col = mix(col, vec3(.02, .01, .05), 1. - smoothstep(p - .03, p + .03, r)); add = vec3(1.5) * ((1. - smoothstep(.10, .15, length(g - vec2(-.16, .20) * (p / .5)))) + .6 * (1. - smoothstep(.05, .09, length(g - vec2(.16, -.14))))); }
    if (vP.z < 0.) add = vec3(0.); if (lid > .5) { col = mix(vec3(.23, .11, .52), vec3(.7, .1, .06), hot); add = vec3(0.); }
    #ifdef HERO
    if (lid > .5) col = mix(col, vec3(.03, .02, .05), uBad.x);
    #endif
    col = col * (shadeLight(vW, n) * .85 + .16) + add; gloss = lid > .5 ? .15 : .7; tight = 70.;
  } else if (${is(STUFF.lens)}) {
    // Long filaments run faster on the hot inner rim. Keep the outer
    // edge dark enough to read against a pale sky or a white card.
    float x = vUv.x, y = vUv.y, phase = x * 19. - uTime * (1.9 - y * .7);
    float d = y + .028 * sin(phase + y * 7.);
    float arc = .5 + .5 * sin(phase * 1.7 + y * 21.);
    vec3 fire = mix(vec3(2.2, .32, .035), vec3(.58, .032, .012), smoothstep(.3, .7, d));
    vec3 cold = mix(vec3(.12, .005, .065), vec3(2.4, .34, .012), arc);
    col = mix(fire, cold, smoothstep(.66, .84, d)) * (.68 + .42 * arc);
    col += vec3(3., 2., .93) * (1. - smoothstep(.04, .22, abs(d - .21)));
    col += vec3(1.6, .85, .42) * (1. - smoothstep(.012, .06, abs(d - .57))) * arc;
    col *= (.22 + .78 * (1. - smoothstep(.43, .5, abs(x - .5)))) * (.18 + .82 * smoothstep(0., .1, y) * (1. - smoothstep(.87, 1., y)));
    gloss = 0.;
  } else if (${is(STUFF.ring)}) {
    float i = vBone - 10.99, on = i < .5 ? uBelt.x : i < 1.5 ? uBelt.y : uBelt.z, run = .5 + .5 * sin(vUv.x * 31.4159 - uTime * (3.4 - i * .5)), bead = .5 + .5 * sin(vUv.x * 125.66 + uTime * 2.); if (on < .02) discard; float bevel = abs(sin(vUv.y*6.283));
    col = vC * (.55 + .9 * run * run + .28 * bead + .69*bevel) + vec3(1.) * pow(run, 9.) * .42;
    col += vec3(.65,.83,.94)*(1.-smoothstep(.04,.17,abs(bevel-.76)))*(.3+.7*run); col = mix(col, vec3(2.4), clamp(on - 1., 0., 1.)); gloss = 0.;
  } else if (${is(STUFF.brass)}) { vec3 r = reflect(-v, n); col = col * (skyMirror(r, .35) * 1.0 + .35 + .5 * shadeLight(vW, n)); gloss = .9; tight = 40.; }
  else if (${is(STUFF.lip)}) { col = mix(col, vec3(.9, .16, .06), hot) * shadeLight(vW, n) + mix(vec3(.55, .30, 1.2), vec3(1.6, .8, .3), .4) * pow(edge, 3.) * .6; gloss = .98; tight = 62.; col += vec3(.82,.32,.05) * pow(max(0.,sin(vUv.y*12.566+.3)),8.); }
  else if (${is(STUFF.bib)}) { float line = smoothstep(.90, .93, vUv.y) + step(vUv.x, .035) + step(.965, vUv.x); vec2 q = vec2(vUv.x - .5, vUv.y - .48) * vec2(1.3, 1.); float ball = length(q); vec3 print = mix(vec3(1., .74, .22), vec3(1., .45, .60), step(.0, sin(q.y * 38.))); q = mat2(.93, .36, -.36, .93) * q; float ring = abs(length(q * vec2(.52, 1.9)) - .185); col = mix(col, print, 1. - smoothstep(.165, .185, ball)); col = mix(col, vec3(.42, .22, .82), (1. - smoothstep(.018, .032, ring)) * step(min(ball - .19, -q.y), 0.)); col = mix(col, vec3(1., .36, .55), clamp(line, 0., 1.)); col *= shadeLight(vW, n) + .1; gloss = .05; }
  else if (${is(STUFF.limb)}) col = nightSkin(vP * 1.7 + 3., col * shadeLight(vW, n), edge * .8, hot);
  #ifdef HERO
  else if (abs(vPart - 10.) < .5) {
    // The cape: ruby glass with a golden hem, the star of the team, and the crack after the first hit.
    vec2 q = vec2((vUv.x - .5) * 2.0, .46 - vUv.y) * vec2(1., 1.82); col *= .80 + .26 * sin((vUv.x - .5) * 19. - 1.) * smoothstep(.1, .9, vUv.y); bool back = dot(vN, cameraPosition - vW) < 0.; float a = atan(q.x, q.y), s = length(q) / (.74 + .26 * cos(a * 5.)), hem = smoothstep(.93, .94, vUv.y) + step(vUv.x, .035) + step(.965, vUv.x); col = mix(col, vec3(1., .72, .16), clamp(hem, 0., 1.)); col = mix(col, vec3(1., .74, .14) * (1.1 - .3 * s), 1. - smoothstep(.33, .345, s)); col = mix(col, col * vec3(.5, .42, .6), uBad.x);
    float way = -.44 - (q.y - .10) * .10 + .15 * (abs(fract(q.y * 2.1) - .5) * 4. - 1.), off = abs(q.x + way * -1.), inside = step(-.70, q.y) * step(q.y, .60), wide = .055 * (1. - smoothstep(.2, .66, abs(q.y + .07))) + .012; col = mix(col, vec3(.10, .01, .05), uBad.y * inside * (1. - smoothstep(wide + .035, wide + .05, off))); col = mix(col, vec3(1.3, 1.2, 1.05), uBad.y * inside * (1. - smoothstep(wide - .01, wide + .01, off)));
    col = col * (shadeLight(vW, n) + .08) + vC * vec3(1.6, 1.1, 1.3) * pow(edge, 2.5) * .5; float fold = abs(fract(vUv.x*5.+.1)*2.-1.);
    col *= .55+.52*fold;
    col += vec3(.62,.19,.35)*smoothstep(.76,.99,fold)*(1.-uBad.x);
    col += vec3(.48,.91,1.)*smoothstep(.97,1.,vUv.y);
    gloss = .65; tight = 50.; }
  #endif
  else { col = col * (shadeLight(vW, n) + .05) + uRimColor * pow(edge, 4.) * .3; gloss = .35; tight = 30.; }
  col += gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function night(own: NightUniforms): ShaderMaterial { const m = new ShaderMaterial({ name: own.uBad ? "black hole hero" : "black hole", defines: own.uBad ? { HERO: 1 } : {}, uniforms: { ...look, ...own }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide }); m.vertexColors = true; return m; }

/** The whirl on the floor: arms of light and dust that run toward him. x how strong, y its angle, z 1 when he breathes in, w how far it reaches. */
export function whirl(own: { uWhirl: IUniform }): ShaderMaterial {
  return new ShaderMaterial({ name: "whirl", transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...look, ...own }, vertexShader: "uniform vec4 uWhirl; varying vec2 vQ; void main() { vQ = position.xz; vec4 w = modelMatrix * vec4(position.x * uWhirl.w, 0., position.z * uWhirl.w, 1.); w.y = .035; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${NOISE}
uniform vec4 uWhirl; varying vec2 vQ;
void main() { float r = length(vQ), a = atan(vQ.y, vQ.x); if (r > 1.) discard; float w = a + 2.4 * log(r + .08) + uWhirl.y, s = sin(w * 4.) * .5 + .5, f = sin(w * 9. + r * 6.) * .5 + .5, fade = (1. - smoothstep(.5, 1., r)) * smoothstep(.10, .26, r); float bits = nn(vec3(cos(w) * 9., sin(w) * 9., r * 16. + uTime * 5.)); vec3 c = mix(vec3(1., .62, .20), vec3(.90, .18, .62), smoothstep(.22, .55, r)); c = mix(c, vec3(.22, .36, 1.), smoothstep(.5, .95, r)); c *= pow(s, 2.5) * .55 + pow(f, 5.) * .30 + smoothstep(.74, .84, bits) * 1.1; gl_FragColor = vec4(c * fade * uWhirl.x * (.7 + .8 * uWhirl.z), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}
/** Star crumbs that fly along the line, or balls of fire, or puffs of smoke out of his ears. uFrom xyz and w: share of the way. uTo xyz and w: 0 crumbs, 1 fire, 2 smoke. */
export function crumbs(own: { uFrom: IUniform; uTo: IUniform }): ShaderMaterial {
  return new ShaderMaterial({ name: "star crumbs", transparent: true, depthWrite: false, uniforms: { ...look, ...own }, vertexShader: /* glsl */ `
attribute vec4 aOne; uniform vec4 uFrom, uTo; varying vec2 vQ; varying vec4 vOne; varying float vOn; uniform float uTime;
void main() { vQ = position.xy; vOne = aOne; float k = uFrom.w; vec3 c, x = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), y = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); float size; vec2 q = position.xy;
  if (uTo.w > 1.5) { float g = fract(aOne.x + uTime * 1.1), side = aOne.y > .5 ? 1. : -1.; c = uFrom.xyz + uTo.xyz * side * (1. + g * 1.1) + vec3(0., .3 + g * 1.5, 0.) + (aOne.zwx - .5) * .3 * g; size = (.16 + .42 * g) * smoothstep(0., .15, g); vOn = (1. - g) * k; }
  else { float go = clamp(k * 1.5 - aOne.x * .5, 0., 1.), wide = smoothstep(0., .25, go); vec3 way = uTo.xyz - uFrom.xyz, side = normalize(vec3(way.z, 0., -way.x)); c = uFrom.xyz + way * go; c += side * (aOne.y - .5) * 2.2 * wide + vec3(0., (aOne.z - .3) * 1.1 * wide + sin(go * 3.14) * .5, 0.); size = (uTo.w > .5 ? .55 + .5 * aOne.w : .22 + .26 * aOne.w) * smoothstep(0., .06, go) * (1. - smoothstep(.92, 1., go)); vOn = 1.; float r = aOne.w * 6. + uTime * 7. * (aOne.y - .5), cs = cos(r), sn = sin(r); q = mat2(cs, sn, -sn, cs) * q; }
  gl_Position = projectionMatrix * viewMatrix * vec4(c + (x * q.x + y * q.y) * size, 1.); }`, fragmentShader: /* glsl */ `
uniform vec4 uTo; varying vec2 vQ; varying vec4 vOne; varying float vOn;
void main() { float r = length(vQ), a = atan(vQ.x, vQ.y), on; vec3 c; if (uTo.w > 1.5) { on = (1. - smoothstep(.55, 1., r)) * vOn * .7; c = vec3(.62, .55, .70); } else if (uTo.w > .5) { on = 1. - smoothstep(.75, 1., r); c = mix(vec3(3., 2., .5), vec3(2.4, .35, .03), smoothstep(.2, .85, r)); } else { float s = r / (.66 + .30 * cos(a * 5.)); on = 1. - smoothstep(.92, 1., s); c = mix(vOne.w < .5 ? vec3(1.5, .85, .12) : vec3(.12, .95, 1.15), vec3(1.9, 1.8, 1.5), 1. - smoothstep(.1, .5, s)); } gl_FragColor = vec4(c, on);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}
/** The small hole of the hero's power, on the floor: a dark middle with a hot edge, and arms of light that run into it. uHole: its middle and its radius. uHow: x how far it is open, y its angle, z the flash when it shuts. */
export function hole(own: { uHole: IUniform; uHow: IUniform }): ShaderMaterial {
  return new ShaderMaterial({ name: "small hole", transparent: true, premultipliedAlpha: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { ...look, ...own }, vertexShader: "uniform vec4 uHole; varying vec2 vQ; void main() { vQ = position.xz; float r = length(vQ); vec4 w = vec4(uHole.xyz + vec3(vQ.x * uHole.w, .06 + .5 * smoothstep(.4, 1., r) * (1. - smoothstep(.75, 1., r)), vQ.y * uHole.w), 1.); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${NOISE}
${POWER_LENS}
uniform vec4 uHow; varying vec2 vQ;
void main() { float r = length(vQ), a = atan(vQ.y, vQ.x), w = a + 2.2 * log(r + .06) + uHow.y, s = sin(w * 3.) * .5 + .5, f = sin(w * 8.) * .5 + .5, on = uHow.x, core = max(.001,.33 * on); float dark = 1. - smoothstep(core * .85, core, r), rim = exp(-pow(abs(r - core) * 17., 2.)), fade = (1. - smoothstep(.55 * on, max(.02, on), r)) * smoothstep(core * .8, core * 1.3, r), bits = smoothstep(.72, .82, nn(vec3(cos(w) * 7., sin(w) * 7., r * 12. + uTime * 6.)));
  // Night lies under the arms, so that the hole is as strong on paper as on a dark carpet.
  vec3 arm = mix(mix(vec3(1.9, .95, .22), vec3(1.25, .16, .72), smoothstep(.30, .55, r)), vec3(.16, .42, 1.5), smoothstep(.55, .95, r)); float lit = clamp(pow(s, 2.) * .75 + pow(f, 4.) * .35 + bits * .8, 0., 1.), body = fade * .94; vec3 c = mix(vec3(.075, .02, .23), arm, lit) * body;
  c += powerLens(vQ*vec2(1.,-1.)/core) * dark * smoothstep(.0,.26,on);
  c += vec3(.32,.91,1.74)*body*pow(f,18.)*.37; c += vec3(2.2, 1.35, .45) * rim * on; c += vec3(.95, .62, 1.0) * uHow.z * (1. - smoothstep(.15, .6, r)); gl_FragColor = vec4(c, clamp(dark + body + rim * on + uHow.z * .8 * (1. - smoothstep(.15, .6, r)), 0., 1.) * step(.01, on));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}
