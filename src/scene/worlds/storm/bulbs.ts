/** The big glass bulbs: a brass cap and a bent wire inside, clear glass around it, the pool of light below, and the plates that give a spark. */
import { AdditiveBlending, BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, type BufferGeometry } from "three";
import type { GameEvent, GameState, V3 } from "../../../contract.ts";
import { SPARK } from "../../../sim/spark.ts";
import { BULBS, PLUGS } from "../../../worlds/storm.ts";
import { SHADE, look } from "../../kit.ts";
import { createBolts } from "../../zap/bolts.ts";
import { Sewing, dye, type P2 } from "../felt/shape.ts";
import { CITY } from "./light.ts";
import { wireAt } from "./things.ts";

const BRASS = dye("#d9b25a"), BLACK = dye("#23263c"), WIRE = dye("#c9b6a0");
/** The middle of the glass over its cap. */
const MIDDLE = 1.42;
/** Where the cap sits: on the stone foot, or below the wire. */
const FOOT = 0.98, CORD = 1.05;
/** The glass, from the cap up: [radius, height]. */
const GLASS: P2[] = [[0.42, 0.42], [0.46, 0.55], [0.6, 0.78], [0.84, 1.02], [0.99, 1.28], [1.02, 1.5], [0.95, 1.8], [0.76, 2.1], [0.48, 2.32], [0.2, 2.42], [0.001, 2.44]];

function buildCap(low: boolean): BufferGeometry {
  const on = new Sewing(), n = low ? 14 : 22, turns = low ? 26 : 44, coil: V3[] = Array.from({ length: turns }, (_, i) => { const k = i / (turns - 1), a = k * Math.PI * 12, x = (k - 0.5) * 0.92; return [x, 1.5 + 0.16 * Math.sin(k * Math.PI) + Math.sin(a) * 0.085, Math.cos(a) * 0.085]; });
  on.lathe([[0.3, 0], [0.42, 0.05], [0.46, 0.1], [0.42, 0.15], [0.46, 0.2], [0.42, 0.25], [0.46, 0.3], [0.42, 0.35], [0.5, 0.4], [0.5, 0.47], [0.4, 0.5]], n, { is: 0, dye: BRASS }).lathe([[0.001, -0.06], [0.16, -0.05], [0.3, 0.02]], 10, { is: 0, dye: BLACK });
  on.lathe([[0.17, 0.42], [0.13, 0.72], [0.05, 0.86], [0.001, 0.88]], 10, { is: 0, dye: WIRE });
  // The wire that glows: `is` 1.
  on.tube([[-0.05, 0.84, 0], [-0.3, 1.15, 0], [-0.46, 1.5, 0]], 0.018, 4, { is: 0, dye: WIRE }).tube([[0.05, 0.84, 0], [0.3, 1.15, 0], [0.46, 1.5, 0]], 0.018, 4, { is: 0, dye: WIRE }).tube(coil, 0.028, low ? 3 : 5, { is: 1, dye: WIRE });
  // The cord and the wheel of the one that hangs: `is` 2, drawn only there.
  on.tube([[0, -0.04, 0], [0, -CORD + 0.16, 0]], 0.035, 5, { is: 2, dye: BLACK }).tube([[-0.24, -CORD + 0.16, 0], [0.24, -CORD + 0.16, 0]], 0.09, 6, { is: 2, dye: BRASS }); for (const x of [-0.2, 0.2]) on.tube(Array.from({ length: 10 }, (_, i): V3 => [x + Math.cos(i * 0.628) * 0.12, -CORD + Math.sin(i * 0.628) * 0.12, 0]), 0.045, 4, { is: 2, dye: BLACK }, true);
  return on.done();
}
const many = (base: BufferGeometry, most: number, names: string[]) => { const g = new InstancedBufferGeometry(); for (const [name, a] of Object.entries(base.attributes)) g.setAttribute(name, a); g.setIndex(base.index); const all = names.map((name) => { const a = new InstancedBufferAttribute(new Float32Array(most * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute(name, a); return a; }); return { g, all }; };
const FLAT = new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3);
/** aAt: place of the cap, w -1 when it hangs. aHow: x how much it glows, y 1 when it is wanted, z how it swings, w how strongly it calls. */
const PLACE = /* glsl */ `attribute vec4 aAt, aHow; vec3 put(vec3 p) { p.y *= aAt.w; float s = aHow.z, c = cos(s); if (aAt.w < 0.) { vec2 q = vec2(p.x, p.y - ${CORD.toFixed(2)}); q = vec2(q.x * c - q.y * sin(s), q.x * sin(s) + q.y * c); p.x = q.x; p.y = q.y + ${CORD.toFixed(2)}; } return p; }`;

export type Bulbs = { meshes: Mesh[]; frame(dt: number, state: GameState, events: GameEvent[], time: number, eye: { x: number; y: number; z: number }): void; /** For the shine in the roof. */ shine(i: number): { at: Readonly<V3>; on: number }; dispose(): void };
export function createBulbs(low: boolean): Bulbs {
  const specs = BULBS, plugs = PLUGS, n = specs.length, uniforms = { ...look }, made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; };
  const cap = many(keep(buildCap(low)), n, ["aAt", "aHow"]), sewn = new Sewing(); sewn.lathe(GLASS, low ? 18 : 28, { is: 0, dye: [1, 1, 1] }); const glass = many(keep(sewn.done()), n, ["aAt", "aHow"]);
  const capMaterial = keep(new ShaderMaterial({ name: "bulb cap", uniforms, side: 2, vertexShader: `${SHADE}\n${PLACE}\nattribute vec4 aTint; attribute vec2 aKind; varying vec3 vW, vN, vC; varying float vOn, vWire, vIn;
    void main() { vIn = step(.52, position.y) * step(aKind.x, 1.5); vec3 p = aKind.x > 1.5 && aAt.w > 0. ? vec3(0.) : put(position); vW = p + aAt.xyz; vN = normal; vN.y *= aAt.w; vC = aTint.rgb; vOn = aHow.x; vWire = step(.5, aKind.x) * step(aKind.x, 1.5); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`, fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\n${CITY}\nvarying vec3 vW, vN, vC; varying float vOn, vWire, vIn;
    // The stem and the wire go together with the glass, or they stay as grey sticks before the hero.
    void main() { shadeSee(vW); if (vIn > .5 && smoothstep(7., 11., distance(vW, cameraPosition)) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard; vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; vec3 back = reflect(-v, n); vec3 c = vC * shadeLight(vW, n) + (cityGlow(back) * .35 + .5 * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 40.)) * vC; c += vC * vec3(1.5, .95, .35) * vOn * .7; c = mix(c, mix(vec3(.30, .24, .26), vec3(4.6, 3.3, 1.5), vOn), vWire);
      gl_FragColor = vec4(shadeFinish(c, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  const glassMaterial = keep(new ShaderMaterial({ name: "bulb glass", uniforms, transparent: true, premultipliedAlpha: true, depthWrite: false, vertexShader: `${SHADE}\n${PLACE}\nvarying vec3 vW, vN; varying vec4 vHow; varying float vUp;
    void main() { vec3 p = put(position); vW = p + aAt.xyz; vN = normal; vN.y *= aAt.w; vHow = aHow; vUp = position.y; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`, fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\n${CITY}\nvarying vec3 vW, vN; varying vec4 vHow; varying float vUp;
    void main() { shadeSee(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW), back = reflect(-v, n); float f = max(dot(n, v), 0.), edge = pow(1. - f, 2.4), on = vHow.x;
      // Smoked glass while it is dark: the town lies on its edge, one window of light on its shoulder, and gold from inside when it burns.
      vec3 town = cityGlow(back) * 1.2 + vec3(.10, .12, .20); float spot = smoothstep(.955, .975, dot(n, normalize(v + vec3(-.55, .75, 0.)))) * smoothstep(7., 11., distance(vW, cameraPosition)); vec3 c = mix(vec3(.050, .055, .14), town * .75, edge * .8) + vec3(1.1, 1.2, 1.35) * spot * .8; float a = min(1., edge * .45 + .46 + spot * .5);
      vec3 gold = mix(vec3(.69,.24,.011), vec3(1.97,1.22,.135), f * f);
      float contour = smoothstep(.38,.88,edge);
      c = mix(c, gold * (.48 + .62 * f) + vec3(.55,.54,.29)*spot, on*.91);
      c += mix(vec3(.08,.43,.60),vec3(.93,.67,.142),on)*contour;
      c *= 1. - .42*smoothstep(.82,.99,edge);
      a = mix(a, .832, on);
      // It is wanted and dark: a slow cyan breath on the edge.
      c += vec3(.12, .75, 1.) * edge * vHow.w * (1. - on);
      // Right before the lens it is only a breath of glass, so it never hides the fight.
      gl_FragColor = shadeBlend(vec4(c * mix(a, 1., .35), a) * mix(.10, 1., smoothstep(5.5, 10., distance(vW, cameraPosition))), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  // Light on the ground, and the halo in the air. aAt: place, w radius. aHow: x kind (0 pool of a bulb, 1 ring that calls, 2 plate, 3 halo in the air), y how strong, z turn, w how full.
  const spots = n * 3 + plugs.length, quad = new InstancedBufferGeometry(); quad.setAttribute("position", FLAT); quad.setIndex([0, 1, 2, 0, 2, 3]); const at = new InstancedBufferAttribute(new Float32Array(spots * 4), 4), how = new InstancedBufferAttribute(new Float32Array(spots * 4), 4); quad.setAttribute("aAt", at); quad.setAttribute("aHow", how); at.setUsage(DynamicDrawUsage); how.setUsage(DynamicDrawUsage);
  const spotMaterial = keep(new ShaderMaterial({ name: "light on the wet roof", uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true, side: 2, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: `${SHADE}\nattribute vec4 aAt, aHow; varying vec2 vP; varying vec4 vHow; varying vec3 vW;
    void main() { vP = position.xy; vHow = aHow; vec4 q; if (aHow.x > 2.5) { q = viewMatrix * vec4(aAt.xyz, 1.); q.xy += position.xy * aAt.w; vW = aAt.xyz; } else { vW = aAt.xyz + vec3(position.x, 0., position.y) * aAt.w; q = viewMatrix * vec4(vW, 1.); } gl_Position = aHow.y < .01 ? vec4(2.) : projectionMatrix * q; }`, fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\nvarying vec2 vP; varying vec4 vHow; varying vec3 vW;
    float side(vec2 p, vec2 a, vec2 b) { vec2 e = normalize(b - a); return dot(p - a, vec2(e.y, -e.x)); }
    float leaf(vec2 p) { return max(max(side(p, vec2(.24, 1.), vec2(-.46, -.10)), side(p, vec2(-.46, -.10), vec2(.12, -.10))), side(p, vec2(.12, -.10), vec2(.24, 1.))); }
    /** A bolt is one leaf up and the same one down. */
    float boltAt(vec2 p) { float d = min(leaf(p), leaf(-p)); return 1. - smoothstep(-.01, fwidth(d) + .01, d); }
    void main() { float d = length(vP); if (d > 1.) discard; vec3 c = vec3(0.); float px = fwidth(d);
      if (vHow.x < .5) c = vec3(1.20, .84, .02) * (.42 * (1. - smoothstep(.0, 1., d)) + .22 * (1. - smoothstep(.955, .985, d)) * smoothstep(.86, .97, d));
      else if (vHow.x < 1.5) { float a = atan(vP.y, vP.x) + uTime * .5, dash = smoothstep(.0, .12, abs(fract(a * 1.9099) - .5) - .10); c = vec3(.16, .85, 1.15) * ((1. - smoothstep(.035, .035 + px * 1.5, abs(d - .93))) * dash + .16 * (1. - smoothstep(.0, .5, abs(d - .72)))); }
      else if (vHow.x < 2.5) { float rim = 1. - smoothstep(.05, .05 + px * 1.5, abs(d - .86)), full = step(fract(atan(vP.x, vP.y) / 6.2832 + .5), vHow.w), b = boltAt(vec2(vP.x, -vP.y) * 1.65); c = mix(vec3(.05, .10, .20), vec3(.20, .95, 1.30), max(full * .85, .12)) * rim + vec3(1.5, 1.1, .30) * b * (vHow.w > .99 ? .85 + .15 * sin(uTime * 4.) : .10) + vec3(.06, .30, .45) * (1. - d) * step(.99, vHow.w); }
      else { c = vec3(1.5, .98, .16) * (exp(-d * d * 9.) * .8 + exp(-d * 5.) * .22) * (1. - smoothstep(.6, 1., d)); }
      #ifdef TONE_MAPPING
      c *= vHow.x > 2.5 ? .38 : .62;
      #endif
      gl_FragColor = vec4(shadeGrade(c * vHow.y), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.a = min(1., max(gl_FragColor.r, gl_FragColor.b));
    }` }));
  const bolts = keep(createBolts(18)), add = (g: BufferGeometry, m: ShaderMaterial, order: number, name: string) => { const mesh = new Mesh(g, m); mesh.name = name; mesh.frustumCulled = false; mesh.renderOrder = order; return mesh; }; made.push(cap.g, glass.g, quad);
  const meshes = [add(cap.g, capMaterial, 0, "bulb caps"), add(glass.g, glassMaterial, 4, "bulbs"), add(quad, spotMaterial, 2, "lights on the roof"), bolts.mesh];
  const places = specs.map((b): V3 => [...b.pos]), /** Before the first wave the town is as it should be, and all bulbs burn. */ glow = specs.map(() => 1), swing = specs.map(() => ({ a: 0, v: 0, x: 0 })), sparks: { from: V3; to: V3; t: number; dur: number; wide: number; gold: number }[] = [], calls = specs.map(() => 0), a: V3 = [0, 0, 0], b: V3 = [0, 0, 0];
  return {
    meshes, shine: (i) => ({ at: [places[i][0], specs[i].to ? wireAt(places[i][0]) - CORD - MIDDLE : FOOT + MIDDLE, places[i][2]], on: glow[i] }),
    frame(dt, state, events, time, eye) {
      const s = state.spark, boss = state.phase === "boss" || state.phase === "bossIntro";
      for (const e of events) if (e.type === "spark") {
        if (e.what === "pass" && e.from) sparks.push({ from: [e.from[0], 1.7, e.from[2]], to: [e.pos[0], 1.7, e.pos[2]], t: 0, dur: 0.45, wide: 0.34, gold: 0 });
        if (e.what === "lit") { const i = nearest(places, e.pos); for (let k = 0; k < 5; k++) { const h = k * 1.26 + time; sparks.push({ from: middle(i), to: [e.pos[0] + Math.cos(h) * 3, middle(i)[1] + Math.sin(h * 1.7) * 1.3, e.pos[2] + Math.sin(h) * 3], t: 0, dur: 0.4 + k * 0.05, wide: 0.2, gold: 1 }); } swing[i].v += 2.2; }
        if (e.what === "dark" && state.boss) { const i = nearest(places, e.pos); sparks.push({ from: middle(i), to: [state.boss.pos[0], 1.4, state.boss.pos[2]], t: 0, dur: 0.6, wide: 0.36, gold: 1 }); }
      }
      let n_ = 0; const put = (x: number, y: number, z: number, r: number, kind: number, strong: number, turn = 0, full = 0) => { at.setXYZW(n_, x, y, z, r); how.setXYZW(n_++, kind, strong, turn, full); };
      specs.forEach((one, i) => {
        const live = s?.bulbs[i], p = live?.pos ?? one.pos, was = places[i][0]; places[i][0] = p[0]; places[i][2] = p[2]; glow[i] += ((live?.on ?? 1) - glow[i]) * (live && live.t > 1 ? Math.min(1, dt * 4) : 1); const on = glow[i]; const w = swing[i], vx = dt > 0 ? (p[0] - was) / dt : 0; w.v += (-w.a * 22 - w.v * 1.6 - (vx - w.x) * 0.10 / Math.max(dt, 0.005) * dt * 6) * dt; w.a += w.v * dt; w.x = vx;
        const hangs = !!one.to, wanted = !!live?.used && !live.lit, mine = s?.unit != null; calls[i] += ((wanted && (boss || mine) ? (mine ? 1 : 0.45) : 0) - calls[i]) * Math.min(1, dt * 6); const breath = 0.72 + 0.28 * Math.sin(time * 4), y = hangs ? wireAt(p[0]) - CORD : FOOT;
        for (const g of [cap, glass]) { g.all[0].setXYZW(i, p[0], y, p[2], hangs ? -1 : 1); g.all[1].setXYZW(i, on, wanted ? 1 : 0, hangs ? w.a : 0, calls[i] * breath); }
        put(p[0], 0.03, p[2], 4.2, 0, on); put(p[0], 0.05, p[2], SPARK.touch, 1, calls[i] * breath * (1 - on)); const m = middle(i); put(m[0], m[1], m[2], 2.8, 3, on * 0.54 * near(m, eye));
      });
      plugs.forEach((p, i) => { const ready = s?.plugs[i]?.ready ?? 1; put(p[0], 0.04, p[2], SPARK.plug * 0.86, 2, state.phase === "wave" || state.phase === "intro" ? 1 : 0.0, 0, ready); });
      for (const x of [cap, glass]) for (const y of x.all) y.needsUpdate = true; at.needsUpdate = how.needsUpdate = true;
      for (let i = sparks.length - 1; i >= 0; i--) { const q = sparks[i]; q.t += dt; if (q.t >= q.dur) { sparks.splice(i, 1); continue; } const k = q.t / q.dur; bolts.add(q.from, q.to, q.wide, Math.sin(Math.min(1, k * 3) * Math.PI / 2) * (1 - k), 0.13, q.gold, i); }
      // The spark on a hero: small lightning from his feet over his head, fewer and shorter the less is left.
      const u = s?.unit != null && (boss || state.phase === "wave") ? state.units.find((x) => x.id === s.unit) : undefined;
      if (u && s) { // Keep the handoff visible when the charged hero and Zap overlap.
        const overlap = boss && state.boss && Math.hypot(state.boss.pos[0]-u.pos[0],state.boss.pos[2]-u.pos[2]) < 1.86;
        const left = Math.max(0, s.left), n5 = overlap ? 4 : 3 + Math.ceil(left * 5); for (let k = 0; k < n5; k++) { const h = k * 2.4 + Math.floor(time * 7 + k * 0.4) * 1.9, r = 0.55 + 0.12 * Math.sin(k * 5); a[0] = u.pos[0] + Math.cos(h) * r; a[1] = u.pos[1] + 0.2 + (k % 3) * 0.45; a[2] = u.pos[2] + Math.sin(h) * r; b[0] = u.pos[0] + Math.cos(h + 0.9) * (r + 0.25); b[1] = a[1] + 0.55 + left * 0.75; b[2] = u.pos[2] + Math.sin(h + 0.9) * (r + 0.25); bolts.add(a, b, overlap ? .074 : 0.10 + 0.05 * left, overlap ? .66 : 0.55 + 0.45 * left, 0.2, 0, k); } }
      bolts.done();
      function middle(i: number): V3 { return [places[i][0], specs[i].to ? wireAt(places[i][0]) - CORD - MIDDLE : FOOT + MIDDLE, places[i][2]]; }
    },
    dispose() { for (const x of made) x.dispose(); },
  };
}
/** Halos fade right before the lens too. */
const near = (p: V3, eye: { x: number; y: number; z: number }) => Math.max(0.1, Math.min(1, (Math.hypot(p[0] - eye.x, p[1] - eye.y, p[2] - eye.z) - 5) / 5));
const nearest = (all: V3[], p: V3) => all.reduce((best, q, i) => (Math.hypot(q[0] - p[0], q[2] - p[2]) < Math.hypot(all[best][0] - p[0], all[best][2] - p[2]) ? i : best), 0);
