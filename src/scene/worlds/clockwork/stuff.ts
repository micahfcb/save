/** One material for everything in the tower: painted iron, oiled brass, dark timber, lamps, leather, and the milky glass of the dial. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { DIAL } from "./light.ts";

/** What a surface is made of. The place on the cloth is in meters. `extra` of 10 + n: it belongs to spring number n and is pressed together when somebody bounces. BRASS with extra 1: the face of a cog, x is the way in from its teeth. GLASS: the dial, its place from -1 to 1. */
export const IRON = 0, BRASS = 1, WOOD = 2, GLOW = 3, LEATHER = 4, GLASS = 5;

/** The tower as brass sees it: deep teal, with the bright dial on one side and a small window on the other. */
export const TOWER = /* glsl */ `
vec3 towerAt(vec3 d) { float h = d.y; vec3 c = mix(vec3(.030, .075, .078), vec3(.012, .034, .044), smoothstep(-.1, .8, h)); vec3 w = normalize(vec3(0., .36, -1.)); float k = max(dot(d, w), 0.); c += vec3(2.3, 1.62, .80) * smoothstep(.80, .90, k) + vec3(.50, .36, .18) * pow(k, 5.); c += vec3(.75, .85, .80) * pow(max(dot(d, normalize(vec3(.7, .5, .75))), 0.), 14.) + vec3(.30, .20, .09) * exp(-pow((h + .12) * 5., 2.)); return c; }`;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
#ifdef MOVING
attribute vec3 aHub, aGo; uniform float uTime;
#endif
void main() {
  vec3 p = position, n = normal;
  if (aKind.y > 9.5) { vec4 s = uSwing[int(aKind.y - 9.5)]; p.y *= 1. - .30 * s.z; p.xz = s.xy + (p.xz - s.xy) * (1. + .10 * s.z * smoothstep(0., s.w, position.y)); }
  #ifdef MOVING
  // aGo: how fast it turns, where its axle points, and how far it swings if it is a pendulum.
  float a = aGo.z > 0. ? aGo.z * sin(uTime * aGo.x) : uTime * aGo.x, c = cos(a), s = sin(a); vec3 ax = vec3(sin(aGo.y), 0., cos(aGo.y)), q = p - aHub; p = aHub + q * c + cross(ax, q) * s + ax * dot(ax, q) * (1. - c); n = n * c + cross(ax, n) * s + ax * dot(ax, n) * (1. - c);
  #endif
  vW = p; vN = n; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${TOWER}
uniform sampler2D uGrain, uDial; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
/** A clock hand as a shadow: long along its own angle, with a round belly like the hands on his face. */
float hand(vec2 p, float a, float l, float w) { float c = cos(a), s = sin(a); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y); float t = clamp(p.y / l, -.18, 1.), k = w * (.35 + .65 * smoothstep(1., .55, t) * (.5 + .5 * sin(clamp(t, 0., 1.) * 9.))); k = p.y > l ? 0. : w * (1. - t * .75) + w * 1.5 * exp(-pow((t - .62) * 9., 2.)); return (1. - smoothstep(k - .008, k + .008, abs(p.x))) * step(-.18 * l, p.y) * step(p.y, l); }
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; vec4 g = texture2D(uGrain, vM / 1.7); float far = smoothstep(.01, .06, length(fwidth(vM))), gloss = 0., tight = 30., open = vTint.a, edge = 1. - max(dot(n, v), 0.);
  if (vKind.x > 4.5) {
    // The dial from behind: morning light through milk glass, with clouds that pass, and the shadows of numbers and hands.
    vec4 t = texture2D(uDial, vM * .5 + .5); float r = length(vM), cloud = texture2D(uGrain, vM * .22 + vec2(uTime * .006, 0.)).g; vec3 c = mix(vec3(2.05, 1.62, .94), vec3(1.05, 1.25, 1.12), smoothstep(-.3, .9, vM.y + vM.x * .4)); c *= .70 + .55 * cloud; c += vec3(1.5, 1.05, .45) * exp(-dot(vM - vec2(-.42, .34), vM - vec2(-.42, .34)) * 6.);
    float ink = max(t.r, max(hand(vM, -uTime * .010 - .9, .66, .050), hand(vM, -uTime * .12, .86, .036))); ink = max(ink, 1. - smoothstep(.070, .080, r)); c = mix(c, vec3(.016, .040, .044), ink * .93);
    gl_FragColor = vec4(shadeGrade(c), 1.);
  } else {
  if (vKind.x < .5) { float chip = smoothstep(.66, .74, g.g * .75 + g.r * .25) * step(vTint.a, 1.5); albedo = mix(albedo * (.82 + .32 * g.b), vec3(.20, .105, .045), chip * .75); extra = towerAt(reflect(-v, normalize(n + (g.rgb - .5) * .10))) * (.05 + .45 * pow(edge, 4.)); gloss = .30; tight = 30.; }
  else if (vKind.x < 1.5) {
    // Oiled brass: bright where hands and teeth rub it, brown where the oil stays.
    vec3 m = normalize(n + (g.rgb - .5) * .09); float oil = smoothstep(.25, .85, g.g); if (vKind.y > .5 && vKind.y < 1.5) { float w = abs(vM.x - .30); oil = max(oil * .8, (1. - smoothstep(.02, .035 + fwidth(vM.x), w)) * .85); }
    vec3 metal = vTint.rgb * mix(vec3(1.), vec3(.60, .47, .40), oil); extra = towerAt(reflect(-v, m)) * metal * (.85 + .6 * pow(edge, 4.)); albedo = metal * .42; gloss = mix(1.2, .5, oil); tight = 44.;
  }
  else if (vKind.x < 2.5) { float ring = sin((vM.y + g.g * .35) * 30.) * .5 + .5; albedo *= (.72 + .40 * ring) * (.85 + .3 * g.r); extra = uRimColor * .10 * pow(edge, 3.); }
  else if (vKind.x < 3.5) { extra = vTint.rgb * (2.3 + .2 * sin(uTime * (1.7 + vKind.y) + vKind.y * 9.)); albedo *= .2; }
  else { albedo *= .84 + .34 * g.g; extra = vTint.rgb * uRimColor * .34 * pow(edge, 2.4); gloss = .22; tight = 16.; }
  vec3 col = albedo * shadeLight(vW, n) * min(open, 1.) + extra * mix(.45, 1., min(open, 1.)) + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * min(open, 1.) * mix(vec3(1.), vTint.rgb, .5);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  }
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (grain: Texture, dial: Texture, springs: readonly Solid[], moving = false) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, springs.length), ...(moving ? { MOVING: 1 } : {}) }, name: moving ? "turning cogs" : "iron and brass", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uGrain: { value: grain }, uDial: { value: dial }, uSwing: { value: springs.length ? springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4()] } } });

const NUMBERS = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
/** The dial as it is seen from outside, black on nothing, with its middle at the origin and radius 1. Whoever stands inside sees it the other way round. */
export function drawDial(g: CanvasRenderingContext2D): void {
  g.strokeStyle = g.fillStyle = "#fff"; g.lineCap = "butt"; const ring = (r: number, w: number) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
  ring(0.97, 0.05); ring(0.865, 0.012); ring(0.60, 0.014); ring(0.30, 0.02);
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.lineWidth = i % 5 ? 0.012 : 0.034; g.beginPath(); g.moveTo(Math.sin(a) * 0.865, Math.cos(a) * 0.865); g.lineTo(Math.sin(a) * 0.95, Math.cos(a) * 0.95); g.stroke(); }
  NUMBERS.forEach((word, i) => {
    const a = i / 12 * Math.PI * 2; g.save(); g.rotate(a); g.translate(0, -0.73); g.lineCap = "butt";
    // The strokes of each letter: its lines, thick or thin.
    const wide: Record<string, number> = { I: 0.050, V: 0.115, X: 0.115 }, whole = [...word].reduce((s, c) => s + wide[c], 0); let x = -whole / 2;
    for (const c of word) { const w = wide[c], line = (x0: number, y0: number, x1: number, y1: number, thick: number) => { g.lineWidth = thick; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }; if (c === "I") line(x + w / 2, -0.10, x + w / 2, 0.10, 0.026); else if (c === "V") { line(x + 0.018, -0.10, x + w / 2, 0.10, 0.028); line(x + w - 0.018, -0.10, x + w / 2, 0.10, 0.012); } else { line(x + 0.018, -0.10, x + w - 0.018, 0.10, 0.028); line(x + w - 0.018, -0.10, x + 0.018, 0.10, 0.012); } x += w; }
    g.lineWidth = 0.014; for (const y of [-0.103, 0.103]) { g.beginPath(); g.moveTo(-whole / 2, y); g.lineTo(whole / 2, y); g.stroke(); } g.restore();
    // The bars between the panes.
    g.lineWidth = 0.012; const b = a + Math.PI / 12; g.beginPath(); g.moveTo(Math.sin(b) * 0.30, Math.cos(b) * 0.30); g.lineTo(Math.sin(b) * 0.60, Math.cos(b) * 0.60); g.stroke();
  });
}
