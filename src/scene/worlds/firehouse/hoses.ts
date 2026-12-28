/**
 * The hose of the trick with all that belongs to it: its brass end, the nozzle, three hydrants with faces, the knot, the water. It follows the parts of the rules (sim/blaze/hose.ts), in the waves and at the boss.
 * The hose itself is only picture: a rope of points that hangs between the end and the nozzle, lies on the floor and comes along.
 */
import { DoubleSide, Group, InstancedMesh, Matrix4, Mesh, PlaneGeometry, ShaderMaterial, Vector3, Vector4, type BufferGeometry } from "three";
import type { GameEvent, GameState, V3 } from "../../../contract.ts";
import type { Rig } from "../../../sim/blaze/hose.ts";
import { TAPS } from "../../../worlds/firehouse.ts";
import { createWater, type Water } from "../../blaze/water.ts";
import { SHADE, look } from "../../kit.ts";
import { Sewing, dye } from "../felt/shape.ts";
import { PUDDLES } from "./floor.ts";
import { HALL_GLSL } from "./hall.ts";
import { SURFACE } from "./stuff.ts";
import { ball, put } from "./things.ts";

/** Points of the rope, and the pieces that have a place of their own. */
const POINTS = 22;
const PIECE = { end: 0, nozzle: 1, tap: 2, cap: 5, knot: 8, rope: 9 };
/** What it is made of. SKIN: a hydrant with its face. */
const LACQUER = 0, METAL = 1, CANVAS = 2, SKIN = 3, WOOL = 4, GLOW = 5;
const BRASS = dye("#eab044"), RED = dye("#d02420"), BLUE = dye("#2f86ee"), NIGHT = dye("#5a4fb0"), WHITE = dye("#fbf4e6"), CLOTH = dye("#efe2c0"), DARK = dye("#2a2730");
const of = (is: number, piece: number, color: readonly number[]) => ({ is, dye: color, extra: piece });

function build(low: boolean): BufferGeometry {
  const on = new Sewing(), n = (many: number) => (low ? Math.max(6, Math.round(many * 0.55)) : many), at = (x = 0, y = 0, z = 0) => on.place(put(x, y, z), false), along = (z: number) => on.place(put(0, 0, z, 0, Math.PI / 2), false);
  // The end: a fat brass ring with two ears, a red collar. Its mouth looks along +z.
  along(0); on.lathe([[0.001, -0.42], [0.15, -0.42], [0.19, -0.36], [0.19, -0.16], [0.27, -0.12], [0.30, 0], [0.30, 0.20], [0.24, 0.24], [0.17, 0.24], [0.17, 0.05], [0.001, 0.05]], n(22), (i) => (i < 3 ? of(LACQUER, PIECE.end, RED) : i > 8 ? of(LACQUER, PIECE.end, DARK) : of(METAL, PIECE.end, BRASS))); for (const s of [1, -1]) ball(on, put(s * 0.33, 0, 0.08), [0.10, 0.08, 0.10], of(METAL, PIECE.end, BRASS), n(16), n(10)); along(0.255); on.lathe([[0.235, -0.02], [0.235, 0.012], [0.175, 0.012]], n(20), of(GLOW, PIECE.end, dye("#4fb2ff")));
  // The nozzle: a long cone with a red grip and a wide lip.
  along(0); on.lathe([[0.001, -0.50], [0.17, -0.50], [0.19, -0.42], [0.19, -0.12], [0.15, -0.08], [0.115, 0.42], [0.16, 0.46], [0.16, 0.58], [0.10, 0.58], [0.09, 0.45], [0.001, 0.45]], n(20), (i) => (i < 3 ? of(LACQUER, PIECE.nozzle, RED) : i > 7 ? of(LACQUER, PIECE.nozzle, DARK) : of(METAL, PIECE.nozzle, BRASS))); at(0, -0.24, -0.26); on.block(0.09, 0.34, 0.14, 0.03, of(LACQUER, PIECE.nozzle, DARK));
  // Hydrants: a foot, a round body, a brass hat with a nut, two caps at the sides like ears, an outlet below the face.
  for (let i = 0; i < 3; i++) {
    const p = PIECE.tap + i, skin = of(SKIN, p, BLUE), brass = of(METAL, p, BRASS); at(); on.lathe([[0.52, 0], [0.52, 0.12], [0.40, 0.15], [0.39, 0.2]], n(22), (k) => (k < 2 ? brass : skin)); on.lathe([[0.39, 0.2], [0.42, 0.55], [0.43, 1.05], [0.40, 1.12]], n(26), skin); on.lathe([[0.40, 1.12], [0.50, 1.13], [0.50, 1.20], [0.44, 1.23], [0.36, 1.42], [0.16, 1.54], [0.001, 1.55]], n(24), (k) => (k < 3 ? brass : skin)); on.lathe([[0.12, 1.52], [0.12, 1.66], [0.001, 1.67]], 6, brass);
    for (const s of [1, -1]) { on.place(new Matrix4().makeRotationZ(-s * Math.PI / 2).setPosition(s * 0.40, 0.72, 0), false).lathe([[0.17, -0.02], [0.17, 0.10], [0.22, 0.11], [0.22, 0.20], [0.08, 0.22], [0.08, 0.28], [0.001, 0.28]], n(14), brass); }
    // A night cap for whoever sleeps, with a white ball at its tip.
    const c = PIECE.cap + i; at(); on.lathe([[0.45, -0.06], [0.50, 0.02], [0.46, 0.12]], n(20), of(WOOL, c, WHITE)); on.surface(n(18), n(9), (u, v) => { const a = u * 6.2832, r = 0.44 * (1 - v * 0.92), bend = v * v; return { p: [Math.sin(a) * r + bend * 0.55, 0.08 + Math.sin(v * 2.1) * 0.62, Math.cos(a) * r], m: [u, v] }; }, of(WOOL, c, NIGHT), [0.2, 0.2, 0]); ball(on, put(0.60, 0.56, 0), [0.13, 0.13, 0.13], of(WOOL, c, WHITE), n(16), n(10));
  }
  // The knot: one loop through the other.
  at(); on.tube(Array.from({ length: n(54) }, (_, i): V3 => { const a = i / n(54) * 6.2832; return [(Math.sin(a) + 2 * Math.sin(2 * a)) * 0.17, 0.34 - Math.sin(3 * a) * 0.15, (Math.cos(a) - 2 * Math.cos(2 * a)) * 0.17]; }), 0.14, n(9), of(CANVAS, PIECE.knot, CLOTH), true);
  // The rope: rings that the shader puts on the line. aMeter.y: where on it.
  at(); on.surface(low ? 6 : 10, low ? 44 : 84, (u, v) => ({ p: [Math.cos(u * 6.2832), Math.sin(u * 6.2832), 0], m: [u, v] }), of(CANVAS, PIECE.rope, CLOTH)); return on.done();
}
const VERTEX = /* glsl */ `
${SHADE}
uniform mat4 uPiece[${PIECE.rope}]; uniform vec3 uRope[${POINTS}]; uniform vec4 uHose; attribute vec2 aMeter, aKind; attribute vec4 aTint; varying vec3 vW, vN, vP; varying vec2 vM; varying vec3 vC; varying float vKind, vPiece, vFull;
vec3 ropeAt(float k) { float x = clamp(k, 0., 1.) * ${(POINTS - 1).toFixed(1)}; int i = int(min(floor(x), ${(POINTS - 2).toFixed(1)})); float f = x - float(i); vec3 b = uRope[i], c = uRope[i + 1], a = uRope[max(i - 1, 0)], d = uRope[min(i + 2, ${POINTS - 1})]; return .5 * (2. * b + (c - a) * f + (2. * a - 5. * b + 4. * c - d) * f * f + (3. * b - a - 3. * c + d) * f * f * f); }
void main() {
  vP = position; vM = aMeter; vC = aTint.rgb; vKind = aKind.x; vPiece = aKind.y; vFull = 0.; int i = int(aKind.y + .5);
  if (i < ${PIECE.rope}) { mat4 m = uPiece[i]; vec4 w = m * vec4(position, 1.); vW = w.xyz; vN = mat3(m) * normal; }
  else {
    // uHose: how far the water has come, how large the hose is, how strong it runs, how fat it is before the knot. Empty it lies flat, and the first water is a lump that runs along.
    float k = aMeter.y, full = 1. - smoothstep(uHose.x - .03, uHose.x + .03, k), lump = exp(-pow((k - uHose.x) * 11., 2.)) * step(.01, uHose.x) * (1. - uHose.z); vec3 p = ropeAt(k), t = ropeAt(k + .012) - ropeAt(k - .012); t = normalize(t + vec3(1e-4, 0., 1e-4)); vec3 s = normalize(cross(vec3(0., 1., 0.), t) + vec3(1e-4)), u = cross(t, s);
    float r = .125 + .035 * full + .17 * lump + .10 * uHose.w * exp(-pow((k - .44) * 9., 2.)) + .022 * uHose.z * sin(k * 46. - uTime * 24.); vec2 q = position.xy * vec2(mix(1.25, 1., full), mix(.55, 1., full)) * r * uHose.y; vW = p + s * q.x + u * q.y; vN = s * position.x + u * position.y; vFull = max(full * .35, lump); vM = vec2(k * 34., aMeter.x);
  }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${HALL_GLSL}
${SURFACE}
uniform vec4 uTap[3]; varying vec3 vW, vN, vP; varying vec2 vM; varying vec3 vC; varying float vKind, vPiece, vFull;
void main() {
  shadeNear(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW), c = vC; if (dot(n, v) < 0.) n = -n;
  if (vKind < .5) c = lacquer(c, vW, n, v);
  else if (vKind < 1.5) c = metal(c, vW, n, v);
  // Woven cloth with a red line. Where water is in it, it is tight and a little blue.
  else if (vKind < 2.5) { float w = sin(vM.x * 9.) * sin(vM.y * 60.), f = fract(vM.y + .25), px = fwidth(vM.y) + 1e-4, line = vPiece > 8.5 ? (1. - smoothstep(.05, .05 + px, abs(f - .5))) : 1. - smoothstep(.12, .15, abs(fract(vM.y) - .5)); c = mix(c * (.94 + .08 * w), vec3(.60, .04, .035), line); c = mix(c, vec3(.45, .72, 1.05), vFull * .35 * (1. - line)); c = c * (shadeLight(vW, n) * .95 + .05) + pow(max(dot(n, normalize(uKey + v)), 0.), 30.) * (.08 + .4 * vFull); }
  else if (vKind < 3.5) {
    // uTap: awake (0 to 1), how far his eyes are shut, water in his cheeks, where he looks.
    vec4 t = uTap[int(vPiece - ${PIECE.tap}. + .5)]; c = mix(vec3(.13, .20, .36), c, .25 + .75 * t.x); vec3 lit = lacquer(c, vW, n, v) + c * .22 * t.x; 
    if (vP.z > 0. && vP.y < 1.13) {
      vec2 e = vec2(abs(vP.x) - .165, vP.y - .86); float px = fwidth(vP.y) * 1.2, eye = length(e / vec2(.115, .150)) - 1., pe = fwidth(eye); vec2 look_ = vec2(vP.x - sign(vP.x) * .165 - t.w * .035, vP.y - .85); float light = .45 + .5 * dot(shadeLight(vW, n), vec3(.33));
      vec3 white = vec3(.97, .95, .92) * light, ball_ = mix(white, vec3(.03, .03, .06), 1. - smoothstep(-px, px, length(look_) - .072)); ball_ = mix(ball_, vec3(1.3), 1. - smoothstep(-px, px, length(look_ - vec2(-.025, .035)) - .024)); float lid = step(.150 * (1. - 2. * t.y), e.y); ball_ = mix(ball_, lit * .85, lid); vec3 open_ = mix(lit, ball_, 1. - smoothstep(-pe, pe, eye)); lit = mix(lit, vec3(.03, .03, .07), (1. - smoothstep(-pe, pe, abs(eye) - .10)) * .8 * (1. - t.y)); lit = mix(lit, open_, step(t.y, .97));
      // Asleep: two arcs. The mouth: a small o when he sleeps, a wide smile when he is awake, round when water runs.
      float arc = abs(length(e - vec2(0., .06)) - .11), shut = (1. - smoothstep(.014, .014 + px, arc)) * step(e.y, .03) * step(.5, t.y); lit = mix(lit, vec3(.03, .03, .07), shut);
      vec2 m = vec2(vP.x, vP.y - .60); float o = length(m / mix(vec2(.045, .05), vec2(.09, .10), t.z)) - 1., smile = max(length(m - vec2(0., .055)) - .15, m.y - .015), mouth = mix(o * .05, smile, step(.5, t.x) * (1. - step(.5, t.z))); lit = mix(lit, mix(vec3(.05, .015, .04), vec3(.85, .28, .30), 1. - smoothstep(.05, .09, length(m - vec2(0., -.09)))), 1. - smoothstep(-px, px, mouth)); float blush = (1. - smoothstep(.05, .10, length(vec2(abs(vP.x) - .30, vP.y - .68)))) * t.x; lit = mix(lit, vec3(.90, .42, .55) * light, blush * .55);
    }
    c = lit;
  }
  else if (vKind < 4.5) { float rib = .88 + .14 * sin(vM.x * 120.) ; c = c * rib * shadeLight(vW, n) + pow(1. - max(dot(n, v), 0.), 2.) * c * .3; }
  else c = c * (1.2 + .6 * sin(uTime * 4.));
  gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** Rings of light on the floor: round the hydrant that is awake, and round the end while it waits for a hand. */
function createRings() {
  const g = new PlaneGeometry(2, 2).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "rings", transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { ...look }, vertexShader: "varying vec2 vP; varying vec3 vW; void main() { vP = position.xz; vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\nvarying vec2 vP; varying vec3 vW; void main() { float d = length(vP), px = fwidth(d) * 1.5, w = fract(uTime * .55), a = (1. - smoothstep(.035, .035 + px, abs(d - .72))) + (1. - smoothstep(.02, .02 + px, abs(d - .72 - w * .26))) * (1. - w) + .28 * (1. - smoothstep(.1, .72, d)); if (d > .99) discard; a = min(a, 1.); gl_FragColor = shadeBlend(vec4(vec3(.22, .72, 1.5) * a, a * .75), vW);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }), mesh = new InstancedMesh(g, m, 2); mesh.name = "rings"; mesh.frustumCulled = false; mesh.renderOrder = 2; return { mesh, dispose() { g.dispose(); m.dispose(); mesh.dispose(); } };
}

const GONE = 1e-3, sin = Math.sin, STEP = 1 / 60, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
export type Hoses = { root: Group; frame(dt: number, state: GameState, events: GameEvent[], time: number): void; dispose(): void };
export function createHoses(low: boolean, pools: Vector4[]): Hoses {
  const root = new Group(), pieces = Array.from({ length: PIECE.rope }, () => new Matrix4()), rope = Array.from({ length: POINTS }, () => new Vector3()), before = rope.map(() => new Vector3()), run = new Vector4(0, 0, 0, 0), taps = TAPS.map(() => new Vector4(0, 1, 0, 0));
  const g = build(low), m = new ShaderMaterial({ name: "hose", side: DoubleSide, uniforms: { ...look, uPiece: { value: pieces }, uRope: { value: rope }, uHose: { value: run }, uTap: { value: taps } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m), rings = createRings(), water: Water = createWater(low); mesh.name = "hose"; mesh.frustumCulled = false; root.name = "hoses"; root.add(mesh, rings.mesh, ...water.meshes);
  const m4 = new Matrix4(), size = new Vector3(), end = new Vector3(), nozzle = new Vector3(), d = new Vector3(), way = [0, 0], turned = [0, 0, 0], since = [9, 9, 9], wet = pools.map(() => 99);
  let laid = "none", owed = 0, big = 0, puddle = 0, next = 0, shown = 0, tip: V3 = [0, 0, 0];
  const some = (piece: number, k: number) => pieces[piece].scale(size.setScalar(Math.max(GONE, k)));
  /** One step of the rope. `a`, `b`: its ends. `hands`: the end or the nozzle is held, and the hose goes past the hero there. */
  function hang(a: Vector3, b: Vector3, handA: number | null, handB: number | null, knot: V3 | null): void {
    const long = Math.max(7.2, a.distanceTo(b) * 1.05) / (POINTS - 1);
    for (let i = 0; i < POINTS; i++) { const p = rope[i], o = before[i], low_ = p.y < 0.14, k = low_ ? 0.80 : 0.97, x = p.x, y = p.y, z = p.z; p.x += (x - o.x) * k; p.y += (y - o.y) * 0.97 - 14 * STEP * STEP; p.z += (z - o.z) * k; o.set(x, y, z); }
    const past = (i: number, from: Vector3, h: number) => rope[i].set(from.x - Math.sin(h) * 0.72 + Math.cos(h) * 0.52, from.y * 0.62, from.z + Math.cos(h) * 0.72 + Math.sin(h) * 0.52);
    for (let n = 0; n < 9; n++) {
      rope[0].copy(a); rope[POINTS - 1].copy(b); if (handA !== null) past(2, a, handA); if (handB !== null) past(POINTS - 3, b, handB); if (knot) for (const i of [10, 11]) rope[i].set(knot[0] + (i - 10.5) * 0.3, 0.14, knot[2]);
      for (let i = 1; i < POINTS; i++) { const p = rope[i - 1], q = rope[i]; d.subVectors(q, p); const l = d.length() || 1e-3, off = (l - long) / l * (l > long ? 0.5 : 0.08); d.multiplyScalar(off); p.add(d); q.sub(d); }
      for (const p of rope) if (p.y < 0.10) p.y = 0.10;
    }
    rope[0].copy(a); rope[POINTS - 1].copy(b);
  }
  return {
    root,
    frame(dt, state, events, time) {
      const boss = state.boss?.id === "blaze" ? state.boss : null, own = (boss ?? state.idea) as unknown as Rig | null | undefined, there = own?.parts && "fill" in own.x ? own : null; water.frame(dt);
      for (let i = 0; i < PUDDLES; i++) { wet[i] += dt; pools[i].z = 0.5 + 0.9 * soft(wet[i] / 0.8); pools[i].w = 1 - soft((wet[i] - 4) / 3); }
      const hero = state.units.find((u) => u.id === state.active), x = there?.x, parts = there?.parts, act = parts?.[0].act ?? "none", nose = parts?.[1], up = act !== "none" ? 1 : 0;
      big += (up - big) * Math.min(1, dt * (up ? 14 : 9)); mesh.visible = true;
      // The hydrants. Whoever is awake turns to the hero and cannot stand still.
      for (let i = 0; i < 3; i++) {
        const p = parts?.[2 + i], awake = p !== undefined && p.act !== "sleep", open = p?.act === "open", flows = open && act === "lock", t = taps[i], at = TAPS[i]; since[i] += dt; for (const e of events) if (e.type === "boss" && e.what === "nope" && Math.hypot(e.pos[0] - at[0], e.pos[2] - at[2]) < 1) since[i] = 0;
        t.x += ((awake ? 1 : 0) - t.x) * Math.min(1, dt * 7); const blink = (time * 0.7 + i * 0.37) % 1 < 0.05; t.y += ((awake ? (blink ? 1 : 0) : 1) - t.y) * Math.min(1, dt * 18); t.z = flows ? 1 : 0;
        const aim = awake && hero ? Math.atan2(hero.pos[0] - at[0], hero.pos[2] - at[2]) : Math.atan2(-at[0], 12 - at[2]), off = Math.atan2(Math.sin(aim - turned[i]), Math.cos(aim - turned[i])); turned[i] += off * Math.min(1, dt * 4); t.w = clamp(off * 2, -1, 1);
        const beat = (time * 1.25 + i * 0.3) % 1, hop = awake && !open ? Math.max(0, sin(beat * 6.283)) : 0, breath = awake ? 0 : 0.025 * sin(time * 1.6 + i), shake = since[i] < 0.6 ? 0.35 * sin(since[i] * 26) * (1 - since[i] / 0.6) : 0, tall = 1 + 0.10 * hop - 0.05 * (awake && !open ? Math.max(0, -sin(beat * 6.283)) : 0) + breath + (flows ? 0.035 * sin(time * 31) : 0), wide = (1 + (flows ? 0.05 + 0.03 * sin(time * 27) : 0)) / Math.sqrt(tall), k = 1 + 0.10 * t.x;
        pieces[PIECE.tap + i].makeRotationY(turned[i] + shake).multiply(m4.makeRotationZ(awake ? 0 : 0.05 * sin(time * 0.9 + i))).scale(size.set(k * wide, k * tall, k * wide)).setPosition(at[0], hop * 0.16, at[2]);
        pieces[PIECE.cap + i].copy(pieces[PIECE.tap + i]).multiply(m4.makeRotationZ(-0.10).setPosition(0, 1.22, 0)); some(PIECE.cap + i, 1 - t.x);
      }
      const ring = (i: number, px: number, pz: number, r: number) => rings.mesh.setMatrixAt(i, m4.makeScale(r, 1, r).setPosition(px, r > 0.01 ? 0.03 : -9, pz)), wakes = x && parts && parts[2 + x.tap].act === "awake" ? TAPS[x.tap] : null; ring(0, wakes?.[0] ?? 0, wakes?.[2] ?? 0, wakes ? 1.35 : GONE); ring(1, parts?.[0].pos[0] ?? 0, parts?.[0].pos[2] ?? 0, act === "lie" && !boss?.x.demo ? 1.05 : GONE); rings.mesh.instanceMatrix.needsUpdate = true;
      if (!there || !x || !parts || !nose) { run.y = 0; for (const p of [PIECE.end, PIECE.nozzle, PIECE.knot]) pieces[p].makeScale(GONE, GONE, GONE); laid = "none"; shown = 0; return; }
      const [e, z] = parts, holds = act === "held", lock = act === "lock", held = z.act === "held", s = big;
      // The end: it lies and glints, is in somebody's hands, or sits on the hydrant, on the side from which he came.
      if (act !== "none") {
        const h = e.heading; end.set(e.pos[0], Math.max(0.24, e.pos[1]) + (act === "lie" ? 0.07 * Math.max(0, sin(time * 5)) : 0), e.pos[2]); if (lock) { const k = soft(e.t / 0.14); end.set(e.pos[0] - Math.sin(h) * (1.0 - 0.32 * k), 0.95 - 0.50 * k, e.pos[2] + Math.cos(h) * (1.0 - 0.32 * k)); }
        const twist = lock ? 1.6 * (1 - soft(e.t / 0.35)) : 0; pieces[PIECE.end].makeRotationY(Math.PI - h).multiply(m4.makeRotationX(act === "lie" ? -0.28 : 0)).multiply(m4.makeRotationZ(twist)).setPosition(end); way[0] = h;
        const slack = z.act === "jump", hands = held || (slack && z.t > z.dur * 0.55); nozzle.set(z.pos[0], Math.max(0.2, z.pos[1]), z.pos[2]); way[1] = held ? x.aim : z.heading;
        pieces[PIECE.nozzle].makeRotationY(Math.PI - way[1]).multiply(m4.makeRotationX(slack && !hands ? 0.9 * sin(z.t * 19) - 0.5 : held ? -0.05 + 0.03 * sin(time * 43) : 0)).setPosition(nozzle); tip = [nozzle.x + Math.sin(way[1]) * 0.52, nozzle.y + 0.02, nozzle.z - Math.cos(way[1]) * 0.52];
        // The rope goes in where the pieces end.
        const a = d.set(end.x - Math.sin(h) * 0.36, end.y, end.z + Math.cos(h) * 0.36).clone(), b = new Vector3(nozzle.x - Math.sin(way[1]) * 0.44, nozzle.y, nozzle.z + Math.cos(way[1]) * 0.44);
        // A new hose falls down in loops.
        if (laid === "none") { const lx = b.z - a.z, lz = a.x - b.x, l = Math.hypot(lx, lz) || 1; rope.forEach((p, i) => { const k = i / (POINTS - 1), o = sin(k * 6.283 * 1.5) * 1.25 * sin(k * 3.1416); p.set(a.x + (b.x - a.x) * k + lx / l * o, 0.5 + 0.3 * sin(k * 20), a.z + (b.z - a.z) * k + lz / l * o); before[i].copy(p); }); }
        owed = Math.min(0.07, owed + dt); const knot = parts[5]; while (owed >= STEP) { owed -= STEP; hang(a, b, holds ? h : null, hands ? way[1] : null, knot.act === "none" || knot.act === "pop" ? null : knot.pos); }
      }
      laid = act; some(PIECE.end, 1.15 * s); some(PIECE.nozzle, 1.12 * s); run.x = lock ? (z.act === "lie" && x.left <= 0 ? Math.max(0.02, x.fill) : 1) : act === "none" ? run.x : 0; run.y = s; run.z += ((held ? 1 : 0) - run.z) * Math.min(1, dt * 9);
      const k = parts[5], fat = k.act === "swell" ? soft(k.t / 0.5) : 0; run.w = fat; pieces[PIECE.knot].makeRotationY(0.6 + (fat ? 0.10 * sin(time * 37) : 0)).setPosition(k.pos[0], 0.02, k.pos[2]); some(PIECE.knot, k.act === "none" ? 0 : (k.act === "pop" ? 1.5 * (1 - soft(k.t / 0.18)) : 1 + 0.55 * fat + 0.06 * fat * sin(time * 24)) * s);
      if (held) { const from = Math.max(0.3, x.len - 0.52); water.jet(tip, x.aim, from, x.wets !== 0); puddle -= dt; if (puddle < 0 && x.len > 2) { puddle = 0.55; pools[next].set(tip[0] + Math.sin(x.aim) * from, tip[2] - Math.cos(x.aim) * from, 0.4, 1); wet[next] = 0; next = (next + 1) % PUDDLES; } }
      for (const q of events) if (q.type === "boss") {
        if (q.what === "water") { water.burst(tip, low ? 20 : 46, 5); shown = 1; } else if (q.what === "lock") water.burst([end.x, 0.6, end.z], 8, 3); else if (q.what === "unknot") water.burst([q.pos[0], 0.4, q.pos[2]], 24, 6); else if (q.what === "dry" && shown) water.burst([tip[0], tip[1], tip[2]], 5, 2);
      }
    },
    dispose() { g.dispose(); m.dispose(); rings.dispose(); water.dispose(); root.clear(); },
  };
}
