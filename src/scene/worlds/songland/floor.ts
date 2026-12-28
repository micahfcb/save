/**
 * The ground is a painted wood stage. Its picture is painted with a wide pine-green brush: the two roads of the boss, a flower where they meet, a scalloped ring around the
 * place of each drum, and leaves toward the rim. All of it is computed, so it is sharp at every distance. Only the shadows come from a small picture.
 * The drums light it: a pool in their own color, and a ring that runs out from them when they sound.
 */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { ROAD } from "../../../worlds/songland.ts";
import { SHADE, look } from "../../kit.ts";
import type { DrumLight } from "./drums.ts";
import { dye } from "./kiln.ts";
import { KEY } from "./light.ts";

const HALF = 25, SIDE = 512;
const vec = (hex: string) => `vec3(${dye(hex).map((v) => v.toFixed(4)).join(", ")})`;
function paintShade(spec: WorldSpec): DataTexture {
  const c = document.createElement("canvas"); c.width = c.height = SIDE; const g = c.getContext("2d", { willReadFrequently: true })!, kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; g.fillStyle = "#fff"; g.fillRect(0, 0, SIDE, SIDE); g.scale(SIDE / HALF / 2, SIDE / HALF / 2); g.translate(HALF, HALF); g.fillStyle = "#000";
  const pill = (x: number, z: number, r: number, from: number, to: number) => { g.lineCap = "round"; g.lineWidth = r * 2; g.beginPath(); g.moveTo(x + kx * from, z + kz * from); g.lineTo(x + kx * to, z + kz * to); g.stroke(); };
  g.globalAlpha = 0.88;
  for (const s of spec.solids) {
    const [x, , z] = s.pos;
    if (s.shape.kind === "box") { const co = Math.cos(s.turn), si = Math.sin(s.turn), w = s.shape.w / 2, d = s.shape.d / 2; g.beginPath(); for (const h of [0, s.h * 0.7]) { for (const [u, v] of [[-w, -d], [w, -d], [w, d], [-w, d]]) g.lineTo(x + u * co - v * si + kx * h, z + u * si + v * co + kz * h); g.closePath(); } g.fill(); continue; }
    if (s.look === "lolly") { g.beginPath(); g.ellipse(x, z, 0.75, 0.75, 0, 0, 7); g.fill(); pill(x, z, 0.13, 0, s.h - 1); g.beginPath(); g.ellipse(x + kx * (s.h - 1), z + kz * (s.h - 1), 1.1, 0.95, 0, 0, 7); g.fill(); }
    else { pill(x, z, s.shape.r, 0, s.h * 0.35); pill(x, z, s.shape.r * 0.6, 0, s.h * 0.75); }
  }
  const j = spec.jail, h = j.h * 0.82, z0 = j.pos[2] - j.d / 2, z1 = j.pos[2] + j.d / 2; g.beginPath(); for (const [x, z] of [[-j.w / 2, z0], [j.w / 2, z0], [j.w / 2, z1], [-j.w / 2, z1]]) g.lineTo(x, z); g.closePath(); for (const [x, z] of [[-j.w / 2 + kx * h, z0 + kz * h], [j.w / 2, z0], [j.w / 2, z1], [-j.w / 2, z1], [-j.w / 2 + kx * h, z1 + kz * h]]) g.lineTo(x, z); g.fill();
  const small = document.createElement("canvas"); small.width = small.height = SIDE / 3; const s = small.getContext("2d")!; s.imageSmoothingQuality = "high"; s.drawImage(c, 0, 0, small.width, small.height); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(small, 0, 0, SIDE, SIDE);
  const t = new DataTexture(new Uint8Array(g.getImageData(0, 0, SIDE, SIDE).data.buffer), SIDE, SIDE, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
const VERTEX = "varying vec3 vW; void main() { vW = vec3(position.x, 0., -position.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }";
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uSurface, uShadow; uniform vec4 uPad[4], uPadLight[4]; uniform float uHush; uniform vec3 uPadColor[4]; varying vec3 vW;
float ink(float d, float w) { float e = fwidth(d) + .004; return 1. - smoothstep(w - e, w + e, abs(d)); }
float fill(float d) { float e = fwidth(d) + .004; return 1. - smoothstep(-e, e, d); }
float hash21(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.545); }
/** One long brush leaf: 1 on it. */
float leaf(vec2 p, float l, float w) { float k = clamp(p.y / l, 0., 1.); float d = abs(p.x) - w * sin(3.1416 * pow(k, .7)) ; return fill(d) * step(0., p.y) * step(p.y, l); }
void main() {
  vec2 p = vW.xz; float r = length(p); vec3 v = cameraPosition - vW; float off = length(v), near = 1. - smoothstep(9., 24., off); v /= off;
  vec4 s = texture2D(uSurface, p / 2.7), s2 = texture2D(uSurface, p.yx / 11.); float wob = (s2.r - .5) * .22 + (s.a - .5) * .06, sun = texture2D(uShadow, p / ${(HALF * 2).toFixed(1)} + .5).g;
  vec3 mint = ${vec("#318379")}, deep = ${vec("#154f4d")}, cream = ${vec("#e7ac67")}, blue = ${vec("#34203c")}, butter = ${vec("#ffda79")}, rose = ${vec("#cb4434")};
  vec3 col = mix(mint, deep, smoothstep(13., 23., r + wob * 6.) * .75);
  // Leaves toward the rim, in two rows.
  float a = atan(p.x, -p.y), turn = 6.2832 / 40., la = (fract(a / turn) - .5) * turn * r, lb = (fract(a / turn + .5) - .5) * turn * r;
  float green = leaf(vec2(la + wob * .6, r - 16.8), 3.8, .40), light = leaf(vec2(lb + wob * .6, r - 15.4), 3.1, .30); col = mix(col, deep * .72, green * .75); col = mix(col, mix(mint, cream, .65), light * .8); col = mix(col, blue, max(ink(la + wob * .6, .045) * step(17.2, r) * step(r, 20.), 0.) * .7);
  vec2 dotAt = vec2(lb, r - 19.6); col = mix(col, rose, fill(length(dotAt) - .30)); col = mix(col, butter, fill(length(dotAt) - .12));
  // Small painted rosettes strewn over the green.
  float ring = r * 1.25 + wob * 1.6; col *= 1. + .021 * sin(ring * 6.2832) * near;
  vec2 cell = floor(p / 3.1), own = vec2(hash21(cell), hash21(cell + 17.3)), fp = p - (cell + .36 + .28 * own) * 3.1; float fr = length(fp), fa = atan(fp.x, fp.y) + own.x * 6., size = .31 + .16 * own.y, flower = 0.; vec3 petal = own.x < .34 ? cream : own.x < .67 ? rose : blue;
  if (r < 14.6) { float two = leaf(vec2(fp.x * .8 + fp.y * .6, -(fp.y * .8 - fp.x * .6) - .1), size * 2.3, .12) + leaf(vec2(-fp.x * .8 + fp.y * .6, -(fp.y * .8 + fp.x * .6) - .1), size * 2., .11); col = mix(col, deep * .62, min(two, 1.) * .85); col = mix(col, petal, fill(fr - size * (.62 + .38 * abs(cos(fa * 2.5))))); col = mix(col, own.x < .67 ? butter : cream, fill(fr - size * .3)); }
  // The roads.
  vec2 q = p - vec2(${ROAD.x.toFixed(1)}, ${ROAD.z.toFixed(1)}); float half1 = ${(ROAD.w / 2).toFixed(2)}, ns = max(abs(q.x) - half1, abs(q.y - ${((ROAD.north + ROAD.south) / 2 - ROAD.z).toFixed(2)}) - ${((ROAD.south - ROAD.north) / 2 + 1.6).toFixed(2)}), ew = max(abs(q.y) - half1, abs(q.x) - ${(ROAD.side + 1.6).toFixed(2)}), k = .7, hh = clamp(.5 + .5 * (ew - ns) / k, 0., 1.), road = mix(ew, ns, hh) - k * hh * (1. - hh) * 1. + wob * .35;
  // Their middle is a round place.
  road = min(road, length(q) - 3.5 + wob * .3); col *= 1. - .30 * exp(-max(road, 0.) / .35); col = mix(col, cream * (.96 + .08 * s.r), fill(road)); col = mix(col, blue, ink(road + .05, .085 + .04 * s2.a) * .92); col = mix(col, blue, ink(road + .34, .025) * .75);
  float along = abs(q.x) < abs(q.y) ? q.y : q.x, across = abs(q.x) < abs(q.y) ? q.x : q.y; if (length(q) > 3.7 && road < -.5) { float c = fract(along / 1.7) - .5; float d = abs(c)*1.42 + abs(across)*1.32 + .16*wob;
    col = mix(col,rose,fill(d-.35));
    col = mix(col,butter,fill(d-.18));
    col = mix(col,blue,fill(length(vec2(abs(c)-.46,across))-.068));
   }
  // The flower where they meet.
  float qa = atan(q.x, q.y), qr = length(q), pet = .5 + .5 * cos(qa * 8.); col = mix(col, blue, fill(qr - (1.2 + 1.35 * pow(pet, .55)) + wob * .2) * step(1.02, qr) * .95); col = mix(col, mix(rose, cream, .15), fill(qr - (1.05 + 1.22 * pow(pet, .8)) + wob * .2)); col = mix(col, cream, ink(qr - 1.5, .02) * pet * .8); col = mix(col, blue, fill(qr - .92)); col = mix(col, butter, fill(qr - .78)); col = mix(col, blue, ink(qr - .45, .03) * .7);
  // The place of each drum: a wooden rim with dark scallops. It stays when the drums walk away.
  vec2 cc = vec2(abs(p.x) - 5., p.y - (p.y > ${ROAD.z.toFixed(1)} ? 5.4 : -3.2)); float cr = length(cc), ca = atan(cc.x, cc.y), scal = cr - 2.42 - .09 * abs(sin(ca * 9.)); col = mix(col, cream, fill(scal)); col = mix(col, blue, ink(scal + .05, .05) * .9); col = mix(col, blue, ink(cr - 2.13, .022) * .8); col = mix(col, blue * .8, fill(cr - 1.72) * .25);
  // Through the paint, the golden pine of the stage. Grain carries
  // straight over the crosswalk, but restarts at each plank seam.
  float row = p.y*.59;
  float j = hash21(vec2(floor(row),17.));
  vec2 boards = vec2(p.x/8.4+j,row);
  vec2 seam = abs(fract(boards+.5)-.5)*vec2(8.4,1.69);
  vec4 grain = texture2D(uSurface,vec2(p.x*.111+j,p.y*.232+2.*j));
  float join = min(seam.x,seam.y);
  float wood = .81+.24*grain.r+.09*j-.15*grain.g-.11*grain.b;
  col *= wood;
  col = mix(col, vec3(.52,.245,.063)*(.62+.54*grain.r),ink(join-.058,.027)*.31);
  col *= 1.-.48*ink(join,.019);
  vec2 stud = abs(seam-vec2(.12,.15));
  col = mix(col,vec3(.043,.015,.007),fill(length(stud)-.033)*.84);
  col += vec3(.031,.016,.002)*grain.a;
  vec3 n = normalize(vec3((s2.r - .5) * .10 + (s.a - .5) * .03, 1., (s2.a - .5) * .10)), lit = uKeyColor * max(dot(n, uKey), 0.) * sun + uKeyColor * vec3(.06, .065, .09) * (1. - sun) + uFillUp + uFront * .5 + spotLight(vW, n), glow = vec3(0.);
  for (int i = 0; i < 4; i++) { vec4 at = uPad[i], l = uPadLight[i]; float d = distance(p, at.xy); col *= 1. - .42 * (1. - smoothstep(1.55, 2.0 + at.z * .5, distance(p, at.xy + vec2(-.34, -.16) * (1. + at.z)))); if (l.x + l.w <= 0.) continue; glow += uPadColor[i] * (l.x * (.85 + .9 * uHush) * exp(-max(d - 1.7, 0.) * .85) + l.w * (1. - smoothstep(.0, .34, abs(d - l.z))) * 1.7); }
  // A thin coat of oil catches the sun at grazing angles.
  vec3 m = reflect(-v, n); float away = 1. - max(dot(n, v), 0.); away *= away; vec3 c3 = (col * lit + skyMirror(m, .12 + .2 * s.a) * (.004 + .056 * away * away) * mix(.55, 1., sun)) * mix(vec3(1.), vec3(.30, .36, .60), uHush) + glow * (.35 + col);
  gl_FragColor = vec4(shadeFinish(c3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(surface: Texture, spec: WorldSpec, drums: DrumLight): { mesh: Mesh; dispose(): void } {
  const g = new CircleGeometry(23.4, 64), shadow = paintShade(spec), m = new ShaderMaterial({ name: "painted plank floor", uniforms: { ...look, ...drums, uSurface: { value: surface }, uShadow: { value: shadow } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); shadow.dispose(); m.dispose(); } };
}
