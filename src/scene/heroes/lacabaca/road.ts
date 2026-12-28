/**
 * His power in the picture: a road like a sheet of music rolls out before him, with notes that jump on it, and carries crooks away. One draw call.
 * `road`: its front is at s.pos. `drop`: the road runs after its front and is gone, and the notes jump up where they tumble off.
 */
import { DoubleSide, Vector4 } from "three";
import type { Tier } from "../../../contract.ts";
import { clay } from "../../cast/clay.ts";
import { WORDS } from "../../worlds/songland/kiln.ts";
import { Kiln, linear, OVER, step12, thing } from "../shared/body.ts";
import type { HeroPart, Moment } from "../types.ts";

const CREAM = linear("#f8efdb"), SHEET = linear("#cb6843"), BLUE = linear("#154c4e"), NOTES = 9, COLORS = [linear(WORDS[1].color), linear(WORDS[0].color), linear("#1fb7ab"), linear(WORDS[3].color), linear("#8a63e0")];
/** Kinds: 0 the road (x along, y side), 1 a note (n: its number), 2 the rolled front. */
function shapes(tier: Tier) {
  const k = new Kiln(), low = tier === "low", N = low ? 18 : 34;
  for (const [a, b, ink] of [[-0.84, 0.84, SHEET], [-1, -0.84, BLUE], [0.84, 1, BLUE]] as const) { const at = Array.from({ length: N + 1 }, (_, j) => [a, b].map((s) => k.point(j / N, s, 0, 0, 1, 0, ink, 0, 0))); for (let j = 0; j < N; j++) { k.tri(at[j][0], at[j][1], at[j + 1][1]); k.tri(at[j][0], at[j + 1][1], at[j + 1][0]); } }
  // A note: a head, a stem and a flag, thick enough to read as a toy.
  const box = (i: number, c: readonly number[], x: number, y: number, w: number, h: number, d: number, lean = 0, round = false) => {
    const rows = round ? low ? 3 : 6 : 1, sides = round ? low ? 6 : 10 : 4;
    for (let r = 0; r <= rows; r++) for (let j = 0; j <= sides; j++) { const u = (j / sides) * Math.PI * 2 + (round ? 0 : Math.PI / 4), v = (r / rows - 0.5) * Math.PI, q = round ? Math.cos(v) : Math.SQRT2 * 0.5 * 2, py = round ? Math.sin(v) : r * 2 - 1, X = Math.cos(u) * q * w, Y = py * h, Z = Math.sin(u) * q * d; k.point(x + X + Y * lean, y + Y, Z, Math.cos(u) * (round ? Math.cos(v) : 1), round ? Math.sin(v) : 0.2, Math.sin(u) * (round ? Math.cos(v) : 1), c, 1, i); }
    const first = k.points - (rows + 1) * (sides + 1); for (let r = 0; r < rows; r++) for (let j = 0; j < sides; j++) { const p = first + r * (sides + 1) + j; k.tri(p, p + 1, p + sides + 2); k.tri(p, p + sides + 2, p + sides + 1); }
  };
  for (let i = 0; i < NOTES; i++) { const c = COLORS[i % 5]; box(i, c, 0, 0, 0.2, 0.15, 0.13, 0.25, true); box(i, c, 0.16, 0.32, 0.035, 0.34, 0.035); box(i, c, 0.27, 0.56, 0.12, 0.06, 0.035, -0.6); if (i % 2) { box(i, c, 0.52, -0.06, 0.2, 0.15, 0.13, 0.25, true); box(i, c, 0.68, 0.26, 0.035, 0.34, 0.035); box(i, c, 0.42, 0.62, 0.27, 0.06, 0.036); } }
  for (let i = 0; i <= 12; i++) for (const s of [-1, 1]) { const a = (i / 12) * Math.PI * 2; k.point(Math.cos(a), Math.sin(a), s, Math.cos(a), Math.sin(a), 0, i % 4 < 2 ? BLUE : CREAM, 2, 0); } const f = k.points - 26; for (let i = 0; i < 12; i++) { const p = f + i * 2; k.tri(p, p + 2, p + 3); k.tri(p, p + 3, p + 1); }
  return k.fire();
}
/** uFrom: where the road begins, and how far it is already gone from there. uTo: its front, half its width. uGo: 0 to 1 of `drop` (below 0 before it), time, held time. */
const RUN = /* glsl */ `
  vec2 way = uTo.xz - uFrom.xz; float far = max(length(way), .01); vec2 on = way / far, side = vec2(-on.y, on.x); float kind = aTag.x, i = aTag.y, tail = uFrom.w * far, wide = uTo.w; vMark = vec3(-9., 0., 0.);
  if (kind < .5) { float d = mix(tail, far, position.x), w = wide * smoothstep(0., .8, d + .3) * (1. - .25 * step(0., uGo.x) * uGo.x); vec2 at = uFrom.xz + on * d + side * position.y * w; p = vec3(at.x, .07 + .07 * sin(d * 2.2 - uGo.y * 14.) * smoothstep(0., 1.2, far - d), at.y); n = normalize(vec3(-on.x * .2, 1., -on.y * .2)); vMark = vec3(d, position.y * w, 1.); }
  else if (kind < 1.5) {
    float s1 = fract(sin(i * 12.9 + 1.) * 43.7), s2 = fract(sin(i * 7.3 + 2.) * 91.3), grow, d, y, off;
    if (uGo.x < 0.) { d = far * (.12 + .88 * (i + .5) / ${NOTES}.); float seen = smoothstep(d - .9, d + .2, far); grow = seen * .95; y = .5 + .55 * abs(sin(uGo.z * 13. + i * 1.7)); off = (s1 - .5) * 1.5; }
    else { float a = i / ${NOTES}. * 6.283 + s1; grow = .95 * (1. - smoothstep(.55, 1., uGo.x)); d = far + cos(a) * (.4 + 1.5 * uGo.x); off = sin(a) * (.4 + 1.5 * uGo.x); y = .5 + 2.6 * uGo.x - 1.5 * uGo.x * uGo.x + s2 * .5; }
    vec2 at = uFrom.xz + on * d + side * off; vec3 see = normalize(vec3(cameraPosition.x - at.x, 0., cameraPosition.z - at.y)), r_ = vec3(see.z, 0., -see.x); float t = sin(uGo.z * 13. + i * 2.) * .3; vec3 q = vec3(position.x * cos(t) - position.y * sin(t), position.x * sin(t) + position.y * cos(t), position.z) * grow;
    vec3 c = vec3(at.x, y, at.y); c.y = overHead(c, .4); p = c + r_ * q.x + vec3(0., q.y, 0.) + see * q.z; n = normalize(r_ * normal.x + vec3(0., normal.y, 0.) + see * normal.z);
  } else { float a = uGo.y * 16., c = cos(a), s = sin(a), r = .24 * (uGo.x < 0. ? 1. : 1. - uGo.x); vec2 q = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * r; p = vec3(uTo.x, .26, uTo.z) + vec3(on.x, 0., on.y) * q.x + vec3(0., q.y, 0.) + vec3(side.x, 0., side.y) * position.z * wide; n = normalize(vec3(on.x * q.x, q.y, on.y * q.x)); }
  gloss = .9; glow = kind > .5 && kind < 1.5 ? .35 : .12;`;
/** Five white lines run along it, as on a sheet of music. */
const PAINT = "if (vMark.z > .5) { float w = fwidth(vMark.y) + .005, f = abs(fract(vMark.y / .34 + .5) - .5) * .34; base = mix(base, vec3(.95, .92, .84), (1. - smoothstep(.04 - w, .04 + w, f)) * step(abs(vMark.y), .82)); }";

export function createRoad(): HeroPart {
  const uFrom = { value: new Vector4() }, uTo = { value: new Vector4(0, -9, 1, 1) }, uGo = { value: new Vector4(-1, 0, 0, 0) }, uHead = { value: new Vector4() };
  const mesh = thing("lacabaca road", shapes("low"), clay({ vertexColors: true, grain: "uv", grainDepth: 0, rim: 0.4, gloss: 0.9, side: DoubleSide, uniforms: { uFrom, uTo, uGo, uHead }, vertexHead: `attribute vec2 aTag; varying vec3 vMark; uniform vec4 uFrom, uTo, uGo;${OVER}`, vertexMain: RUN, fragmentHead: "varying vec3 vMark;", fragmentColor: PAINT })); let known = -1, x = 0, z = 0;
  return {
    root: mesh, async prepare(tier) { if (tier !== "low") { mesh.geometry.dispose(); mesh.geometry = shapes(tier); } mesh.visible = true; known = -1; },
    frame(m: Moment | null, shots, _state, _dt, time) {
      const s = shots[0]; mesh.visible = !!s; if (!s) { known = -1; return; } if (s.id !== known) { known = s.id; x = s.pos[0]; z = s.pos[2]; }
      const drop = s.act === "drop", k = Math.min(1, s.t / Math.max(0.01, s.dur)); uFrom.value.set(x, 0, z, drop ? Math.min(0.98, k * 1.3) : Math.max(0, k - 0.75) * 1.2); uTo.value.set(s.pos[0], 0, s.pos[2], s.r); uGo.value.set(drop ? k : -1, time, step12(time), 0); if (m) uHead.value.set(m.place[3], m.place[7] + 1.7, m.place[11], 1); else uHead.value.w = 0;
    },
    clear() { mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
