/**
 * The one material of the coloring book: a thing drawn with a thick black outline, white inside until its place is coloured (field.ts). World, puddles, boss and hero use it.
 *
 * `drawn(pieces)` makes one geometry of many simple pieces. Each piece brings its outline along: the same shape once more, a little larger, black and turned inside out. So a drawing is one draw call.
 * A piece: shape, at, turn, size, `color`, `bone` (its joint), `zone` (0: coloured by its place. 1 to 4: a part of Mister Blank, by `uFill`. 5: always coloured. 6: always white. 7: all black), `line` (how thick its outline is, 1 as usual, 0 none).
 */
import { BufferAttribute, BufferGeometry, Color, Euler, Matrix4, Quaternion, ShaderMaterial, Vector3, Vector4 } from "three";
import { look, SHADE } from "../../kit.ts";
import { FIELD, ink } from "./field.ts";

type N3 = readonly [number, number, number];
export type Drawn = { shape: BufferGeometry; at?: N3; turn?: N3; size?: number | N3; color?: string; bone?: number; zone?: number; line?: number };
export const PLACE = 0, ALWAYS = 5, WHITE = 6, BLACK = 7;

/** The shapes are used up. The same shape may stand in several pieces. */
export function drawn(pieces: readonly Drawn[]): BufferGeometry {
  const p: number[] = [], n: number[] = [], o: number[] = [], c: number[] = [], e: number[] = [], index: number[] = [], m = new Matrix4(), q = new Quaternion(), v = new Vector3(), color = new Color(), used = new Set<BufferGeometry>();
  for (const piece of pieces) {
    const g = piece.shape.clone(), size = piece.size ?? 1, first = p.length / 3, line = piece.line ?? 1, zone = piece.zone ?? PLACE; used.add(piece.shape); if (!g.getAttribute("normal")) g.computeVertexNormals();
    g.applyMatrix4(m.compose(new Vector3(...(piece.at ?? [0, 0, 0])), q.setFromEuler(new Euler(...(piece.turn ?? [0, 0, 0]))), typeof size === "number" ? new Vector3(size, size, size) : new Vector3(...size)));
    const at = g.getAttribute("position"), normal = g.getAttribute("normal"), sum = new Map<string, Vector3>(), key = (i: number) => `${Math.round(at.getX(i) * 500)},${Math.round(at.getY(i) * 500)},${Math.round(at.getZ(i) * 500)}`; color.set(piece.color ?? "#ffffff");
    // At a sharp edge the outline goes out between the two sides.
    for (let i = 0; i < at.count; i++) { const k = key(i), s = sum.get(k); v.fromBufferAttribute(normal, i).normalize(); if (s) { if (s.clone().normalize().dot(v) < 0.999) s.add(v); } else sum.set(k, v.clone()); }
    const tri: number[] = []; if (g.index) for (let i = 0; i < g.index.count; i++) tri.push(g.index.getX(i)); else for (let i = 0; i < at.count; i++) tri.push(i);
    for (const hull of line > 0 && zone !== BLACK ? [0, 1] : [0]) {
      const base = p.length / 3;
      for (let i = 0; i < at.count; i++) { p.push(at.getX(i), at.getY(i), at.getZ(i)); v.fromBufferAttribute(normal, i).normalize(); n.push(v.x, v.y, v.z); v.copy(sum.get(key(i))!).normalize(); o.push(v.x, v.y, v.z); c.push(color.r, color.g, color.b); e.push(piece.bone ?? 0, hull ? BLACK : zone, hull ? line : 0); }
      for (let i = 0; i < tri.length; i += 3) if (hull) index.push(base + tri[i], base + tri[i + 2], base + tri[i + 1]); else index.push(base + tri[i], base + tri[i + 1], base + tri[i + 2]);
    }
    void first; g.dispose();
  }
  for (const g of used) g.dispose();
  const out = new BufferGeometry(), set = (name: string, data: number[], size: number) => out.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
  set("position", p, 3); set("normal", n, 3); set("aOut", o, 3); set("color", c, 3); set("aInk", e, 3); out.setIndex(index); return out;
}

const VERTEX = /* glsl */ `${SHADE}
attribute vec3 aOut, aInk; varying vec3 vW, vN, vC, vL; varying float vZone; uniform float uLine;
#ifdef PARTS
uniform mat4 uPart[PARTS];
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
#ifdef BURST
uniform vec4 uBurst;
#endif
void main() {
  mat4 at = modelMatrix; vC = color; vZone = aInk.y;
  #ifdef PARTS
  at = at * uPart[int(aInk.x + .5)];
  #endif
  vec3 local = position, grown = aOut, straight = normal;
  #ifdef BURST
  // uBurst: x and z where it began, y seconds, w how strong. Every shape flies in its own arc, turns, lies on the page for a moment and is gone.
  float i = aInk.x, h1 = fract(sin(i * 12.99) * 437.58), h2 = fract(sin(i * 78.23) * 937.1), h3 = fract(sin(i * 39.4) * 211.7), t = uBurst.y, a = i * 2.399, sp = (2.5 + 6.5 * h1) * uBurst.w, up = (6. + 6. * h2) * mix(.75, 1., uBurst.w), land = (up + sqrt(up * up + 56.)) / 28., tt = min(t, land), spin = (h3 - .5) * 9. * tt + i;
  float big = t < 0. ? 0. : (.55 + .5 * h2) * mix(.6, 1., uBurst.w) * smoothstep(0., .12, t) * (1. - smoothstep(land + .5 + h3 * .5, land + .9 + h3 * .5, t)), cs = cos(spin), sn = sin(spin), tip = t < land ? spin * .7 : 1.5, ct = cos(tip), st = sin(tip);
  mat3 rot = mat3(cs, 0., -sn, 0., 1., 0., sn, 0., cs) * mat3(1., 0., 0., 0., ct, st, 0., -st, ct);
  local = rot * local * big + vec3(uBurst.x + cos(a) * sp * tt, max(.12, 2. + up * tt - 14. * tt * tt), uBurst.z + sin(a) * sp * tt); grown = rot * grown * step(1e-3, big); straight = rot * straight;
  #endif
  vec4 q = at * vec4(local, 1.); vL = position;
  #ifdef SWING
  // Whoever was hit gets flat and wide, and swings back.
  for (int i = 0; i < SWING; i++) { vec4 s = uSwing[i]; vec2 d = q.xz - s.xy; float k = s.z * (1. - smoothstep(1.6, 2., length(d))); q.y *= 1. - .3 * k; q.xz += d * .2 * k; }
  #endif
  if (aInk.z > 0.) {
    // The outline: as thick on a hill far away as on a flower nearby, and a hand has drawn it.
    vec3 o = mat3(at) * grown; float d = distance(q.xyz, cameraPosition), wob = 1. + .28 * sin(position.x * 3.1 + position.y * 4.3 + position.z * 2.7);
    q.xyz += o / max(length(o), 1e-5) * (.020 + .0030 * d) * aInk.z * uLine * wob * step(1e-3, length(o));
  }
  vW = q.xyz; vN = mat3(at) * straight; gl_Position = projectionMatrix * viewMatrix * q;
}`;
/** Paper, and the colour of a felt pen on it. n: normal. */
export const PAPERED = /* glsl */ `
/** White paper in soft light. In the shade somebody has drawn thin lines. */
vec3 paper(vec3 n, vec3 p, float open) {
  float light = clamp(dot(n, uKey) * .62 + .5, 0., 1.), h = fract((p.x * .8 + p.y * 1.25 - p.z * .8) * 3.2), w = fwidth((p.x * .8 + p.y * 1.25 - p.z * .8) * 3.2), hatch = (1. - smoothstep(.13, .13 + w, abs(h - .5))) * (1. - smoothstep(.22, .42, light)) * (1. - smoothstep(.2, .6, w));
  return mix(vec3(.80, .815, .86), vec3(1., .985, .955), smoothstep(.1, .75, light)) * open - vec3(.34, .32, .24) * hatch;
}
/** The same thing in colour: round, warm and alive, so that the difference to the paper is as large as it can be. */
vec3 inked(vec3 c, vec3 n, vec3 view, vec3 p) {
  float light = clamp(dot(n, uKey) * .62 + .5, 0., 1.), rim = pow(1. - max(dot(n, view), 0.), 3.), up = n.y * .5 + .5;
  vec3 deep = c * c * .75 + c * .12, col = mix(deep, c, smoothstep(.12, .62, light)) * mix(vec3(.86, .88, 1.06), vec3(1.10, 1.04, .94), light);
  col *= mix(1., strokes(vec2(p.x + p.z * .7, p.y * 1.3 + p.z * .5), .5), .8);
  col += vec3(1., .97, .9) * (smoothstep(.955, .985, dot(n, normalize(uKey + view))) * .34) + c * rim * .5 * up;
  return col;
}
`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${FIELD}
${PAPERED}
varying vec3 vW, vN, vC, vL; varying float vZone;
#ifdef FILL
uniform vec4 uFill; uniform vec4 uFrom[4];
#endif
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #else
  shadeSee(vW);
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN), c; vec2 k = vec2(0., -1.);
  if (vZone > 6.5) c = INK;
  else {
    float on = 1., edge = 0.;
    if (vZone < .5) { k = colored(vW); on = k.x; }
    else if (vZone > 5.5) on = 0.;
    #ifdef FILL
    else if (vZone < 4.5) {
      // Colour rises in this part of him, with waves on it.
      int z = int(vZone - .5); float f = z == 0 ? uFill.x : z == 1 ? uFill.y : z == 2 ? uFill.z : uFill.w; vec4 r = uFrom[z];
      float up = (vL.y - r.x) / (r.y - r.x), top = f * 1.16 - .08 + .035 * sin(vL.x * 7. + uTime * 13.) + .025 * sin(vL.z * 9. - uTime * 11.);
      on = 1. - smoothstep(-.012, .012, up - top); edge = f > 0. && f < 1. ? 1. - smoothstep(0., .09, abs(up - top)) : 0.;
    }
    #endif
    c = mix(paper(n, vW, 1.), inked(vC, n, view, vL + (vZone < .5 ? vW - vL : vec3(0.))), on);
    c = mix(c, vC * 1.6 + .35, edge);
    if (vZone < .5) c = wet(c, k.y, vW);
  }
  gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** `parts`: so many joints. `figure`: a boss or a hero, who fades only right before the lens. `fill`: the four parts of Mister Blank. `from`: lowest and highest point of each part. */
export function inkMaterial({ parts = 0, figure = false, fill, line = 1, swing, burst = false }: { /** The round things that a ball bounces off: x, z, how much now, height. */ swing?: Vector4[]; /** Little shapes that fly about, one for each `bone`. */ burst?: boolean; parts?: number; figure?: boolean; fill?: readonly (readonly [number, number])[]; line?: number } = {}): ShaderMaterial {
  const defines: Record<string, string> = {}, uniforms: Record<string, { value: unknown }> = { ...look, ...ink, uLine: { value: line } };
  if (parts) { defines.PARTS = `${parts}`; uniforms.uPart = { value: Array.from({ length: parts }, () => new Matrix4()) }; }
  if (figure) defines.FIGURE = "1";
  if (fill) { defines.FILL = "1"; uniforms.uFill = { value: new Vector4() }; uniforms.uFrom = { value: fill.map(([a, b]) => new Vector4(a, b, 0, 0)) }; }
  if (swing) { defines.SWING = `${swing.length}`; uniforms.uSwing = { value: swing }; }
  if (burst) { defines.BURST = "1"; uniforms.uBurst = { value: new Vector4(0, 0, -1, 1) }; }
  return new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, vertexColors: true, defines, uniforms });
}
