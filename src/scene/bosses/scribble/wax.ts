/** Wax lines in the air. The shader turns every line toward the eye, breaks its edge on the grain of the paper, and draws eyes and mouth. Three drawings take turns, as in a flip book. */
import { DoubleSide, type IUniform, Matrix4, ShaderMaterial, Vector3, Vector4 } from "three";
import { look, SHADE } from "../../shade.ts";
import { BONES, BOX, CRAYON, FREE, HALF, HEART, LIMBS } from "./lines.ts";

export type WaxUniforms = Record<"uGrain" | "uBone" | "uLimb" | "uDraw" | "uEye" | "uLook" | "uMouth" | "uForm", IUniform>;
/** uDraw: x which of the three drawings, y how dizzy, z how much of him is drawn, w how far he is tangled. uForm: x how much he is a ball, y how strongly the loops say: kick here, z crayons in the box. uEye: lid left, lid right, slant, size of the pupil. uLook: where he looks. uMouth: open, smile, wide, skew. */
export const waxUniforms = (): WaxUniforms => ({ uGrain: { value: null }, uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) }, uLimb: { value: Array.from({ length: LIMBS * 4 }, () => new Vector3()) }, uDraw: { value: new Vector4() }, uEye: { value: new Vector4() }, uLook: { value: new Vector4() }, uMouth: { value: new Vector4() }, uForm: { value: new Vector4(0, 0, 4, 0) } });
const v3 = (a: readonly number[]) => `vec3(${a.map((x) => x.toFixed(4)).join(", ")})`;

/** hero: with the pieces of the hero. uBad: x turned, y cracked, z how the cape waves, w time in steps. uLoop: its middle and radius. uRun: x how much is drawn, y how strong, z turn at its start. */
export const heroUniforms = () => ({ uBad: { value: new Vector4() }, uLoop: { value: new Vector4() }, uRun: { value: new Vector4() } });
export const wax = (own: WaxUniforms & Partial<ReturnType<typeof heroUniforms>>, low: boolean, hero = false) => new ShaderMaterial({ name: hero ? "wax hero" : "wax lines", side: DoubleSide, alphaToCoverage: true, defines: { ...(!low && { FINE: 1 }), ...(hero && { HERO: 1 }) }, uniforms: { ...look, ...own },
  vertexShader: `attribute vec3 aDir; attribute vec4 aInfo, aHow; uniform mat4 uBone[${BONES}]; uniform vec3 uLimb[${LIMBS * 4}]; uniform vec4 uDraw, uForm; varying vec3 vW, vN, vRest; varying vec4 vInfo, vHow; varying float vHalf, vAway;
#ifdef HERO
uniform vec4 uBad, uLoop, uRun;
#endif
/** Every drawing is a little different. */
vec3 shiver(vec3 p) { float n = uDraw.x * 2.1; return vec3(sin(p.y * 5.3 + n) + sin(p.z * 9.1 - n * 1.7), sin(p.z * 4.7 + n * 1.3) + sin(p.x * 8.3 + n), sin(p.x * 5.9 - n) + sin(p.y * 7.7 + n * 2.3)) * .017; }
/** As a ball everything lies on one round form: hair, tail and loops are pulled in. */
vec3 balled(vec3 p) { vec3 r = (p - ${v3(HEART)}) / ${v3(HALF)}; float l = length(r); return ${v3(HEART)} + r / max(l, 1e-4) * mix(${v3(HALF)}, vec3(1.02), uForm.x) * mix(l, l > .97 ? min(1.07, .97 + (l - .97) * .3) : l, uForm.x); }
vec3 limbAt(int n, float t) { float s = 1. - t; int k = n * 4; return uLimb[k] * (s * s * s) + uLimb[k + 1] * (3. * s * s * t) + uLimb[k + 2] * (3. * s * t * t) + uLimb[k + 3] * (t * t * t); }
void main() {
  int kind = int(aHow.y + .5), bone = int(aHow.x + .5); mat4 m = bone >= ${FREE} ? uBone[bone] : modelMatrix * uBone[bone]; vec3 p, d; vInfo = aInfo; vHow = aHow; vRest = position; vHalf = 1.;
  if (kind == 0 || kind == 4) {
    if (kind == 4) { int n = int(aHow.w + .5); p = limbAt(n, position.x); d = limbAt(n, position.x + .02) - limbAt(n, position.x - .02); p += shiver(p * 1.4) * 1.3 + position.y * vec3(1., 0., .4); vRest = p; m = modelMatrix; float all = distance(uLimb[n * 4], uLimb[n * 4 + 3]) * 1.12; vInfo.y = position.x * all; vInfo.z = 9.; } else { vec3 q = position; d = aDir; if (bone == 0 && uForm.x > .001) { q = balled(position); d = balled(position + aDir * .04) - q; } p = q + shiver(position); if (int(aHow.z + .5) == 5) d *= step(aHow.w, uDraw.w + .02); }
    vec3 at = (m * vec4(p, 1.)).xyz, way = normalize((m * vec4(d, 0.)).xyz), eye = normalize(cameraPosition - at), side = cross(way, eye); float flat_ = length(side); side /= max(flat_, .05);
    float size = length(m[0].xyz) * (int(aHow.z + .5) == 5 ? step(1e-3, uDraw.w) : 1.), wide = aInfo.x * (1. + .13 * sin(vInfo.y * 3.1 + uDraw.x * 1.9)); vHalf = abs(aInfo.x); vInfo.x = sign(aInfo.x); at += side * wide * size;
    // From the heart of the tangle outward: gives the whole ball its form.
    vec3 out_ = kind == 4 ? vec3(0.) : bone == 0 ? (position - ${v3(HEART)}) / (${v3(HALF)} * ${v3(HALF)}) : vec3(0., .25, 0.); vN = mix(eye, normalize((m * vec4(out_ + 1e-4, 0.)).xyz), bone == 0 && kind == 0 ? .74 : .35); vN = normalize(vN) + side * sign(aInfo.x) * .55; vRest = position; vW = at; vAway = dot(normalize((m * vec4((position - ${v3(HEART)}) / ${v3(HALF)}, 0.)).xyz + 1e-5), eye);
  } else { vec3 q = position; if ((kind == 1 || kind == 2) && uForm.x > .001) q = mix(q, ${v3(HEART)} + (q - ${v3(HEART)}) * vec3(.88, .88, 1.03), uForm.x); if (kind == 1 || kind == 2) q = ${v3(HEART)} + (q - ${v3(HEART)}) * smoothstep(.84, .92, uDraw.z); if (kind == 3 && aHow.z > uForm.z + .5) q = vec3(0., .1, 0.); vec4 at = m * vec4(q + (kind == 3 || kind == 5 ? vec3(0.) : shiver(position) * .5), 1.); vW = at.xyz; vN = (m * vec4(aDir, 0.)).xyz; }
#ifdef HERO
  if (kind == 6 || kind == 7 && bone == 8) { float down = kind == 6 ? aInfo.y : .5; vec4 at = m * vec4(position + vec3(.05 * sin(position.x * 3. + uBad.w) * down, 0., -(.22 * uBad.z + .07 * sin(position.x * 4.5 + uBad.w * 1.7) * (.3 + uBad.z)) * down), 1.); vW = at.xyz; }
  if (kind == 8 && uBad.x < .05 || kind == 9 && uBad.y < .5) vW = (modelMatrix * vec4(${v3(HEART)}, 1.)).xyz;
  if (kind == 10) {
    // Three turns of one line, a little apart, as a hand draws them.
    float k = min(position.x, uRun.x), a = uRun.z + k * 6.2832 * 2.1; vec3 c = uLoop.xyz; float r = uLoop.w * (1. + .05 * sin(a * 2.3 + uDraw.x)); vec3 at = c + vec3(cos(a) * r, .55 + .32 * k  + .10 * sin(a * 1.7 + 1.), sin(a) * r), way = normalize(vec3(-sin(a), .06, cos(a))), eye = normalize(cameraPosition - at), side = normalize(cross(way, eye)); float wide = max(.27, distance(cameraPosition, at) * .017) * step(1e-3, uRun.y) * (.35 + .65 * uRun.y);
    vW = at + side * aInfo.x * wide; vHalf = .34; vInfo = vec4(aInfo.x, k * 17. * uLoop.w, min(k, max(uRun.x - k, 0.)) * 13.2 * uLoop.w, 0.); vN = eye + side * aInfo.x * .6; if (position.x > uRun.x + .03 || uRun.y < .001) vW = at;
  }
#endif
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,
  fragmentShader: `#define SHADE_FRAGMENT
uniform sampler2D uGrain; 
#ifdef HERO
uniform vec4 uBad, uRun;
#endif
uniform vec4 uDraw, uForm, uEye, uLook, uMouth; varying vec3 vW, vN, vRest; varying vec4 vInfo, vHow; varying float vHalf, vAway;
${SHADE}
const vec3 DEEP = vec3(.026, .012, .17), VIOLET = vec3(.135, .050, .62), LIGHT = vec3(.36, .21, .88), BLUSH = vec3(.86, .22, .50), BIND = vec3(.60, .44, .98), BELT = vec3(.03, .42, .36), INK = vec3(.016, .008, .06), PAPER = vec3(.80, .765, .72);
/** Color that is scribbled into a place, to and fro: 1 on a line, 0 in the gap. */
float hatch(vec2 p, float turn, float wide, vec4 g) { vec2 d = vec2(cos(turn), sin(turn)); float s = abs(fract(dot(p, d) / wide + .16 * sin(dot(p, vec2(-d.y, d.x)) * 5.) + (g.g - .5) * .3) - .5) * 2.; return 1. - smoothstep(.72, .95, s + (g.r - .5) * .35); }
/** A crayon line at distance d, half as thick as w, with a rough edge. */
float stroke(float d, float w, vec4 g, float px) { float rough = (g.r - .5) * .055; return 1. - smoothstep(w - px, w + px, abs(d) + rough); }
void main() {
  shadeNear(vW); int kind = int(vHow.y + .5);
  if (kind == 0 && vHow.w > (int(vHow.z + .5) == 5 ? uDraw.w : uDraw.z)) discard; if (kind == 4 && (.72 + .10 * vRest.x) > uDraw.z) discard; vec3 v = normalize(cameraPosition - vW), n = normalize(vN), col; float cover = 1., gloss = .5, glow = 0.; vec2 page = vec2(uDraw.x * .37, uDraw.x * .23);
  if (kind == 0 || kind == 4 || kind == 10) {
    // Along the line and across it, in meters.
    vec2 q = vec2(vInfo.y, vInfo.x * vHalf); vec4 g = texture2D(uGrain, q * vec2(.42, .62) + page + vHow.z * .31), s = texture2D(uGrain, q * vec2(.06, .55) + page.yx); float px = fwidth(vInfo.x), far = smoothstep(.10, .5, px);
    float end = vInfo.z < vHalf ? 1. - vInfo.z / vHalf : 0., edge = length(vec2(vInfo.x, end)), press = mix(g.r, .5, far * .6); int tone = int(vHow.z + .5); if (kind == 10) tone = 2;
    // The edge breaks in soft bites, not in single grains, so it stays clean when he is near.
#ifdef FINE
    float bite = textureLod(uGrain, q * vec2(.42, .62) + page + vHow.z * .31, 1.6).r, rim = edge + (bite - .5) * .52;
#else
    float rim = edge + (press - .5) * .42;
#endif
    float soft_ = max(fwidth(rim), px) * .75 + .01; cover = 1. - smoothstep(.80 - soft_, .80 + soft_, rim);
    // Crumbs of wax beside the line.
    cover = max(cover, step(.93, g.a) * step(edge, 1.) * (1. - far)); if (cover < .02) discard;
    // The high places of the paper take the wax. The deep ones stay white, more of them where the hand was light.
    col = tone == 0 ? DEEP : tone == 1 ? VIOLET : tone == 2 ? LIGHT : tone == 3 ? INK : tone == 4 ? BLUSH : tone == 5 ? BIND : BELT; float light = tone == 2 ? .10 : tone == 1 ? .02 : -.12, gap = smoothstep(.80 - light - .06, .80 - light + .06, press * .72 + s.b * .40 - .10 * (1. - edge * edge)) * (tone == 3 ? .25 : 1.) * (1. - .55 * far);
    col *= (.80 + .42 * s.b) * (1.12 - .62 * smoothstep(.45, .95, abs(vInfo.x))); vec3 white = mix(PAPER, col, tone == 0 ? .55 : .12); 
    if (kind == 0 && vHow.x < .5) {
      // Lines on the far side of the ball are seen from inside: dark. That keeps the front readable. Deep lines get no light.
      float away = smoothstep(.25, -.35, vAway) * (1. - .8 * smoothstep(1.08, 1.3, length((vRest - ${v3(HEART)}) / ${v3(HALF)}))); if (tone != 3) { col = mix(col, DEEP * .75, away * .9); gap *= 1. - .85 * away; white = mix(white, col, .5 * away); }
    }
    col = mix(col, white, gap); gloss = .55 * (1. - gap); if (tone == 5 && uForm.y > .01) { float wave = .5 + .5 * sin(vInfo.y * 2.6 - uTime * 11.); glow = uForm.y * (.30 + .70 * wave); col = mix(col, mix(vec3(.16, .62, .10), vec3(.55, .98, .22), wave), uForm.y * .92); }
  } else if (kind == 1) {
    vec2 q = vInfo.xy; vec4 g = texture2D(uGrain, q * .34 + page + vHow.z * .4); float px = fwidth(q.x), right = vHow.z < .5 ? 1. : -1., r = length(q) + .022 * sin(atan(q.y, q.x) * 3. + uDraw.x * 2.); cover = 1. - smoothstep(1. - px, 1. + px, r + (g.r - .5) * .06); if (cover < .02) discard;
    col = vec3(.93, .91, .88) * (.95 + .08 * g.g); vec2 to = q - uLook.xy * .36 - vec2(-right * .05, 0.); float d = length(to), size = uEye.w;
    // The pupil: a black blob that was scribbled round and round, with one white place.
    float ink = stroke(d, size, g, px); ink *= 1. - .8 * smoothstep(.80, .92, g.r); ink *= 1. - (1. - smoothstep(.085, .13, length(to - vec2(-.13, .15) * size * 2.)));
    if (uDraw.y > 0.) { float a = atan(to.y, to.x) / 6.2832 + uTime * .6 * right; ink = mix(ink, stroke(abs(fract(r * 2.3 - a) - .5) / 2.3, .085, g, px) * step(r, .8), uDraw.y); }
    col = mix(col, INK, ink); float lid = (right > 0. ? uEye.x : uEye.y), line = 1. - 2. * lid + uEye.z * q.x * right + .10 * (1. - q.x * q.x);
    if (lid > .001) { float in_ = smoothstep(line - px, line + px, q.y + (g.r - .5) * .06); vec3 skin = mix(PAPER, VIOLET, .30 + .70 * hatch(q, 1.1 + right * .25, .17, g)) * (.85 + .3 * g.b); col = mix(col, skin, in_); col = mix(col, INK, stroke(q.y - line, .055, g, px)); }
    // Two outlines that do not meet.
    float ring = max(stroke(r - .90, .085, g, px), stroke(length(q * vec2(1.03, .96) + vec2(.03, -.02)) - .93, .06, g.garb, px)); col = mix(col, INK, ring); gloss = .10 + .3 * ring;
  } else if (kind == 2) {
    vec2 q = vInfo.xy; vec4 g = texture2D(uGrain, q * vec2(.5, .30) + page); float px = fwidth(q.y) * .9, x = q.x / max(uMouth.z, .1), arch = 1. - x * x, base = uMouth.y * (x * x - .45) * .85 + uMouth.w * x * .32, top = base + .06 * arch, low = base - uMouth.x * 1.05 * pow(max(arch, 0.), .72);
    float inside = abs(x) < 1. ? min(top - q.y, q.y - low) : -1., slope = 1. + .9 * abs(x) * uMouth.x; float body = smoothstep(-px, px, inside + (g.r - .5) * .05);
    float lip = abs(x) < 1.0 ? min(stroke(q.y - top, .105, g, px) + stroke(q.y - low, .10 * slope, g.garb, px), 1.) : stroke(length(vec2((abs(x) - 1.) * uMouth.z * 1.6, q.y - base)), .13, g, px);
    // Dimples: short strokes at both corners.
    float corner = stroke((abs(x) - 1.03) * uMouth.z * 1.5 + (q.y - base) * .35, .075, g, px) * step(abs(q.y - base - .03), .20); lip = max(lip, corner); cover = max(body, lip); if (cover < .02) discard;
    col = mix(vec3(.10, .012, .09), vec3(.05, .006, .07), g.b); vec2 t = vec2(x * 1.25 - .12, (q.y - low) / max(uMouth.x, .05) * 1.6 - .12); float tongue = 1. - smoothstep(.62, .68, length(t * vec2(1., .9)) + (g.r - .5) * .08); col = mix(col, mix(PAPER, vec3(.80, .16, .34), .25 + .75 * hatch(q, .5, .16, g)), tongue);
    float teeth = smoothstep(-px, px, q.y - (top - .27 * min(1., uMouth.x * 1.6) * (.55 + .45 * arch)) + (g.r - .5) * .03) * body; vec3 white = vec3(.93, .91, .86); white = mix(white, INK, .8 * stroke(abs(fract(x * 3.2 + .5) - .5) / 3.2, .012, g, px * .4)); col = mix(col, white, teeth); col = mix(col, INK, lip); gloss = .12;
  }
#ifdef HERO
  else if (kind == 6) {
    // The cape is colored in with a crayon too: turquoise, with a pale hem.
    vec2 q = vInfo.xy; vec4 g = texture2D(uGrain, q * vec2(.62, .50) + page * .5); float in_ = min(min(q.x, 1. - q.x) * 2.2, min(q.y, 1. - q.y) * 1.4), h = hatch(q * vec2(1.8, 1.4), .9, .17, g); vec3 sea = mix(vec3(.02, .40, .42), vec3(.03, .56, .54), h) * (.86 + .28 * g.b); col = mix(sea, vec3(.90, .88, .78), 1. - smoothstep(.05, .075, in_ + (g.r - .5) * .03)); if (!gl_FrontFacing == (dot(vN, v) > 0.)) col = mix(col, vec3(.62, .50, .95), .0); gloss = .15;
  } else if (kind == 7) { float ray = vInfo.x; col = mix(vec3(1., .66, .06), vec3(.80, .42, .02), smoothstep(.72, .98, ray)); gloss = 1.4; }
  else if (kind == 8) { vec4 g = texture2D(uGrain, vRest.xy * .7); if (uBad.x < .05) discard; col = vec3(.020, .014, .045) * (.8 + .6 * g.b); cover = smoothstep(0., .4, uBad.x); gloss = .3; }
  else if (kind == 9) { col = mix(vec3(1., .97, .88), vec3(.03, .015, .08), vInfo.y); gloss = 0.; glow = 1. - vInfo.y; }
#endif
  else if (kind == 5) {
    // The box: cream card with a teal edge. In front, one little crayon for each that is left, and only its outline for each that is gone.
    int face = int(vInfo.z + .5); vec2 q = vInfo.xy; vec4 g = texture2D(uGrain, q * .24 + .1); gloss = .05; col = vec3(.84, .78, .64) * (.92 + .12 * g.g); vec3 teal = vec3(.03, .42, .36) * (.9 + .2 * g.g);
    if (face == 3) { float n = q.x / .47 + 1.5, i = floor(n + .5); vec2 c = vec2((q.x - (i - 1.5) * .47) * ${(BOX.w / 2).toFixed(3)}, q.y * ${(BOX.d / 2).toFixed(3)}); float hole = length(c); col = mix(vec3(.60, .54, .42), vec3(.03, .02, .05), 1. - smoothstep(.095, .108, hole)); }
    else if (face < 2) {
      col = mix(col, teal, max(smoothstep(.70, .72, -q.y), smoothstep(.80, .82, q.y))); float n = q.x / .47 + 1.5, i = clamp(floor(n + .5), 0., 3.); vec2 c = vec2(q.x - (i - 1.5) * .47, q.y - .03); float body = max(abs(c.x) - .115, abs(c.y + .12) - .38), tip = max(abs(c.x) - .115 * clamp((.56 - c.y) / .3, .3, 1.), abs(c.y - .4) - .16), d = min(body, tip) + (g.r - .5) * .03; bool there = (face == 0 ? i : 3. - i) + .5 < uForm.z;
      float px2 = fwidth(q.x); col = there ? mix(col, VIOLET * 1.15, 1. - smoothstep(-px2, px2, d)) : mix(col * mix(1., .74, 1. - smoothstep(-px2, px2, d)), vec3(.30, .25, .28), 1. - smoothstep(.022, .022 + px2, abs(d + .02)));
    } else if (face == 2) col = mix(col, teal, max(smoothstep(.70, .72, -q.y), smoothstep(.80, .82, q.y)));
  } else {
    // The crayon is a real one: a paper sleeve with two dark rings and a wave, and bare wax at both ends.
    float y = vInfo.y; vec4 g = texture2D(uGrain, vec2(vInfo.x * .6, y * .30) + .2); if (y > 5.) { col = mix(LIGHT, PAPER, .35) * (.8 + .4 * g.g); gloss = .4; } else { bool sleeve = y > ${(-CRAYON.half + 0.12).toFixed(2)} && y < ${(CRAYON.half - 0.61).toFixed(2)};
    if (sleeve) { float a = vInfo.x * 6.2832, mid = y + .3, ring = min(abs(abs(mid) - 1.12), 9.), wave = abs(mid) < .95 ? abs(abs(mid) - .78 - .05 * sin(a * 5.)) : 9.; col = vec3(.40, .22, .84) * (.90 + .16 * g.g); col = mix(col, vec3(.05, .02, .20), max(1. - smoothstep(.07, .085, ring), 1. - smoothstep(.022, .034, wave))); gloss = .10; }
    else { col = VIOLET * vec3(1., 1., 1.) * (.84 + .3 * g.g); col = mix(col, vec3(.72, .70, .78), .16 * smoothstep(.6, 1., g.r)); gloss = .9; } }
  }
#ifdef HERO
  // Turned: his wax goes gray, as if somebody had drawn over him with a pencil.
  if (kind != 7 && kind != 8) { float l = dot(col, vec3(.3, .5, .2)); col = mix(col, vec3(l) * vec3(1.05, .95, 1.35) * .9 + vec3(.02, .015, .03), uBad.x * (kind == 1 ? .25 : .80)); }
  // The loop of his power: turquoise wax between two dark edges, so that it is seen on pale and on dark floors.
  if (kind == 10) { float dark = smoothstep(.50, .60, abs(vInfo.x) + (dot(col, vec3(.4)) - .4) * .12 + max(0., 1. - vInfo.z / .3)); cover *= smoothstep(0., .3, uRun.y); col = mix(mix(vec3(.01, .56, .55), vec3(.22, .98, .90), dot(col, vec3(.4))), INK, dark); glow = .55 * (1. - dark); }
#endif
  if (dot(n, v) < 0.) n = -n; vec3 light = shadeLight(vW, n); col = col * mix(light, max(light, vec3(1.05)), glow); col += uKeyColor * gloss * .11 * pow(max(dot(n, normalize(uKey + v)), 0.), 18.);
  gl_FragColor = vec4(shadeFinish(col, vW), cover);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
