/**
 * His power in the picture: three noodles, thrown like one whip. `whip`: they shoot out to s.pos in waves. `slurp`: they lie in rings round everybody they have met, and pull them back.
 * `drop`: the rings spring open and are gone. One draw call.
 */
import { Vector4 } from "three";
import type { Tier } from "../../../contract.ts";
import { clay } from "../../cast/clay.ts";
import { Kiln, linear, OVER, spot, thing } from "../shared/body.ts";
import type { HeroPart, Moment } from "../types.ts";

const MOST = 4, COLORS = [linear("#f7bd45"), linear("#ffd984"), linear("#eda52c")];
/** Kinds: 0 a noodle from his hand to the tip (x: along it, 0 to 1; n: which). 1 a ring round somebody (n: whom). The shader makes the forms, here they are only counted out. */
function shapes(tier: Tier) {
  const k = new Kiln(), low = tier === "low", sides = low ? 5 : 7;
  const tube = (rows: number, kind: number, n: number, c: readonly number[]) => { const first = k.points; for (let i = 0; i <= rows; i++) for (let j = 0; j <= sides; j++) { const a = (j / sides) * Math.PI * 2; k.point(i / rows, Math.cos(a), Math.sin(a), 0, Math.cos(a), Math.sin(a), c, kind, n); } for (let i = 0; i < rows; i++) for (let j = 0; j < sides; j++) { const p = first + i * (sides + 1) + j; k.tri(p, p + 1, p + sides + 2); k.tri(p, p + sides + 2, p + sides + 1); } };
  for (let i = 0; i < 3; i++) tube(low ? 18 : 34, 0, i, COLORS[i]); for (let i = 0; i < MOST; i++) tube(low ? 34 : 64, 1, i, COLORS[i % 3]);
  return k.fire();
}
/** uFrom: his hands. uTip: the tip, and how much of the noodles is out. uWho: x, z and size of each ring, w: how far it has sprung open. */
const RUN = /* glsl */ `
  float kind = aTag.x, i = aTag.y, u = position.x; vec3 c, t; float r = .09;
  if (kind < .5) {
    vec3 a = uFrom.xyz, b = uTip.xyz, way = b - a; float far = max(length(way), .01); vec3 on = way / far, side = normalize(vec3(-on.z, 0., on.x)); float loose = uTip.w, k = u;
    float wave = sin(k * far * 1.5 - uFrom.w * 26. + i * 2.1) * (.10 + .26 * loose) * sin(k * 3.1416), up = cos(k * far * 1.9 - uFrom.w * 21. + i * 1.7) * (.08 + .20 * loose) * sin(k * 3.1416);
    c = a + way * k + side * wave + vec3(0., up + (.35 + .5 * loose) * sin(k * 3.1416), 0.); t = normalize(way + side * cos(k * far * 1.5 - uFrom.w * 26. + i * 2.1) * .5); r *= step(.02, uFrom.w) * (1. - .45 * k); c.y = overHead(c, .3);
  } else {
    vec4 w = uWho[int(i + .5)]; float a = u * 6.2832 * 3.5 + uFrom.w * 9., open = w.w, R = (.60 + .10 * sin(u * 9.)) * (1. + open * 1.1); c = vec3(w.x + sin(a) * R, .30 + u * .95 + open * .5 * sin(u * 3.1416), w.y + cos(a) * R); t = normalize(vec3(cos(a), .06, -sin(a))); r = .1 * w.z * (1. - open);
  }
  vec3 q = normalize(cross(t, vec3(.13, .97, .21))), s = cross(q, t); n = normalize(q * position.y + s * position.z); p = c + n * r; gloss = .5; glow = .06;`;
export function createWhip(): HeroPart {
  const uFrom = { value: new Vector4() }, uTip = { value: new Vector4(0, -9, 0, 0) }, uHead = { value: new Vector4() }, uWho = { value: Array.from({ length: MOST }, () => new Vector4()) }, hand = [0, 0, 0], other = [0, 0, 0], caught: number[] = [];
  const mesh = thing("ramen whip", shapes("low"), clay({ vertexColors: true, grain: "uv", grainDepth: 0, rim: 0.25, gloss: 0.5, uniforms: { uFrom, uTip, uWho, uHead }, vertexHead: `attribute vec2 aTag; uniform vec4 uFrom, uTip, uWho[${MOST}];${OVER}`, vertexMain: RUN }));
  return {
    root: mesh, async prepare(tier) { if (tier !== "low") { mesh.geometry.dispose(); mesh.geometry = shapes(tier); } mesh.visible = true; },
    frame(m: Moment | null, shots, state, _dt, time) {
      const s = shots[0]; mesh.visible = !!s; if (!s) { caught.length = 0; return; } const k = Math.min(1, s.t / Math.max(0.01, s.dur)), u = state.units.find((v) => v.id === s.by); if (s.act !== "drop") { caught.length = 0; for (const id of s.units ?? []) caught.push(id); }
      if (m) { spot(m, "handL", 0.46, 0.38, 0.05, hand); spot(m, "handR", -0.46, 0.38, 0.05, other); for (let i = 0; i < 3; i++) hand[i] = (hand[i] + other[i]) / 2; uHead.value.set(m.place[3], m.place[7] + 1.5, m.place[11], 1); } else { uHead.value.w = 0; if (u) { hand[0] = u.pos[0]; hand[1] = 0.9; hand[2] = u.pos[2]; } }
      // While it drops, the noodles are back in his mouth already.
      const gone = s.act === "drop"; uFrom.value.set(hand[0], hand[1], hand[2], gone ? 0 : time); uTip.value.set(s.pos[0], s.act === "whip" ? 0.9 : 0.7, s.pos[2], s.act === "whip" ? 1 - 0.5 * k : 0.25);
      for (let i = 0; i < MOST; i++) { const c = i < caught.length ? state.units.find((v) => v.id === caught[i]) : undefined, w = uWho.value[i]; if (c) w.set(c.pos[0], c.pos[2], 1, gone ? k : 0); else w.z = 0; }
    },
    clear() { mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
