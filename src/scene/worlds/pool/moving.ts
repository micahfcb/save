/**
 * What moves in the pool: the two pumps with their hoses, the fountain of the waves, its spray, and the rings that the water makes round whatever stands in it.
 * It only reads the state (see sim/bosses/splash-pumps.ts). While somebody stands on a pump, its pedal goes down and up, and bubbles of air run through the hose to the fountain or to the boss.
 */
import { BufferAttribute, BufferGeometry, CustomBlending, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector3, Vector4 } from "three";
import type { GameEvent, GameState, WorldSpec } from "../../../contract.ts";
import { FOUNTAIN, PUMP_R } from "../../../worlds/pool.ts";
import { SHADE, look } from "../../kit.ts";
import { Forge, spot } from "../racetrack/forge.ts";
import { CORAL, NAVY, PINK, TURQ, WHITE, YELLOW, donut, skin } from "./blow.ts";
import { DAY } from "./light.ts";
import { DOTS, GLOW, RUBBER, VINYL, VINYLED, vinyl } from "./vinyl.ts";

/** Numbers of the parts. 1, 2 floats. 3, 4 bellows. 5, 6 pedals. 7 fountain, 8 its flower. 9 to 26 buoys. */
const FLOAT = 1, BELLOWS = 3, PEDAL = 5, FOOT = 7, FLOWER = 8, BUOY = 9, BUOYS = 18, PARTS = BUOY + BUOYS;
const GONE = new Matrix4().makeScale(0, 0, 0).setPosition(0, -50, 0), T = Math.PI * 2;
/** A bare foot, seen from above. */
const SOLE: [number, number][] = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * T, y = Math.cos(a), x = Math.sin(a); return [x * (y > 0 ? 0.31 : 0.2), y * 0.46 - 0.2]; });

/** The white foot on the pedal: here somebody has to stand. In the plane x, y, with the toes up. */
export function print(f: Forge, b: number, n: number): void { const st = { c: WHITE, k: GLOW, b }; f.press(SOLE, 0.07, st); for (let k = 0; k < 5; k++) { const r = k ? 0.085 : 0.125, x = -0.27 + k * 0.145 + (k ? 0.02 : 0), y = 0.50 - Math.abs(k - 1.1) * 0.065; f.press(Array.from({ length: n > 20 ? 14 : 9 }, (_, i): [number, number] => { const a = (i / (n > 20 ? 14 : 9)) * T; return [x + Math.sin(a) * r, y + Math.cos(a) * r * 1.15]; }), 0.07, st); } }

function build(low: boolean): BufferGeometry {
  const f = new Forge(0, low), n = low ? 12 : 24;
  for (const i of [0, 1]) {
    const c = i ? PINK : YELLOW; donut(f, 0.13, PUMP_R + 0.1, 0.24, 10, low ? 2 : 3, low ? 7 : 11, (k) => ({ c: k % 2 ? WHITE : c, k: VINYL, b: FLOAT + i }), 0.95); f.lathe([[PUMP_R, 0.06], [0, 0.07]], n, { c: "#1590b8", k: RUBBER, b: FLOAT + i });
    // The bellows is one meter high here and gets its height from the pedal.
    const folds = low ? 3 : 4, line: [number, number][] = []; for (let k = 0; k <= folds * 2; k++) line.push([k % 2 ? 0.74 : 0.92, k / (folds * 2)]); f.lathe(line, n, (k) => ({ c: k % 2 ? WHITE : NAVY, k: RUBBER, b: BELLOWS + i }));
    f.lathe([[1.0, 0], [1.08, 0.05], [1.05, 0.12], [0.94, 0.15], [0, 0.15]], n, (k) => ({ c: k < 3 ? WHITE : CORAL, k: k < 3 ? RUBBER : GLOW, b: PEDAL + i }));
    print(f.place(new Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, 0.12, 0)), PEDAL + i, n); f.place();
  }
  // The fountain: a flat flower of vinyl. Whoever stands in the middle has his feet between its petals.
  donut(f, 0.12, 0.95, 0.24, 8, low ? 2 : 3, low ? 7 : 10, (k) => ({ c: k % 2 ? WHITE : TURQ, k: VINYL, b: FOOT }), 0.8); for (let k = 0; k < 7; k++) { const a = (k / 7) * T; skin(f, [0, 0.3, 0.6, 0.85, 1].map((q): [number, number, number] => [Math.sin(a) * (0.12 + q * 0.95), 0.27 + 0.18 * Math.sin(q * 2.6), Math.cos(a) * (0.12 + q * 0.95)]), (q) => 0.36 * Math.sin(Math.PI * (0.18 + 0.79 * q)), (q) => 0.13 * Math.sin(Math.PI * (0.2 + 0.77 * q)), low ? 6 : 9, { c: k % 2 ? CORAL : YELLOW, k: VINYL, b: FLOWER, m: 0.6 }); }
  f.lathe([[0.3, 0.2], [0.34, 0.42], [0.2, 0.58], [0.12, 0.72], [0.07, 0.72]], 12, (k) => ({ c: k < 2 ? WHITE : NAVY, k: RUBBER, b: FLOWER }));
  for (let k = 0; k < BUOYS; k++) f.egg([0, 0.1, 0], [0.24, 0.22, 0.24], { c: k % 2 ? CORAL : WHITE, k: VINYL, b: BUOY + k, m: 0 }, low ? 5 : 9, low ? 3 : 6).lathe([[0.1, 0.28], [0.07, 0.42], [0, 0.44]], 6, { c: YELLOW, k: RUBBER, b: BUOY + k });
  return f.done();
}

// --- Hoses: straight tubes that the graphics chip bends

function hoses(low: boolean): { mesh: Mesh; a: Vector4[]; b: Vector4[] } {
  const HOSE = low ? 24 : 40, AROUND = low ? 5 : 8;
  const p: number[] = [], index: number[] = []; for (const h of [0, 1]) for (let i = 0; i <= HOSE; i++) for (let k = 0; k <= AROUND; k++) { p.push(i / HOSE, k / AROUND, h); if (i && k) { const q = p.length / 3 - 1, w = AROUND + 1; index.push(q, q - w, q - w - 1, q, q - w - 1, q - 1); } }
  const g = new BufferGeometry(), a = [new Vector4(), new Vector4()], b = [new Vector4(), new Vector4()]; g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setIndex(index);
  const m = new ShaderMaterial({ name: "hoses", uniforms: { ...look, uA: { value: a }, uB: { value: b } }, vertexShader: `${SHADE}
    uniform vec4 uA[2], uB[2]; varying vec3 vW, vN; varying float vRun, vPuff;
    vec3 way(float k, vec4 a, vec4 b, float h) { vec2 d = b.xy - a.xy, s = vec2(-d.y, d.x); float l = length(d); vec2 p = mix(a.xy, b.xy, k) + s * (.15 * sin(k * 6.283) * (h > .5 ? -1. : 1.)) * smoothstep(0., 4., l); return vec3(p.x, mix(.12, b.z, smoothstep(.82, 1., k)) + .05 * sin(uTime * 1.6 + k * 11.), p.y); }
    void main() {
      int h = int(position.z + .5); vec4 a = uA[0], b = uB[0]; if (h == 1) { a = uA[1]; b = uB[1]; } float k = position.x, g = position.y * 6.2832; vec3 c = way(k, a, b, position.z), t = normalize(way(k + .01, a, b, position.z) - way(k - .01, a, b, position.z)), s = normalize(cross(t, vec3(0., 1., 0.))), u = cross(s, t);
      float l = length(b.xy - a.xy); vRun = k * l; float x = fract(vRun * .38 - a.w), puff = a.z * exp(-pow((x - .5) * 5.2, 2.)); vPuff = puff; float r = .125 + .15 * puff; vN = s * cos(g) + u * sin(g); vW = c + vN * r; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
    }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${DAY}
    ${VINYLED}
    varying vec3 vW, vN; varying float vRun, vPuff;
    void main() { shadeSee(vW); float w = fwidth(vRun) + 1e-4, k = clamp((abs(fract(vRun * 1.6) - .5) - .25) / (w * 1.6) + .5, 0., 1.); vec3 base = mix(vec3(.93, .30, .05), vec3(.96, .93, .86), mix(k, .5, clamp(w * 1.6 - .4, 0., 1.))); base = mix(base, vec3(.35, .9, 1.), vPuff * .55);
      gl_FragColor = vec4(shadeFinish(vinyled(base, 0., normalize(vN), normalize(cameraPosition - vW), vW, vec2(0.), 1., 0., vPuff * .35), vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "hoses"; mesh.frustumCulled = false; return { mesh, a, b };
}

// --- The spray of the fountain: arcs of water that fall in a wide ring

function spray(low: boolean): { mesh: Mesh; now: Vector4 } {
  const arcs = low ? 10 : 26, long = low ? 7 : 14, sides = low ? 4 : 5, p: number[] = [], index: number[] = []; for (const row of [0, 1]) for (let a = 0; a < arcs; a++) for (let i = 0; i <= long; i++) for (let k = 0; k <= sides; k++) { p.push((a + row * 0.5) / arcs + row, i / long, k / sides); if (i && k) { const q = p.length / 3 - 1, w = sides + 1; index.push(q, q - w, q - w - 1, q, q - w - 1, q - 1); } }
  const g = new BufferGeometry(), now = new Vector4(0, 0, 0, 0); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setIndex(index);
  const m = new ShaderMaterial({ name: "spray", transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { ...look, /** How far, how high, how much, and how old. */ uNow: { value: now } }, vertexShader: `${SHADE}
    uniform vec4 uNow; varying vec3 vW, vN; varying vec2 vRun;
    vec3 fly(float u, float row, float k) { float a = fract(u) * 6.2832 + row * .1, far = uNow.x * mix(1., .52, row) * (1. + .05 * sin(u * 90.)), high = uNow.y * mix(1., 1.35, row); return vec3(${FOUNTAIN.x.toFixed(2)} + sin(a) * far * k, .6 + high * 4. * k * (1. - k) - .6 * k, ${FOUNTAIN.z.toFixed(2)} + cos(a) * far * k); }
    void main() { float row = step(1., position.x), u = position.x - row, k = position.y * min(1., uNow.w * 2.2), g = position.z * 6.2832; vec3 c = fly(u, row, k), t = normalize(fly(u, row, k + .02) - fly(u, row, k - .02)), s = normalize(cross(t, vec3(0., 1., 0.)) + 1e-4), q = cross(s, t); float r = uNow.z * (.08 + .20 * k + .035 * sin(k * 30. - uTime * 24. + u * 40.)); vN = s * cos(g) + q * sin(g); vW = c + vN * r; vRun = vec2(u * 60., k); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${DAY}
    varying vec3 vW, vN; varying vec2 vRun;
    void main() { vec3 view = normalize(cameraPosition - vW), n = normalize(vN); float rim = pow(1. - max(dot(n, view), 0.), 2.), run = .5 + .5 * sin(vRun.y * 34. - uTime * 26. + vRun.x); vec3 col = mix(vec3(.30, .84, .95), vec3(1.), .25 + .5 * run * vRun.y) * (uKeyColor * .62 + uFillUp * .5) + dayMirror(reflect(-view, n), .1) * (.1 + .6 * rim); float a = .34 + .4 * rim + .22 * run * vRun.y;
      a = min(a, 1.); gl_FragColor = shadeBlend(vec4(col * a, a), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "spray"; mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.visible = false; return { mesh, now };
}

// --- Rings on the water

const MANY = 96;
type Rings = { mesh: Mesh; clear(): void; put(x: number, z: number, w: number, d: number, turn: number, round: number, k: number): void; done(): void };
function rings(): Rings {
  const g = new InstancedBufferGeometry(), at = new InstancedBufferAttribute(new Float32Array(MANY * 4), 4).setUsage(DynamicDrawUsage), more = new InstancedBufferAttribute(new Float32Array(MANY * 3), 3).setUsage(DynamicDrawUsage); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, 1, 1, 0, 1, 1, 0, -1, -1, 0, -1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("aAt", at); g.setAttribute("aMore", more); let n = 0;
  const m = new ShaderMaterial({ name: "rings", transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { ...look }, vertexShader: "attribute vec4 aAt; attribute vec3 aMore; varying vec3 vW; varying vec2 vP; varying vec4 vHalf; void main() { float grow = 1.25; vP = position.xz * (aAt.zw + grow); float c = cos(aMore.x), s = sin(aMore.x); vW = vec3(aAt.x + vP.x * c - vP.y * s, .03, aAt.y + vP.x * s + vP.y * c); vHalf = vec4(aAt.zw, aMore.yz); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vW; varying vec2 vP; varying vec4 vHalf;
    void main() {
      vec2 q = abs(vP) - vHalf.xy + vHalf.z; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - vHalf.z, a = atan(vP.y, vP.x), wob = .07 * sin(a * 5. + uTime * 1.7 + vW.x) + .05 * sin(a * 9. - uTime * 2.3 + vW.z); d += wob;
      float foam = smoothstep(-.10, .02, d) * (1. - smoothstep(.10, .24, d)), run = fract(uTime * .55 + vW.x * .013), far = run * 1.1, ring = exp(-pow((d - far) * 9., 2.)) * (1. - run) + .5 * exp(-pow((d - fract(run + .5) * 1.1) * 9., 2.)) * (1. - fract(run + .5)), shade = (1. - smoothstep(-.1, .55, d)) * .34;
      float white = clamp(foam * .85 + ring * .55, 0., 1.) * vHalf.w; shade *= vHalf.w;
      #ifndef TONE_MAPPING
      shade *= .8;
      #endif
      gl_FragColor = shadeBlend(vec4(vec3(.92, 1., 1.) * (uKeyColor * .55 + uFillUp * .5) * white, max(white, shade)), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "rings"; mesh.frustumCulled = false; mesh.renderOrder = 1;
  return { mesh, clear() { n = 0; }, put(x, z, w, d, turn, round, k) { if (n >= MANY || k < 0.02) return; at.setXYZW(n, x, z, w, d); more.setXYZ(n++, turn, round, k); }, done() { g.instanceCount = n; at.needsUpdate = more.needsUpdate = true; } };
}

export type Moving = { root: Group; frame(dt: number, state: GameState, events: GameEvent[], time: number): void; dispose(): void };
const NEAR = new Set(["still", "waddle", "gulp", "aim", "squirt", "lob", "proud", "rise"]);
export function createMoving(low: boolean, spec: WorldSpec): Moving {
  const root = new Group(), g = build(low), m = vinyl({ parts: PARTS }), mesh = new Mesh(g, m), hose = hoses(low), wet = spray(low), foam = rings(), part = m.uniforms.uPart.value as Matrix4[], lit = m.uniforms.uLit.value as number[]; mesh.name = "moving"; mesh.frustumCulled = false; root.name = "moving"; root.add(mesh, hose.mesh, wet.mesh, foam.mesh);
  // The flower, fountain and buoys follow the pedals in this batch. Once they
  // have sunk, skip them altogether instead of drawing zero-area triangles.
  const parts = g.getAttribute("aStuff"), indices = g.getIndex()!;
  const pumps = indices.array.findIndex(i => parts.getZ(i) >= FOOT);
  const down = [0, 0], work = [0, 0], air = [0, 0], end = new Vector3(FOUNTAIN.x, 0.3, FOUNTAIN.z); let swell = 0, show = 1;
  return {
    root, dispose() { g.dispose(); m.dispose(); for (const x of [hose.mesh, wet.mesh, foam.mesh]) { x.geometry.dispose(); (x.material as ShaderMaterial).dispose(); } },
    frame(dt, state, _events, time) {
      const b = state.boss?.id === "splash" ? state.boss : null, all = b ? b.parts : state.idea?.parts, f = b ? undefined : all?.[2], ease = (r: number) => 1 - Math.exp(-dt * r); foam.clear();
      const to = b && NEAR.has(b.act) ? [b.pos[0], b.size * 0.75, b.pos[2]] : [FOUNTAIN.x, 0.2, FOUNTAIN.z]; end.x += (to[0] - end.x) * ease(7); end.y += (to[1] - end.y) * ease(7); end.z += (to[2] - end.z) * ease(7);
      for (const i of [0, 1]) {
        const p = all?.[i], x = p?.pos[0] ?? (i ? 4.7 : -4.7), z = p?.pos[2] ?? 3.4, on = p?.act === "on"; work[i] += ((on ? 1 : 0) - work[i]) * ease(on ? 14 : 7); if (on) air[i] = (air[i] + dt * 1.5) % 1000;
        // Free it stands high. Under somebody it goes down and up a little, once in 0.6 seconds.
        const beat = 0.5 + 0.5 * Math.sin(time * 10.5 + i * 1.6), h = on ? 0.03 + 0.10 * beat : 0.34 + 0.02 * Math.sin(time * 2 + i), rock = 0.03 * Math.sin(time * 1.4 + i * 2); down[i] += (h - down[i]) * ease(20);
        part[FLOAT + i].copy(spot(x, 0.02 + rock * 0.4, z, 0, [1 + 0.05 * work[i] * beat, 1, 1 + 0.05 * work[i] * beat], rock, 0)); part[BELLOWS + i].copy(part[FLOAT + i]).multiply(spot(0, 0.06, 0, 0, [1 + 0.1 * work[i], down[i], 1 + 0.1 * work[i]])); part[PEDAL + i].copy(part[FLOAT + i]).multiply(spot(0, 0.05 + down[i], 0));
        lit[PEDAL + i] = on ? 0.35 + 0.25 * beat : 0.10 + 0.10 * Math.sin(time * 4 + i); const l = Math.hypot(end.x - x, end.z - z) || 1, stop = b ? 1.1 : 1.0; hose.a[i].set(x + ((end.x - x) / l) * 1.45, z + ((end.z - z) / l) * 1.45, work[i], air[i]); hose.b[i].set(end.x - ((end.x - x) / l) * stop, end.z - ((end.z - z) / l) * stop, end.y, 0); foam.put(x, z, 1.66, 1.66, 0, 1.66, 0.9);
      }
      // The fountain sinks when the boss comes.
      show += ((b ? 0 : 1) - show) * ease(5); const act = f?.act ?? "still", near = act === "rise" ? Math.min(1, f!.t / 0.7) : act === "spray" ? 1 : act === "fill" ? Math.max(0, 1 - f!.t / 0.5) : 0; swell += (near - swell) * ease(9); const shake = act === "rise" ? Math.sin(time * 40) * 0.03 * near : 0, r = state.idea?.x.r ?? FOUNTAIN.one, y = -1.2 * (1 - show);
      g.setDrawRange(0, show < .02 ? pumps : indices.count);
      if (show < 0.02) { part[FOOT].copy(GONE); part[FLOWER].copy(GONE); } else { part[FOOT].copy(spot(FOUNTAIN.x + shake, y, FOUNTAIN.z, 0, 1 + 0.12 * swell)); part[FLOWER].copy(spot(FOUNTAIN.x - shake, y + 0.05 * swell, FOUNTAIN.z, time * 0.15, [1 + 0.25 * swell, 1 + 0.5 * swell, 1 + 0.25 * swell])); foam.put(FOUNTAIN.x, FOUNTAIN.z, 1.25, 1.25, 0, 1.25, show * 0.9); }
      const reach = (state.idea?.x.on ?? 0) > 1 ? FOUNTAIN.two : FOUNTAIN.one; for (let k = 0; k < BUOYS; k++) { if (show < 0.02) { part[BUOY + k].copy(GONE); continue; } const a = (k / BUOYS) * T, push = act === "spray" ? 0.25 : 0, q = FOUNTAIN.one + push, bob = 0.05 * Math.sin(time * 2.2 + k * 1.9); part[BUOY + k].copy(spot(FOUNTAIN.x + Math.sin(a) * q, y + bob, FOUNTAIN.z + Math.cos(a) * q, 0, 1, bob * 2, 0.1 * Math.sin(time * 1.7 + k))); }
      const wetNow = act === "spray" ? 1 : act === "fill" ? Math.max(0, 1 - f!.t / 0.45) : 0; wet.mesh.visible = wetNow > 0.01; if (wet.mesh.visible) { wet.now.set(Math.max(r, reach) * 0.96, r > 7 ? 5.2 : 3.6, wetNow, act === "spray" ? f!.t : 1); foam.put(FOUNTAIN.x, FOUNTAIN.z, Math.max(r, reach) * 0.96, Math.max(r, reach) * 0.96, 0, Math.max(r, reach) * 0.96, wetNow); }
      for (const s of spec.solids) { const o = s.shape; if (o.kind === "round") foam.put(s.pos[0], s.pos[2], o.r * (s.look === "ball" ? 0.62 : 0.94), o.r * (s.look === "ball" ? 0.62 : 0.94), 0, o.r * (s.look === "ball" ? 0.62 : 0.94), 0.8); else foam.put(s.pos[0], s.pos[2], o.w / 2, o.d / 2, s.turn, 0.4, 0.8); }
      if (b && b.pos[1] < 0.3 && !["carried", "flying", "jailed"].includes(b.act)) { const q = b.act === "flop" ? 2.0 : (1.35 + 0.35 * b.x.air) * b.size; foam.put(b.pos[0], b.pos[2], q, q, 0, q, 1); }
      for (const u of state.units) if (u.pos[1] < 0.25 && u.act !== "jailed" && u.act !== "carried" && Math.hypot(u.pos[0], u.pos[2]) < 22.4) { const q = u.act === "dizzy" ? 0.7 : 0.42; foam.put(u.pos[0], u.pos[2], q, q, 0, q, u.role === "cheerer" ? 0.4 : 0.75); }
      foam.done();
    },
  };
}
