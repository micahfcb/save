/** The six banners: a cloth that rolls up from below around its own hem, its cord with a gold tassel, and the purple shoes of a bad guy who hides there. One mesh. */
import { DoubleSide, Mesh, ShaderMaterial, Vector4, type Texture } from "three";
import type { GameState } from "../../../contract.ts";
import { HANGS } from "../../../worlds/tapestry.ts";
import { SHADE, look, shadeUnder } from "../../kit.ts";
import { Sewing, dye, type Style } from "../felt/shape.ts";
import { SURFACE } from "./stuff.ts";
import { GOLD, IVORY, egg, put, tassel } from "./things.ts";
import { CLOTH, WEAVE, n1 } from "./weave.ts";

/** What a part does: the cloth, its fringe, the cord, the left and the right shoe. In `aKind.x`; `aKind.y` is the number of the banner. */
const PART = { cloth: 0, fringe: 1, cord: 2, tassel: 3, shoeL: 4, shoeR: 5 };
/** The rolled cloth is so thick at the beginning and at the end. */
const ROLL = { r0: 0.13, r1: 0.34 };
const N = HANGS.length, FRINGE = 0.34, CORD = { top: CLOTH.top - 0.1, low: 1.55 };
/** Lower edge of what still hangs, in meters. King Stripes needs it too. */
export const lowerEdge = (on: number) => CLOTH.top - (CLOTH.long - FRINGE) * (1 - on * 0.94);

export const ROLLING = /* glsl */ `
/** From the place along the cloth, s meters below its upper edge, to height and how far before it. */
vec2 rolledAt(float s, float on, out float turn) { float hang = ${n1(CLOTH.long - FRINGE)} * (1. - on * .94), r = mix(${n1(ROLL.r0)}, ${n1(ROLL.r1)}, on); if (s <= hang || on < .002) { turn = 0.; return vec2(${n1(CLOTH.top)} - s, 0.); } float a = (s - hang) / r, q = r * max(.35, 1. - a * .035); turn = a; return vec2(${n1(CLOTH.top)} - hang - sin(a) * q, r - cos(a) * q); }`;

function build(fine: boolean): ReturnType<Sewing["done"]> {
  const on = new Sewing(), n = (a: number) => Math.max(4, Math.round(a * (fine ? 1 : 0.55)));
  HANGS.forEach((_, i) => {
    const of = (part: number, color: readonly number[]): Style => ({ is: part, dye: color, extra: i }); on.place(put(0, 0, 0), false);
    // x across, y how far below the upper edge. The shader does the rest.
    on.surface(fine ? 18 : 8, fine ? 46 : 20, (u, v) => ({ p: [(u - 0.5) * CLOTH.half * 2, v * (CLOTH.long - FRINGE), 0], m: [0, 0] }), of(PART.cloth, IVORY), [0, 0, -9], true);
    for (let k = 0; k < 14; k++) { const x = ((k + 0.5) / 14 - 0.5) * CLOTH.half * 2; on.surface(2, 1, (u, v) => ({ p: [x + (u - 0.5) * 0.21 * (0.8 + 0.3 * v), CLOTH.long - FRINGE + v * FRINGE, 0], m: [u * 3, u * 3] }), of(PART.fringe, GOLD), [0, 0, -9], true); }
    on.tube([[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], 0.045, 5, of(PART.cord, GOLD));
    tassel(on, put(0, 0, 0), 1.35, GOLD, fine ? 12 : 6, IVORY);
    const purple = dye("#6a3fa0"), sole = dye("#efe6d2"); for (const s of [0, 1]) { on.place(put(0, 0, 0), false); egg(on, [0, 0.17, 0.12], [0.20, 0.18, 0.33], of(PART.shoeL + s, purple), n(11), n(7)); egg(on, [0, 0.05, 0.13], [0.22, 0.07, 0.36], of(PART.shoeL + s, sole), n(11), n(5)); on.lathe([[0.13, 0.22], [0.12, 0.62]], n(8), of(PART.shoeL + s, purple.map((c) => c * 0.55))); }
  });
  return on.done();
}
const VERTEX = /* glsl */ `
#define SHADE_VERTEX
${SHADE}
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uHang[${N}], uSide[${N}], uState[${N}]; varying vec3 vW, vN, vF, vS; varying vec2 vM, vC; varying vec4 vTint; varying vec3 vKind;
${ROLLING}
float foldOf(float x, float y, float who) { float low = 1. - y / ${n1(CLOTH.top)}; return (.055 + .075 * low) * sin(x * 2.7 + who * 1.9 + uTime * 1.15 + y * .55) + .05 * low * sin(uTime * .8 + who * 2.6); }
void main() {
  int i = int(aKind.y + .5); float part = aKind.x, who = aKind.y; vec4 h = uHang[i], q = uSide[i], st = uState[i]; vec3 F = vec3(h.z, 0., h.w), S = vec3(q.x, 0., q.y), C = vec3(h.x, 0., h.y); vF = F; vS = S; vTint = aTint; vM = aMeter; vKind = vec3(part, who, 0.); vC = vec2(position.x, ${n1(CLOTH.top)} - position.y); vN = F;
  if (part < 1.5) { float a; vec2 r = rolledAt(position.y, st.x, a); float y = r.x, fold = foldOf(position.x, y, who) * (1. - st.x); vW = C + S * position.x + vec3(0., y, 0.) + F * (r.y + fold); vN = F * cos(a) + vec3(0., sin(a), 0.); vKind.z = a; }
  // The cord hangs from the bar beside the cloth. A pull takes it down, and then it swings.
  else if (part < 3.5) { float down = st.y; vec3 top = C + S * q.z + F * .16 + vec3(0., ${n1(CORD.top)}, 0.), low = C + S * q.z + F * .42 + vec3(0., ${n1(CORD.low)} - down, 0.) + S * st.w * .8 + F * st.w * .3; if (part < 2.5) { vW = mix(top, low, position.y) + S * position.x + F * position.z; vN = S * normal.x + F * normal.z; } else { float g = 1. + st.z * .16; vW = low + (S * position.x + F * position.z + vec3(0., position.y, 0.)) * g + S * st.w * position.y * -.5; vN = S * normal.x + F * normal.z + vec3(0., normal.y, 0.); } }
  // Shoes: they tap by turns, and shrink into the floor when nobody is there.
  else { float right = part > 4.5 ? 1. : -1., on = q.w, tap = max(0., sin(uTime * 5.5 + right * 1.57 + who)) * step(.2, sin(uTime * 1.3 + who)); vec3 p = position; float a = tap * .5; p.yz = vec2(p.y * cos(a) + p.z * sin(a), p.z * cos(a) - p.y * sin(a)); vW = C + S * (p.x + right * .30 + p.z * right * .25) * 1. + F * (p.z + .42) + vec3(0., p.y - (1. - on) * .9, 0.); vN = S * normal.x + F * normal.z + vec3(0., normal.y, 0.); }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${WEAVE}
${SURFACE}
uniform vec4 uState[${N}]; varying vec3 vW, vN, vF, vS; varying vec2 vM, vC; varying vec4 vTint; varying vec3 vKind;
void main() {
  if (vW.y < 0. && vKind.x > 3.5) discard;
  shadeSee(vW); vec3 v = normalize(cameraPosition - vW), n = normalize(vN), c; float who = floor(vKind.y + .5);
  if (vKind.x < .5) {
    if (vKind.z < .001 && dot(vF, v) > 0.) c = bannerAt(vW, vF, vS, vC.x, vC.y, who, v);
    // Its back is plain, and so is what is seen of the roll.
    else { bool back = dot(n, v) < 0.; if (back) n = -n; vec4 t = weaveAt(vC); float far = weaveFar(vC); vec3 dye = stripesAt(stitchAt(vC, length(fwidth(vC))), .06); dye = back ? mix(dye, NIGHT * 2.2, .55) : dye; c = clothAt(dye, t, far) * shadeLight(vW, n) * (back ? .7 : 1.); }
  } else if (vKind.x < 3.5) { if (dot(n, v) < 0.) n = -n; float glow = vKind.x > 1.5 ? uState[int(who)].z : 0.; c = goldAt(vTint.rgb, vW, n, v, vKind.x < 1.5 ? vM.y : vKind.x < 2.5 ? vM.y : atan(vN.x, vN.z) * 2.5) * (1. + glow * 1.1) + vec3(.55, .32, .05) * glow; }
  else c = surfaceAt(vW, n, v, 0., 0., vM, vTint);
  gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createHangings(weave: Texture, fine: boolean): { mesh: Mesh; frame(dt: number, state: GameState, time: number): void; dispose(): void } {
  // uHang: middle, front. uSide: along the cloth, where the cord hangs, shoes (0 to 1). uState: rolled up, cord pulled down, its light, its swing.
  const hang = HANGS.map((h) => new Vector4(h.pos[0], h.pos[2], h.fx, h.fz)), side = HANGS.map((h) => { const x = Math.cos(h.heading), z = Math.sin(h.heading); return new Vector4(-x, -z, (h.sx * -x + h.sz * -z) * 2.0, 0); }), st = HANGS.map(() => new Vector4()), swing = HANGS.map(() => ({ x: 0, v: 0, was: 0 }));
  const g = build(fine), m = new ShaderMaterial({ name: "banners", side: DoubleSide, uniforms: { ...look, uWeave: { value: weave }, uHang: { value: hang }, uSide: { value: side }, uState: { value: st } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "banners"; mesh.frustumCulled = false;
  return {
    mesh,
    frame(dt, state, time) {
      const step = Math.min(dt, 0.05); HANGS.forEach((h, i) => {
        const p = state.props[i], o = st[i], w = swing[i], moves = Math.abs(p.on - w.was) > 1e-5, up = p.on > w.was; w.was = p.on; const k = p.on, called = state.hint === "cord" && !!state.hintAt && Math.hypot(state.hintAt[0] - h.cord[0], state.hintAt[2] - h.cord[2]) < 0.6;
        // It rolls up quickly, a little too far, and settles.
        o.x = k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k); if (moves && up && k < 0.2) w.v += 26 * step; w.v += (-w.x * 60 - w.v * 2.4) * step; w.x += w.v * step; o.w = w.x + 0.02 * Math.sin(time * 1.4 + i);
        const down = moves && up ? 0.75 * Math.sin(Math.min(1, k * 1.6) * Math.PI) : 0; o.y += (down - o.y) * Math.min(1, step * 18); const hot = called ? 0.65 + 0.35 * Math.sin(time * 6) : 0; o.z += (hot - o.z) * Math.min(1, step * 8);
        side[i].w += ((p.left === 1 ? 1 : 0) - side[i].w) * Math.min(1, step * (p.left === 1 ? 3 : 30));
        // The same shade before every banner that hangs down, so that the shade of King Stripes tells nothing.
        if (k < 0.5) shadeUnder([h.stand[0] - h.fx * 0.2, 0, h.stand[2] - h.fz * 0.2], 1.25, 0.9);
      });
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
