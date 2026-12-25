/** Chalk on a blackboard, for a figure in space: forms rubbed with the side of a chalk, and lines that are drawn by hand again and again. No pictures are loaded. */
import { DoubleSide, type IUniform, ShaderMaterial } from "three";
import { look, SHADE } from "../../shade.ts";
import { BONE, BONES, CORD, HOSE, INK, LINE, STUFF, TRAIL } from "./shapes.ts";

/** Fill of his forms: the board of the world, linear (.030, .052, .046), 30 % darker, so that he stands out from the floor. */
const BOARD = "vec3(.021, .036, .032)", BLUE = "vec3(.13, .47, .92)", PINK = "vec3(.98, .30, .50)", VOID = "vec3(.004, .008, .010)";

const COMMON = /* glsl */ `
uniform mat4 uBone[${BONES}]; uniform vec4 uCloth; uniform float uSmile; varying vec4 vFlat; varying vec3 vW;
/** Where the grain is pinned: to him, as if he stood on a flat board. */
void pin() { vec4 a = projectionMatrix * viewMatrix * modelMatrix * vec4(0., 1.6, 0., 1.); vFlat = vec4(a.xy / a.w, a.w / projectionMatrix[0][0], a.w / projectionMatrix[1][1]); }
/** The cloth of the bag. uCloth: how pear-shaped, how far the top flops aside, how limp. The same sums are in vacuum.ts, for the eyes. */
vec3 cloth(int bone, vec3 q) {
  if (bone == 0) { float y = q.y; q.xz *= 1. - uCloth.x * y + uCloth.z * .10 * sin(y * 7. + q.x * 3.); q.x += uCloth.y * smoothstep(-.6, 1., y) * (y + .6) * .5; q.y -= uCloth.z * .16 * abs(q.x) * step(0., y); }
  if (bone == ${BONE.nozzle}) { float k = q.y * .5 + .5; q.x *= mix(.36, 1., k * k * .4 + k * .6); q.z *= mix(1.1, .75, k); }
  return q;
}
/** Both jaws bend together: up at the ends is a smile. */
vec3 smile(int bone, vec3 q, vec3 p) { if (bone == 1 || bone == 2) p += modelMatrix[1].xyz * uSmile * (q.x * q.x - .35); return p; }
`;

const GRAIN = /* glsl */ `
varying vec4 vFlat; varying vec3 vW;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
/** Place on the flat drawing in meters, and the size of a pixel there. */
vec2 sheet(out float pixel) { pixel = 2. * uPixel.y * vFlat.w; return (gl_FragCoord.xy * uPixel * 2. - 1. - vFlat.xy) * vFlat.zw; }
/** The pores of the board: never finer than two pixels, so that nothing flickers. */
float pores(vec2 q, float pixel) { float s = max(.030, pixel * 1.9); return soft(q / s) * .62 + soft(q / (s * 2.7) + 7.) * .38; }
/** Chalk is flat: the light changes it only a little. */
vec3 lit(vec3 n) { return uKeyColor * (.35 + .55 * max(dot(n, uKey), 0.)) + mix(uFillDown, uFillUp, n.y * .5 + .5) * .8; }
`;

export type RubUniforms = Record<"uBone" | "uCloth" | "uSmile" | "uGaze" | "uEye" | "uSwirl" | "uHand" | "uWhole" | "uShow", IUniform>;

/** The filled forms. uGaze: x, y, tilt of the lids. uEye: edge of the upper and of the lower lid, size of the pupil (or turn of the spiral), 1 dizzy. */
export function rub(own: RubUniforms): ShaderMaterial {
  return new ShaderMaterial({ name: "chalk rub", uniforms: { ...look, ...own },
    vertexShader: `attribute vec3 aPart; varying vec3 vQ, vU, vN; varying float vStuff, vBone;\n${SHADE}\n${COMMON}
void main() {
  int bone = int(aPart.x + .5); float e = 2. / aPart.z; vec3 u = position, q = sign(u) * pow(abs(u) + 1e-6, vec3(e)), n = sign(u) * pow(abs(u) + 1e-6, vec3(2. - e)); vU = u; vQ = q; vStuff = aPart.y; vBone = aPart.x; q = cloth(bone, q);
  mat4 m = modelMatrix * uBone[bone]; vec3 p = smile(bone, q, (m * vec4(q, 1.)).xyz), sx = m[0].xyz, sy = m[1].xyz, sz = m[2].xyz; vN = normalize(sx * n.x / max(dot(sx, sx), 1e-8) + sy * n.y / max(dot(sy, sy), 1e-8) + sz * n.z / max(dot(sz, sz), 1e-8));
  vW = p; pin(); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`,
    fragmentShader: `#define SHADE_FRAGMENT\nvarying vec3 vQ, vU, vN; varying float vStuff, vBone; uniform vec4 uGaze, uEye; uniform float uSwirl, uHand, uWhole; uniform vec2 uShow;\n${SHADE}\n${GRAIN}
/** Strokes of the hand, so many in a meter. Each has its own pressure. */
float strokes(vec2 d, float turn, float many, out float no) { float x = d.x * many / 7., y = d.y * many, lane = y + (soft(vec2(x * .9 + turn * 3.7, y * .21)) - .5) * 2.2 + (soft(vec2(x * 3.1, y * .7 + turn)) - .5) * .5; no = floor(lane); float mid = 1. - abs(fract(lane) - .5) * 2., push = hash(vec2(no, turn)) * .45 + soft(vec2(x * 1.7 + no * 5.3, no)) * .55; return clamp(smoothstep(0., .62, mid) * (.40 + .85 * push), 0., 1.); }
void main() {
  float pixel; vec2 q = sheet(pixel); vec3 n = normalize(vN); int stuff = int(vStuff + .5); float g = pores(q, pixel), side = dot(n, uKey) * .5 + .5;
  // He is rubbed in strokes, all in the direction of the hand. Each has its own pressure, and the hand draws them again three times a second.
  vec2 d = vec2(q.x * .80 + q.y * .60, -q.x * .60 + q.y * .80); float turn = floor(uHand * .5), head = stuff == ${STUFF.jaw} || stuff == ${STUFF.pale} ? smoothstep(.024, .034, pixel) : 0., no, streak = strokes(d, turn, 7. / uWhole, no); if (head > 0.) { float other; streak = mix(streak, strokes(d + 3., turn, 2.9 / uWhole, other), head); }
  if (uShow.y < 1. && clamp(d.x / (5. * uWhole) + .5, 0., 1.) * .6 + hash(vec2(no, 3.)) * .4 > uShow.y * 1.02 - .01) discard; float tooth = g * .48 + streak * .52;
  vec3 board = ${BOARD}, ink = vec3(.90, .88, .80); float cover = .5;
  if (stuff == ${STUFF.bag}) {
    // Broad stripes of sky blue, between them thin white dust. Pink cheeks below the eyes.
    float a = atan(vU.x, vU.z), s = abs(fract(a * 1.75 + .5) - .5) * 2., w = fwidth(a) * 3.5; w = min(w, .2); float stripe = smoothstep(.40 - w, .40 + w, s + (streak - .5) * .16);
    ink = mix(vec3(.80, .84, .86), ${BLUE}, stripe); cover = mix(.20, .80, stripe) * mix(.62, 1.1, smoothstep(.15, .85, side));
    vec2 c = vec2(abs(vQ.x) - .60, vQ.y + .16); float cheek = (1. - smoothstep(.12, .30, length(c * vec2(1., 1.25)))) * step(0., vQ.z); ink = mix(ink, ${PINK}, cheek); cover = mix(cover, .90, cheek);
  } else if (stuff == ${STUFF.jaw}) { ink = vec3(.92, .90, .83); cover = mix(mix(.16, .60, smoothstep(.25, .95, side)), mix(.30, .74, smoothstep(.25, .95, side)), head); if (vBone < 1.5 && abs(vQ.y + .05) < .24 && vQ.z > -.5) { ink = ${BLUE}; cover = .82; } else if (vBone > 15.5 && vQ.y > .35) { ink = ${BLUE}; cover = .80; } }
  else if (stuff == ${STUFF.wheel}) { float r = length(vQ.yz); bool hub = r < .30; ink = hub ? ${PINK} : vec3(.86, .86, .82); cover = hub ? .9 : r > .80 ? .62 : .14; }
  else if (stuff == ${STUFF.dark}) { board = ${VOID}; float a = atan(vQ.y, vQ.x), r = length(vQ.xy), s = fract(a / 6.2832 * 3. + r * 1.6 + uTime * 2.); cover = uSwirl * .8 * smoothstep(.35, .15, abs(s - .5) * 2.); ink = ${PINK}; }
  else if (stuff == ${STUFF.pink}) { ink = ${PINK}; cover = .60 + .32 * side; }
  else if (stuff == ${STUFF.pale}) { ink = vec3(.88, .88, .84); cover = .30 + .36 * side; }
  float edge = min(.10 + pixel * 1.2, .25), on = smoothstep(1. - cover - edge, 1. - cover + edge, tooth * .86 + .07); vec3 col = mix(board, ink * lit(n), on);
  // What the hand has rubbed off lies between the strokes as thin dust.
  col += ink * lit(n) * (1. - on) * cover * (.05 + .16 * soft(q * 2.3 + 5.) * g);
  if (stuff == ${STUFF.eye}) {
    // The eye: chalk rubbed until it is solid white. The pupil is bare board, wiped clean, with one dot of light.
    vec3 u = normalize(vU), to = normalize(vec3(uGaze.x, uGaze.y, 1.)); float a = acos(clamp(dot(u, to), -1., 1.)), rough = (g - .5) * .10, w = min(pixel * 2.4, .2), left = vBone < 4.5 ? 1. : -1.; vec3 white = vec3(1.02, 1., .93) * (.82 + .30 * side) * (.90 + .14 * g);
    if (uEye.w > .5) { vec3 X = normalize(cross(vec3(0., 1., 0.), to)), Y = cross(to, X); float t = atan(dot(u, Y), dot(u, X)) * left, s = fract(a * 1.55 - t / 6.2832 - uEye.z); col = mix(white, vec3(.05, .24, .62), smoothstep(.48, .56, s + rough) * smoothstep(1., .92, s + rough)); }
    else { col = mix(${VOID}, white, smoothstep(uEye.z - w, uEye.z + w, a + rough)); vec3 spot = normalize(to + vec3(-.24, .26, 0.) * uEye.z * 1.7); col = mix(col, vec3(1.2), 1. - smoothstep(uEye.z * .27, uEye.z * .27 + w, acos(clamp(dot(u, spot), -1., 1.)) + rough * .5)); }
    // Lids: the same blue as the bag, with a dark edge.
    float up = asin(clamp(u.y, -1., 1.)), lid = max(up + left * u.x * uGaze.z - uEye.x, -up - uEye.y), shut = smoothstep(-w, w, lid + rough), rim = 1. - smoothstep(.05, .05 + w, abs(lid + rough)); col = mix(col, mix(${BOARD}, ${BLUE} * lit(n), smoothstep(.30, .42, tooth)), shut); col = mix(col, ${VOID}, rim * .92);
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}

export type LineUniforms = Record<"uBone" | "uCloth" | "uSmile" | "uCord" | "uTrail" | "uHose" | "uSuck" | "uHand" | "uWhole" | "uShow" | "uPuff" | "uPuffHow", IUniform>;

/** The drawn lines. uPuffHow: size of the puff, how far up it goes, 1 when he eats the line, so that the crumbs have its color, and 1 while the line is the broad one of the partner. uHand: number of the drawing, 6 in a second. uSuck: how strong the wind is, how far it is now. uTrail: x, how fresh (0 gone), z. uShow: how much of the lines and of the rubbing is drawn. */
export function lines(own: LineUniforms): ShaderMaterial {
  const spline = (name: string, list: string, n: number, kind = "vec3") => `${kind} ${name}(float t) { float x = t * ${n - 1}., i = min(floor(x), ${n - 2}.), f = x - i; int k = int(i); ${kind} a = ${list}[max(k - 1, 0)], b = ${list}[k], c = ${list}[k + 1], d = ${list}[min(k + 2, ${n - 1})]; return .5 * (2. * b + (c - a) * f + (2. * a - 5. * b + 4. * c - d) * f * f + (3. * b - a - 3. * c + d) * f * f * f); }`;
  return new ShaderMaterial({ name: "chalk lines", uniforms: { ...look, ...own }, side: DoubleSide, alphaToCoverage: true,
    vertexShader: `attribute vec3 aB; attribute vec4 aS, aW; varying vec4 vS, vL; uniform vec4 uCord[${CORD}]; uniform vec3 uTrail[${TRAIL}], uHose[${HOSE}]; uniform vec4 uSuck, uPuff, uPuffHow; uniform float uWhole; varying float vLip; uniform float uHand;\n${SHADE}\n${COMMON}
float rnd(float x) { return fract(sin(x * 127.1 + 3.7) * 43758.5453); }
/** The hand never draws the same line twice. */
float shaky(float seed, float u) { float x = u * 5. + seed * 91. + floor(uHand) * 17.3, i = floor(x), f = fract(x); return mix(rnd(i), rnd(i + 1.), f * f * (3. - 2. * f)) - .5; }
vec3 support(vec3 l, float p) { float q = p / (p - 1.); vec3 a = pow(abs(l) + 1e-5, vec3(q - 1.)); return sign(l) * a / pow(dot(a, abs(l)), 1. / p); }
/** The point of the outline of a form at an angle, as the eye sees it now. */
vec3 outline(int bone, mat4 m, float turn, float power, float off) {
  vec3 c = m[3].xyz, to = cameraPosition - c; float far = length(to); vec3 V = to / far, X = normalize(cross(vec3(0., 1., 0.), V)), Y = cross(V, X), d = cos(turn) * X + sin(turn) * Y, n = d, x; mat3 w = mat3(m);
  for (int i = 0; i < 3; i++) { x = support(n * w, power); float s = clamp(dot(n, w * x) / far, 0., .9); n = d * sqrt(1. - s * s) + V * s; }
  return smile(bone, x, c + w * cloth(bone, x)) + d * off;
}
${spline("wire", "uCord", CORD, "vec4")}
${spline("way", "uTrail", TRAIL)}
${spline("arm", "uHose", HOSE)}
void main() {
  int bone = int(aS.x + .5), kind = int(aS.y + .5); float u = aS.z, side = aS.w, width = aW.x, seed = aW.y, near = .05, shake = shaky(seed, u); vec3 p, t; mat4 m = modelMatrix * uBone[bone]; vS = aS; vL = vec4(aW.xyw, 1.); bool gone = dot(m[0], m[0]) < 1e-5; float whole = uWhole;
  if (kind == ${LINE.outline}) { float o = position.y * whole; p = outline(bone, m, position.x, aW.z, o); t = outline(bone, m, position.x + .06, aW.z, o) - outline(bone, m, position.x - .06, aW.z, o); vL.w = 1.6; }
  else if (kind == ${LINE.ribs}) { p = (modelMatrix * vec4(arm(u), 1.)).xyz; t = mat3(modelMatrix) * (arm(min(u + .01, 1.)) - arm(max(u - .01, 0.))) * 50.; near = 0.; vL.w = 3.8; }
  else if (kind < ${LINE.ribs}) { vec3 q = cloth(bone, position); p = smile(bone, q, (m * vec4(q, 1.)).xyz); t = mat3(m) * aB; near = kind == ${LINE.fixed} ? .06 : 0.; vL.w = length(t); }
  else if (kind == ${LINE.cord}) { vec4 c = wire(u); p = c.xyz; t = wire(min(u + .006, 1.)).xyz - wire(max(u - .006, 0.)).xyz; vS.z = c.w; near = .02; }
  else if (kind == ${LINE.suck}) {
    // Short strokes on a funnel that turns into his mouth.
    float reach = uSuck.z, wide = uSuck.w, back = fract(rnd(position.y * 9.7 + 1.3) + uSuck.y * (.62 + .3 * position.z)), k = clamp(back + u * .2, 0., 1.), s = pow(k, .8), r = mix(wide, .16, s) * (.45 + .55 * position.z), dr = (.16 - wide) * .8 * pow(max(k, .02), -.2) * (.45 + .55 * position.z), a = position.y * 6.2832 + k * 5.2; vec3 q = vec3(cos(a) * r, .34 + (.5 + .5 * sin(a)) * r * .5, mix(reach, 1.5, k));
    p = (modelMatrix * vec4(q, 1.)).xyz; t = mat3(modelMatrix) * vec3((cos(a) * dr - sin(a) * r * 5.2), ((.5 + .5 * sin(a)) * dr + .5 * cos(a) * r * 5.2) * .5, 1.5 - reach); width *= smoothstep(0., .12, k) * uSuck.x * 2.; if (uPuffHow.z > .5) vL.z = ${INK.gold}.; gone = uSuck.x < .02 || back > .97; vL.w = 1.3;
  } else if (kind == ${LINE.puff}) {
    float age = uPuff.w, a = position.y * 6.2832 * 3. + position.z * 2., up = .15 + .85 * position.z, far = uPuffHow.x * (.55 + .45 * fract(position.y * 5.7)) * (1. - (1. - age) * (1. - age)); vec3 d = normalize(vec3(sin(a), up * uPuffHow.y, cos(a)));
    p = uPuff.xyz + d * max(far - u * uPuffHow.x * .34 * (1. - age), 0.); p.y = max(p.y, .05); t = d; width *= smoothstep(1., .55, age) / whole * uPuffHow.x * .6; gone = age <= 0. || age >= 1.; vL.w = .8;
  } else {
    /* From far it gets broader, so that it can still be followed. */ p = way(u); width *= clamp(length(cameraPosition - p) / 9.5, 1., 2.) * (1. + .9 * uPuffHow.w); vL.x = width; vL.w = p.y; gone = p.y < .02; p.y = .025; t = way(min(u + .01, 1.)) - way(max(u - .01, 0.)); vec3 e = normalize(vec3(t.z, 0., -t.x) + 1e-5); p += e * (side * width * .5 * (1. + .22 * sin(p.x * 2.3 - p.z * 1.9)) + position.y * .16 * shake + .07 * sin(p.x * 1.5 + p.z * 2.1)); gone = gone || dot(t, t) < 1e-6; vW = p; pin(); vLip = 0.; gl_Position = gone ? vec4(0., 0., -9., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); return;
  }
  vec3 V = normalize(cameraPosition - p), e = normalize(cross(t, V) + 1e-5); bool pipe = kind == ${LINE.pipe} || kind == ${LINE.ribs}; p += e * ((side * width * .5 * (1. + shake * .30) + (pipe ? 0. : shake * .045)) * whole) + V * near * whole;
  vW = p; pin(); gl_Position = gone ? vec4(0., 0., -9., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.);
  // How high the edge of his upper lip lies in the picture. No stroke of the wind goes above it, so his face stays free.
  vec4 lip = projectionMatrix * viewMatrix * (modelMatrix * uBone[${BONE.top}] * vec4(0., -.35, 1., 1.)); vLip = (lip.y / lip.w - vFlat.y) * vFlat.w;
}`,
    fragmentShader: `#define SHADE_FRAGMENT\nvarying vec4 vS, vL; varying float vLip; uniform vec2 uShow; uniform float uWhole;\n${SHADE}\n${GRAIN}
void main() {
  float pixel; vec2 q = sheet(pixel); int kind = int(vS.y + .5), ink = int(vL.z + .5); float u = vS.z, v = abs(vS.w), g = pores(q, pixel), blur = clamp(pixel * 2.4 / vL.x, .06, .5), run = u * vL.w; bool wire = kind == ${LINE.cord}, pipe = kind == ${LINE.pipe} || kind == ${LINE.ribs} || wire, floor_ = kind == ${LINE.trail};
  vec3 blue = vec3(.16, .52, .95), chalk = vec3(.96, .94, .86), col = ink == ${INK.blue} ? blue : ink == ${INK.pink} ? vec3(1., .34, .54) : ink == ${INK.gray} ? vec3(.02, .03, .035) : ink == ${INK.gold} ? vec3(1., .74, .10) : chalk, light = lit(normalize(vec3(uKey.x * .4, .8, uKey.z * .4)));
  if (kind < ${LINE.cord} && u > clamp((uShow.x - vL.y * .6) / .4, 0., 1.) * 1.001 - .0005) discard;
  // The line on the floor has its grain on the floor.
  if (floor_) { g = pores(vW.xz, pixel); run = vW.x + vW.z; } if (wire) run = u;
  // Pressure changes along the stroke. Its middle is full, its edge breaks into grains, and it starts and ends a little thin.
  float press = .80 + .28 * soft(vec2(run * 3.1 + vL.y * 50., vL.y * 9.)), ends = pipe || floor_ ? 1. : smoothstep(0., .07, u) * smoothstep(1., .90, u) * .5 + .5;
  if (pipe) {
    // Board inside, and an edge on both sides. The hose has ribs.
    float w = (wire ? .085 : .13) / vL.x, edge = smoothstep(1. - w - blur, 1. - w + blur, v), rib = kind == ${LINE.ribs} ? smoothstep(.34, .20, abs(fract(run * 2.6 + (1. - v * v) * .22) - .5)) : wire ? smoothstep(.30, .24, abs(fract(run * 1.1 + (1. - v * v) * .06) - .5)) : 0., cover = max(max(edge, rib * .92) * press, kind == ${LINE.pipe} ? .42 * (1. - v) : .16);
    gl_FragColor = vec4(shadeFinish(mix(${BOARD}, (kind == ${LINE.ribs} ? mix(blue, chalk, max(edge, rib)) : wire ? mix(chalk, blue, rib * (1. - edge)) : col) * light, smoothstep(1. - cover - .14, 1. - cover + .14, g * .86 + .07)), vW), 1.);
  } else {
    float cover = press * ends * (1. - smoothstep(.62 - blur, 1., v)) * (floor_ ? .30 + .74 * vL.w : 1.06) * (kind == ${LINE.suck} ? smoothstep(0., -.22 * uWhole, q.y - vLip) : 1.), a = smoothstep(1. - cover - .10, 1. - cover + .10, g * .86 + .07); if (a < .35) discard; gl_FragColor = vec4(shadeFinish(col * light, vW), a);
  }
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}
