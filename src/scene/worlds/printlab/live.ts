/**
 * What moves in the workshop: the three spools, the small printers of the waves with their work (a duck, or noodles), and the two towers that print and print. One draw call. Everything follows
 * the parts in `boss.parts` or `idea.parts` (sim/spools.ts). aKind.x: what it is made of. aKind.y: to which piece it belongs, see PIECE. The place of a point is in the space of its piece.
 */
import { Color, DoubleSide, Matrix4, Mesh, ShaderMaterial, Vector3, Vector4, type BufferGeometry } from "three";
import type { GameState, V3, WorldSpec } from "../../../contract.ts";
import { DESKS, STANDS } from "../../../worlds/printlab.ts";
import { SHADE, look } from "../../kit.ts";
import { Sewing, type P2 } from "../felt/shape.ts";
import type { Floor } from "./floor.ts";
import { COLORS, PLASTIC } from "./plastic.ts";
import { drawSpool } from "./spool.ts";
import { DESK, LEMON, MINT, NAVY, STEEL, TOWER, VIOLET, WHITE } from "./things.ts";

const PIECE = { spool: 0, head: 3, work: 7, mess: 11, pin: 13, count: 15 };
/** OWN: in the color of its piece, in layers, and cut off where it is not printed yet. STRING: noodles and what is wound up. */
const OWN = 0, STRING = 1, CHEEK = 2, SOLID = 3, HOT = 4;
/** A finished duck and a finished tower print are so high. */
const DUCK = 1.05, TALL = 5.4;
const own = (is: number, piece: number, color: readonly number[] = [1, 1, 1]) => ({ is, dye: color, extra: piece });

function build(fine: boolean): BufferGeometry {
  const on = new Sewing(), n = (many: number) => (fine ? many : Math.max(6, Math.round(many * 0.48))), at = (x = 0, y = 0, z = 0) => on.place(new Matrix4().makeTranslation(x, y, z), false), ball = (r: V3, c: V3, piece: number, nu = 16, nv = 10) => on.surface(n(nu), n(nv), (u, v) => { const a = u * 6.2832, b = v * Math.PI, s = Math.sin(b); return { p: [c[0] + Math.sin(a) * s * r[0], c[1] + Math.cos(b) * r[1], c[2] + Math.cos(a) * s * r[2]], m: [a, b] }; }, own(OWN, piece), c);
  at(); for (let i = 0; i < 3; i++) drawSpool(on, n(26), (is) => own(is === "cheek" ? CHEEK : STRING, PIECE.spool + i, is === "cheek" ? WHITE : [1, 1, 1]));
  for (let i = 0; i < 4; i++) {
    // A printing head on its rail: small ones on the desks, large ones in the towers.
    const s = i < 2 ? 1 : 2.4, p = PIECE.head + i, long = i < 2 ? DESK.w : TOWER.w; at(); on.block(0.42 * s, 0.34 * s, 0.36 * s, 0.05 * s, own(SOLID, p, VIOLET)); at(0, -0.17 * s, 0); on.lathe([[0.001, -0.20 * s], [0.03 * s, -0.20 * s], [0.12 * s, 0], [0.001, 0.01]], n(10), own(SOLID, p, STEEL)); at(0, -0.37 * s, 0); on.lathe([[0.001, -0.05 * s], [0.055 * s, 0], [0.001, 0.05 * s]], n(8), own(HOT, p)); on.place(new Matrix4().makeRotationZ(Math.PI / 2).setPosition(0, 0.05 * s, 0.24 * s), false).lathe([[0.04 * s, -long * 0.44], [0.04 * s, long * 0.44]], 6, own(SOLID, p + 100, STEEL));
  }
  // A rubber duck for the desks, round as it should be.
  for (const i of [0, 1]) { const p = PIECE.work + i; at(); ball([0.42, 0.32, 0.50], [0, 0.31, 0], p, 20, 10); ball([0.27, 0.26, 0.27], [0, 0.78, 0.20], p); ball([0.14, 0.06, 0.13], [0, 0.74, 0.48], p, 10, 6); ball([0.12, 0.16, 0.20], [0, 0.52, -0.46], p, 10, 6); for (const s of [1, -1]) ball([0.09, 0.15, 0.27], [s * 0.42, 0.38, -0.04], p, 10, 6); }
  // The towers: a twisted column, and a robot of simple blocks.
  at(); on.surface(n(40), n(34), (u, v) => { const a = u * 6.2832, r = (0.95 + 0.22 * Math.sin(v * 9)) * (1 + 0.13 * Math.cos(a * 5 + v * 7)); return { p: [Math.sin(a) * r, v * TALL, Math.cos(a) * r], m: [a, v] }; }, own(OWN, PIECE.work + 2), [0, TALL / 2, 0]);
  { const p = PIECE.work + 3, box = (w: number, h: number, d: number, x: number, y: number) => { at(x, y, 0); on.block(w, h, d, 0.1, own(OWN, p)); }; box(0.7, 1.3, 0.9, 0.5, 0.65); box(0.7, 1.3, 0.9, -0.5, 0.65); box(2, 1.9, 1.3, 0, 2.2); box(0.4, 1.5, 0.6, 1.25, 2.3); box(0.4, 1.5, 0.6, -1.25, 2.3); box(1.5, 1.2, 1.2, 0, 3.8); box(0.2, 0.5, 0.2, 0, 4.65); at(); ball([0.28, 0.28, 0.28], [0, 5.1, 0], p, 10, 8); for (const x of [-0.36, 0.36]) ball([0.2, 0.24, 0.14], [x, 3.9, 0.62], p, 10, 6); }
  // Noodles that burst out of a desk: arms that reach far and curl.
  for (const i of [0, 1]) for (let k = 0; k < 9; k++) { const a = k / 9 * 6.2832, many = n(22); at(); on.tube(Array.from({ length: many }, (_, j): V3 => { const q = j / (many - 1), r = q * (2.6 + (k % 3) * 0.8), b = a + 0.5 * Math.sin(q * 5 + k); return [Math.sin(b) * r + 0.18 * Math.sin(q * 19 + k), 1.0 + 2.4 * Math.sin(q * 2.9) * (0.7 + (k % 2) * 0.3) + 0.15 * Math.cos(q * 17), Math.cos(b) * r]; }), 0.10, n(6), own(STRING, PIECE.mess + i)); }
  // What is on the pin of a desk.
  for (const i of [0, 1]) { at(); on.lathe([[0.16, -0.4], [0.16, 0.42], [0.001, 0.45]] as P2[], n(10), own(SOLID, PIECE.pin + i, NAVY)); drawSpool(on, n(20), (is) => own(is === "cheek" ? CHEEK : STRING, PIECE.pin + i, is === "cheek" ? WHITE : [1, 1, 1])); }
  return on.done();
}

const VERTEX = /* glsl */ `
${SHADE}
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform mat4 uPiece[${PIECE.count}]; uniform vec4 uTone[${PIECE.count}]; uniform float uSign[${PIECE.count}]; varying vec3 vW, vN, vP; varying vec2 vM; varying vec3 vTint; varying vec4 vTone; varying float vKind, vSign, vTop;
void main() {
  // A rail goes with its head to the front and up, but not to the side.
  bool rail = aKind.y > 50.; int i = int(aKind.y + .5) - (rail ? 100 : 0); mat4 m = uPiece[i]; vec3 p = position; if (rail) p.x -= uSign[i];
  if (aKind.x > .5 && aKind.x < 1.5 && i >= ${PIECE.mess} && i < ${PIECE.pin}) p += vec3(sin(uTime * 8. + p.y * 3.), sin(uTime * 7. + p.x * 2.), cos(uTime * 9. + p.y * 3.)) * .08 * min(1., length(p.xz));
  vP = position; vec4 w = m * vec4(p, 1.); vW = w.xyz; vN = mat3(m) * normal; vM = aMeter; vTint = aTint.rgb; vTone = uTone[i]; vKind = aKind.x; vSign = uSign[i]; vTop = (m * vec4(0., vTone.w, 0., 1.)).y; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PLASTIC}
varying vec3 vW, vN, vP; varying vec2 vM; varying vec3 vTint; varying vec4 vTone; varying float vKind, vSign, vTop;
void main() {
  shadeSee(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW), c = vTone.rgb; bool back = dot(n, v) < 0.; if (back) n = -n;
  if (vKind < .5) { float y = vP.y - vTone.w; if (y > 0.) discard; if (back) c = insideAt(vW, vTop, c, vTone.w > 1.2 ? .5 : .2); else { float g = layersOn(n, vW.y, .085); c = plasticLight(c * g, vW, n, v, .9); } c += (vTone.rgb * 1.2 + .3) * smoothstep(-.12, 0., y); }
  else if (vKind < 1.5) { float g = 1. - .3 * (.5 + .5 * cos(vP.y * 6.2832 / .06)) * (1. - smoothstep(.2, .6, fwidth(vP.y) / .06)); c = plasticLight(c * g, vW, n, v, 1.) + c * .10; }
  else if (vKind < 2.5) { bool top = abs(vM.x) < 1.5; float on = top ? signAt(vM * 1.15, vSign) : 0.; c = plasticLight(mix(vTint, c, on), vW, n, v, .8); if (top) c *= smoothstep(.10, .14, length(vM)); }
  else if (vKind < 3.5) c = plasticLight(vTint, vW, n, v, 1.);
  else c = mix(c, vec3(1.), .4) * 2.;
  gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type Live = { mesh: Mesh; frame(dt: number, state: GameState, time: number, floor: Floor): void; dispose(): void };
const GONE = 1e-3, sin = Math.sin, soft = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
/** To and fro, -1 to 1. */
const sweep = (t: number) => { const p = ((t % 2) + 2) % 2; return p < 1 ? p * 2 - 1 : 3 - p * 2; };
export function createLive(spec: WorldSpec, low: boolean): Live {
  const pieces = Array.from({ length: PIECE.count }, () => new Matrix4()), tones = Array.from({ length: PIECE.count }, () => new Vector4(1, 1, 1, 99)), signs = new Float32Array(PIECE.count), towers = spec.solids.filter((s) => s.look === "tower"), desks = spec.solids.filter((s) => s.look === "desk");
  const g = build(!low), m = new ShaderMaterial({ name: "live prints", side: DoubleSide, uniforms: { ...look, uPiece: { value: pieces }, uTone: { value: tones }, uSign: { value: signs } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "live prints"; mesh.frustumCulled = false;
  const turn = new Matrix4(), size = new Vector3(), shown = STANDS.map(() => 0), tone = (i: number, k: number, cut = 99) => { const c = COLORS[k]; tones[i].set(c[0], c[1], c[2], cut); }, some = (i: number, k: number) => pieces[i].scale(size.setScalar(Math.max(GONE, k)));
  // The towers print by themselves, in their own colors.
  const paint = [new Color().setRGB(MINT[0], MINT[1], MINT[2]), new Color().setRGB(LEMON[0], LEMON[1], LEMON[2])];
  return {
    mesh,
    frame(dt, state, time, floor) {
      const boss = state.boss?.id === "printer" ? state.boss : null, own = boss?.x ?? state.idea?.x, x = own && "color" in own ? own : undefined, parts = boss?.parts ?? state.idea?.parts;
      for (let i = 0; i < 3; i++) {
        const p = parts?.[i], there = p && x && p.act !== "none", ring = floor.rings[i]; shown[i] += ((there ? 1 : 0) - shown[i]) * Math.min(1, dt * (there ? 9 : 20)); if (!p || !x) { pieces[i].makeScale(GONE, GONE, GONE); ring.w = 0; continue; }
        const k = x[`c${i}`]; tone(i, k); signs[i] = k; const c = COLORS[k]; ring.set(c[0], c[1], c[2], p.act === "stand" ? 1 : p.act === "none" ? 0 : 0.35);
        // It leans toward the camera, so that its sign can be seen, and turns a little.
        const stands = p.act === "stand", up = stands ? 0.74 + 0.10 * sin(time * 2.2 + i) : p.act === "held" ? 0.12 : 0; pieces[i].makeRotationX(p.act === "load" ? p.t * 9 : p.act === "lie" ? 0.15 : 0.80).multiply(turn.makeRotationY(p.act === "home" ? p.t * 12 : 0.22 * sin(time * 1.3 + i * 2))).setPosition(p.pos[0], p.pos[1] + up, p.pos[2]); some(i, shown[i] * (p.act === "load" ? 1 - 0.25 * soft(p.t / 0.5) : stands ? 1.32 : 1));
      }
      const g = floor.glow; if (boss && x) { const c = COLORS[x.color]; g.set(c[0], c[1], c[2], Math.min(1, g.w + dt * 2)); } else g.w = Math.max(0, g.w - dt * 2);
      for (const i of [0, 1]) {
        const s = desks[i], p = parts?.[3 + i], at = DESKS[i], color = x && !boss ? x.color : i, floorY = DESK.low + 0.09, act = boss ? "idle" : p?.act ?? "idle", wrong = x ? [0, 1, 2].map((k) => x[`c${k}`]).find((k) => k !== x.color) ?? 0 : 0, t = p?.t ?? 0;
        // It hums to itself and prints ducks. With a spool of its own color it is very quick, with another one it goes wild.
        const slow = (time * 0.09 + i * 0.4) % 1.35, k = boss ? 1 : act === "duck" ? Math.min(1, t / 1.1) : act === "noodle" || act === "load" ? 0 : Math.min(1, slow), wild = act === "noodle" ? 1 : 0, hx = act === "idle" && (boss || slow > 1) ? 0 : sweep(time * (act === "duck" ? 7 : wild ? 9 : 2.4)) * 0.42, high = floorY + k * DUCK + 0.42;
        const place = (piece: number, dx: number, y: number, dz: number) => { pieces[piece].makeRotationY(-s.turn); const c = Math.cos(-s.turn), n = sin(-s.turn); pieces[piece].setPosition(at[0] + c * dx + n * dz, y, at[2] - n * dx + c * dz); };
        place(PIECE.head + i, hx, Math.min(DESK.high - 0.18, high) + wild * 0.05 * sin(time * 40), 0.12); signs[PIECE.head + i] = hx; tone(PIECE.head + i, color); place(PIECE.work + i, 0, floorY, 0); tone(PIECE.work + i, act === "noodle" ? wrong : color, k * DUCK); some(PIECE.work + i, k > 0.02 ? 0.96 : 0); if (act === "duck" && t > 1.1) { const h = Math.abs(sin((t - 1.1) * 9)) * 0.25; place(PIECE.work + i, 0, floorY + h, 0); }
        place(PIECE.mess + i, 0, 0, 0); tone(PIECE.mess + i, wrong); some(PIECE.mess + i, wild ? soft(t / 0.35) * (1 - soft((t - 1.15) / 0.4)) : 0); place(PIECE.pin + i, 0, DESK.high + 0.62, 0); pieces[PIECE.pin + i].multiply(turn.makeRotationX(0.42)); if (act === "idle" && !boss) pieces[PIECE.pin + i].multiply(turn.makeRotationY(time * 0.8)); tone(PIECE.pin + i, act === "noodle" ? wrong : color); signs[PIECE.pin + i] = act === "noodle" ? wrong : color; some(PIECE.pin + i, act === "load" ? Math.max(0.2, 1 - t * 2) : 0.95);
        const w = towers[i], q = (time * 0.036 + i * 0.5) % 1.12, grown = Math.min(1, q), hs = sweep(time * 0.9 + i), low_ = TOWER.low + 0.08, c = Math.cos(-w.turn), n = sin(-w.turn), dx = hs * 0.9; pieces[PIECE.work + 2 + i].makeRotationY(-w.turn).setPosition(w.pos[0], low_, w.pos[2]); tones[PIECE.work + 2 + i].set(paint[i].r, paint[i].g, paint[i].b, grown * TALL); pieces[PIECE.head + 2 + i].makeRotationY(-w.turn).setPosition(w.pos[0] + c * dx, low_ + grown * TALL + 1.0, w.pos[2] - n * dx); signs[PIECE.head + 2 + i] = dx; tones[PIECE.head + 2 + i].set(paint[i].r, paint[i].g, paint[i].b, 99);
      }
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
