/**
 * Zap: a cheeky lightning kite in sneakers. His figure, his light and his bones are in ../zap, because the hero shares them. His acts and numbers are described in sim/bosses/zap.ts.
 * He shines as long as he has light (x.dim 0), and is a small dull kite when all bulbs burn (x.dim 1). Draw calls: he, his halo, the lightning, and a small cloud while he strikes.
 */
import { Group, Mesh, ShaderMaterial, Vector3 } from "three";
import type { Boss, GameEvent, GameState, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { SHADE, look } from "../kit.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { Sewing } from "../worlds/felt/shape.ts";
import { createBolts, type Bolts } from "../zap/bolts.ts";
import { BONE, drawZap, MIDDLE } from "../zap/figure.ts";
import { calm, createRig, type Pose, toward } from "../zap/rig.ts";
import { createHalo, zapMaterial, zapUniforms } from "../zap/spark.ts";

const STEP = 1 / 60, HELD = 1 / 12, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** Goes to 1, a little too far, and back. */
const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(9 * k) * (1 - k); };
/** In jail: how far behind the door, beside its middle, how high, how large. */
const JAIL = { in: 1.3, side: -0.9, up: 0.42, size: 0.62 };
const TALL = 2.1, SMALL = 0.5, /** Here comes the lightning from, and the small cloud hangs. */ SKY = 4.8;
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["hurt", "ouch", "laugh", "carried", "flying"]);
bossSize.zap = { shade: 0.95, high: 2.75, wide: 0.8 };
/** The show: he tags the partner, and she lights the bulb on the right. */
export const view: BossView = { stage: { at: [5, 1.9, -3.2], headings: [-0.12, 0.1, -0.35, 0.35], keep: [[0, 0, -7], [3.6, 0, -4.4], [8.4, 0, -0.6]], climb: 0.14, fit: [16.5, 7], go: 1.3, back: 1.1, until: 5.8 } };

function cloud(): { mesh: Mesh; set(x: number, y: number, z: number, size: number, hot: number): void; dispose(): void } {
  const on = new Sewing(), at = { value: [0, -50, 0, 0] as [number, number, number, number] }, hot = { value: 0 }; for (const [x, y, z, r] of [[0, 0.1, 0, 0.95], [0.85, -0.05, 0.1, 0.68], [-0.85, -0.05, 0.05, 0.72], [0.3, 0.45, -0.1, 0.7], [-0.4, 0.36, 0.1, 0.62], [1.4, -0.16, 0, 0.42], [-1.42, -0.18, 0, 0.42]]) on.surface(12, 8, (u, v) => { const a = u * 6.2832, b = v * Math.PI; return { p: [x + Math.sin(a) * Math.sin(b) * r, Math.max(-0.42, y + Math.cos(b) * r * 0.85), z + Math.cos(a) * Math.sin(b) * r * 0.9], m: [0, 0] }; }, { is: 0, dye: [1, 1, 1] }, [x, y, z]);
  const g = on.done(), m = new ShaderMaterial({ name: "small storm cloud", uniforms: { ...look, uAt: at, uHot: hot }, vertexShader: "uniform vec4 uAt; varying vec3 vW, vN; varying float vY; void main() { vec3 p = position * uAt.w; vY = position.y; vW = p + uAt.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\nuniform float uHot; varying vec3 vW, vN; varying float vY;
    void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW); vec3 c = mix(vec3(.10, .075, .24), vec3(.30, .27, .56), smoothstep(-.4, .8, vY)) * shadeLight(vW, n) + uRimColor * pow(1. - max(dot(n, v), 0.), 3.) * .25 + vec3(.15, .85, 1.35) * uHot * (.04 + .8 * smoothstep(.1, -.45, vY)); shadeNear(vW); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "small storm cloud"; mesh.frustumCulled = false;
  return { mesh, set(x, y, z, size, k) { at.value = [x, y, z, size]; hot.value = k; mesh.visible = size > 0.01; }, dispose() { g.dispose(); m.dispose(); } };
}

/** What he does with his body. speed in his own meters a second, steps the way that he has run. */
function want(b: Boss, time: number, tick: number, steps: number, speed: number): Pose {
  const o = calm(), t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = tick % 2 ? 1 : -1; if (tick % 37 < 2) o.lids = [0.95, 0.95];
  // The less light, the softer the forks.
  o.forks = 1 - 0.45 * (b.x.dim ?? 0);
  /** Bouncing on the spot, as somebody who cannot stand still. */
  const bounce = (f: number, high: number) => { const h = Math.abs(sin(time * f)); o.up = high * h; o.tall = 0.94 + 0.12 * h; for (const p of o.feet) p[1] = Math.max(0, high * h - 0.05); };
  const run = (go: number) => { const a = steps * 2.1; for (const i of [0, 1]) { const p = a + i * Math.PI; o.feet[i][2] = -Math.cos(p) * 0.52 * go; o.feet[i][1] = Math.max(0, sin(p)) * 0.42 * go; o.toes[i] = (sin(p) > 0 ? -0.7 : 0.25) * go; } o.up = 0.13 * Math.abs(sin(a)) * go; o.lean = 0.24 * go; o.tip = 0.06 * sin(a) * go; };
  const limp = (h: number) => { o.forks = h; o.brows = [0.05, 0.05]; o.frown = [-0.42, -0.42]; o.mouth = [0.20, -0.9, 0.05, 0]; };
  const go = clamp(speed / 3);
  switch (b.act) {
    // He falls with his arms up, lands deep in his knees, and springs.
    case "enter": { const land = t - 0.6; if (land < 0) { o.hands = [[0.75, 2.2, 0.1], [-0.75, 2.2, 0.1]]; o.palm = [[0, 2.8], [0, -2.8]]; o.feet = [[0.25, 0.25, 0.2], [-0.25, 0.1, -0.1]]; o.toes = [-0.6, -0.6]; o.tall = 1.22; o.mouth = [0.34, 0.8, 0.42, 1]; o.hot = 1; } else { const s = Math.exp(-land * 5) * Math.cos(land * 15); o.tall = 1 - 0.36 * s; o.hands = [[1.15, 0.9 + 0.7 * soft(land / 0.5), 0.2], [-1.15, 0.9 + 0.7 * soft(land / 0.5), 0.2]]; o.palm = [[0, 1.3], [0, -1.3]]; o.mouth = [0.40, 0.95, 0.36, 1]; o.brows = [0.08, 0.02]; o.frown = [0.1, 0.1]; o.hot = 1 - soft(land); } break; }
    case "still": bounce(6.2, 0.16); o.hands = [[0.96, 1.12 + 0.1 * odd, 0.42], [-0.96, 1.12 - 0.1 * odd, 0.42]]; o.palm = [[-0.9, 0.5], [-0.9, -0.5]]; break;
    // A sprinter at the start: one foot paws the ground, he rubs his gloves and looks at whom he will catch.
    case "ready": {
      const p = t * 9; o.lean = 0.13 + .14 * k; o.tall = 1 - .12 * k; o.up = -.07 * k; o.tip = -.09;
      o.gaze = [.18, .27];
      o.feet = [[0.36, 0, 0.36], [-0.32, 0.10 * Math.max(0, sin(p)), -0.32 + 0.24 * Math.cos(p)]];
      o.toes = [0, -0.2]; const r = 0.07 * sin(t * 22);
      o.hands = [[0.42, 0.62 + r, 1.02], [.06, 0.62 - r, 1.06]]; o.palm = [[-1.4, 0.9], [-1.4, -0.9]];
      o.lids = [0.22, 0.22]; o.slant = 0.4; o.frown = [0.48, 0.33]; o.brows = [-.055, .018];
      o.mouth = [.41, 1, .235, 1]; o.hot = 0.5 * k;
      break;
    }
    // I have you! One hand reaches forward.
    case "tag": {
      run(Math.max(.3, go));
      const stride = Math.cos(steps * 2.1), reach = Math.min(1, t * 7);
      o.tip += .12; o.turn = -.16; o.lean += .045;
      o.hands = [[1.0, .99 + .17 * stride, -.42 * stride], [-.76 + .14 * reach, 1.16, .72 + .56 * reach]];
      o.palm = [[-.1, .9], [-1.53, -.15]]; o.hot = .68;
      o.mouth = [.39, .93, .36, 1]; o.lids = [.02, .18]; o.slant = .17;
      o.frown = [.10, .34]; o.brows = [.064, -.035]; o.gaze = [-.1, .06];
      break;
    }
    // He holds his belly with one hand and points with the other.
    case "laugh": { const h = Math.abs(sin(t * 13)); o.up = 0.10 * h; o.lean = -0.20; o.tall = 0.95 + 0.09 * h; o.hands = [[0.42, 0.88, 0.88], [-0.72, 1.48, 1.12]]; o.palm = [[-0.9, 0.9], [-1.6, 0]]; o.lids = [0.46, 0.46]; o.slant = -0.12; o.brows = [0.10, 0.10]; o.frown = [-0.2, -0.2]; o.mouth = [0.42, 1, 0.52, 1]; o.hot = 0.4; break; }
    // Nah-nah: thumbs beside his head, fingers wide, and his tongue out.
    case "tease": {
      const s = sin(time * 7); if (go > 0.75) run(go * 0.8); else bounce(7, 0.2); o.tip += 0.16 * s;
      o.hands = [[0.92, 1.72 + 0.06 * s, 0.25], [-0.92, 1.72 - 0.06 * s, 0.25]];
      o.palm = [[0, 2.5 + 0.35 * odd], [0, -2.5 - 0.35 * odd]]; o.mouth = [0.32, 0.7, 0.20, 0];
      o.tongue = 1; o.lids = [.035, .45 + .52 * Math.max(0, -s)]; o.brows = [.07, -.068];
      o.frown = [-.13, .19];
      break;
    }
    // Hmpf. Arms crossed, a foot taps.
    case "pout": { const p = Math.max(0, sin(t * 16)); o.hands = [[-0.26, 1.02, 0.90], [0.26, 1.12, 0.84]]; o.palm = [[-0.4, -1.4], [-0.4, 1.4]]; o.toes = [0.42 * p, 0]; o.turn = 0.24; o.gaze = [-0.7, 0.2]; o.lids = [0.38, 0.38]; o.slant = 0.2; o.frown = [0.42, 0.42]; o.brows = [-0.06, -0.06]; o.mouth = [0.18, -0.9, 0.04, 0]; break; }
    // One arm goes up to his cloud and circles. When the ring closes, the arm comes down.
    case "strike": { const down = soft((t - (b.dur - 0.52)) / 0.12), a = t * 9; o.hands = [[1.05, 0.85, 0.1], [-0.62 + 0.16 * sin(a) * (1 - down), 2.42 - 1.35 * down, 0.12 + 0.16 * Math.cos(a) * (1 - down) + 1.0 * down]]; o.palm = [[0, 0.5], [-1.5 * down, -2.9 + 2.7 * down]]; o.lean = -0.10 + 0.40 * down; o.tall = 1.04 - 0.12 * down; o.hot = 0.8 * k * (1 - down); o.gaze = [0, 0.5 - 0.8 * down]; o.mouth = [0.30, 0.6, 0.18 + 0.3 * down, 1]; o.lids = [0.16, 0.16]; o.slant = 0.24; o.frown = [0.3, 0.3]; break; }
    // One bulb took a part of him. He looks down at himself.
    case "ouch": {
      const s = Math.exp(-t * 5); o.tall = 1 + 0.26 * s * Math.cos(t * 24);
      o.up = 0.26 * sin(clamp(t / 0.35) * Math.PI); o.tip = -.14;
      o.hands = [[1.06, 1.65 - .54 * k, .43], [-1.09, 1.11 + .36 * k, .6]];
      o.palm = [[-0.5, 1.6], [-0.5, -1.6]]; o.feet = [[.38, o.up * .8, .18], [-.37, o.up * .65, -.1]];
      o.toes = [.42, -.22]; o.lids = [0, 0]; o.pupil = 0.26; o.gaze = [0, -0.6]; o.brows = [0.13, 0.13];
      o.frown = [-0.4, -0.4]; o.mouth = [0.17, 0.2, 0.24, 0];
      break;
    }
    // Empty. He sways on soft knees and holds out his gloves: nothing comes out. Kick here.
    case "empty": { const s = sin(t * 2.9), shake = t % 1.6 < 0.5 ? 0.09 * odd : 0; limp(0); o.tip = 0.13 * s; o.lean = 0.10 + 0.04 * sin(t * 4.3); o.tall = 0.93 + 0.04 * sin(t * 5.8); o.hands = [[0.62, 0.72 + shake, 0.72], [-0.62, 0.72 - shake, 0.72]]; o.palm = [[-1.9, 0.3], [-1.9, -0.3]]; o.lids = [0.26, 0.26]; o.slant = -0.22; o.pupil = 0.46; o.gaze = [0.35 * s, -0.5]; o.knees = 0.2; break; }
    case "hurt": { const s = Math.exp(-t * 4); o.forks = 0.3; o.tall = 1 - 0.34 * s * Math.cos(t * 22); o.lean = -0.5 * s; o.up = 0.34 * sin(clamp(t / 0.45) * Math.PI); o.hands = [[1.2, 1.6, 0.3], [-1.2, 1.5, 0.3]]; o.palm = [[0, 1.9], [0, -1.9]]; o.feet = [[0.42, o.up, 0.3], [-0.42, o.up * 0.7, 0.2]]; o.toes = [0.5, 0.3]; o.lids = t < 0.2 ? [0.96, 0.96] : [0, 0]; o.pupil = 0.24; o.brows = [0.12, 0.12]; o.frown = [-0.4, -0.4]; o.mouth = [0.24, -0.2, 0.34, 0]; break; }
    // He opens his mouth wide and drinks the light of the bulbs. His forks rise again.
    case "refill": { const g = soft((k - 0.15) / 0.6); o.forks = g; o.tall = 1 + 0.10 * sin(t * 20) * g * (1 - k) + 0.08 * g; o.lean = -0.18; o.hands = [[1.12, 1.35 + 0.5 * g, 0.35], [-1.12, 1.35 + 0.5 * g, 0.35]]; o.palm = [[-0.3, 1.9], [-0.3, -1.9]]; o.mouth = [0.24, 0.1, 0.50 * sin(clamp(k * 1.15) * Math.PI), 0]; o.lids = [0.12, 0.12]; o.gaze = [0, 0.4]; o.brows = [0.08, 0.08]; o.hot = g; break; }
    case "dizzy": limp(0); o.dizzy = 1; o.tip = 0.17 * sin(time * 2.1); o.lean = 0.08 * sin(time * 1.5); o.up = -0.07; o.tall = 0.9; o.hands = [[0.86, 0.55, 0.3], [-0.86, 0.55, 0.3]]; o.mouth = [0.22, -0.5, 0.12 + 0.05 * sin(time * 3), 0]; o.tongue = 0.8; o.feet = [[0.40, 0, 0.12], [-0.40, 0, 0.02]]; o.knees = 0.26; break;
    case "carried": case "flying": limp(0.2); o.dizzy = 1; o.hands = [[1.1, 1.75 + 0.18 * odd, 0.1], [-1.1, 1.75 - 0.18 * odd, 0.1]]; o.palm = [[0, 2.4], [0, -2.4]]; o.feet = [[0.36, 0.12 + 0.14 * odd, 0.15], [-0.36, 0.12 - 0.14 * odd, 0.05]]; o.mouth = [0.24, -0.2, 0.32, 0]; break;
    // Behind the bars he looks out with big eyes.
    case "jailed": { limp(0.12); const s = sin(time * 1.3); o.hands = [[0.42, 1.12, 0.84], [-0.42, 1.12, 0.84]]; o.palm = [[-2.4, 0.2], [-2.4, -0.2]]; o.pupil = 0.50; o.gaze = [0.35 * s, 0.35]; o.tip = 0.04 * s; o.slant = -0.2; o.lids = [0.1, 0.1]; break; }
    case "sorry": limp(0.4); o.hands = [[0.14, 0.88, 0.94], [-0.14, 0.88, 0.94]]; o.palm = [[-1.2, 0.6], [-1.2, -0.6]]; o.pupil = 0.52; o.gaze = [0.1, 0.45]; o.lean = 0.12; o.slant = -0.25; o.lids = [0.08, 0.08]; o.toes = [0.18 * sin(time * 2), 0]; break;
  }
  return o;
}

export function createZap(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "zap"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him);
  const contact = new Vector3(), target = new Vector3();
  const own = zapUniforms(), pose = createRig(own), now = calm(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], p1: V3 = [0, 0, 0], p2: V3 = [0, 0, 0], mark: V3 = [0, 0, 0];
  let body: Mesh | null = null, halo: ReturnType<typeof createHalo> | null = null, storm: ReturnType<typeof cloud> | null = null, bolts: Bolts | null = null, jail: WorldSpec["jail"], act = "", yaw = 0, liftedYaw = 0, spun = 0, beat = -1, last = 0, steps = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, struck = 9;
  const from = (a: number, b: number, c: number) => { p1[0] = a; p1[1] = b; p1[2] = c; }, to = (a: number, b: number, c: number) => { p2[0] = a; p2[1] = b; p2[2] = c; };
  const rootPoint = (out: V3, side: number, x: number, y: number, z: number) =>
    contact.set(side * x, y, z).applyMatrix4(own.uBone.value[BONE.body]).applyMatrix4(him.matrix).toArray(out);
  function lightning(b: Boss, state: GameState, events: GameEvent[], dt: number, time: number, px: number, py: number, pz: number, size: number, power: number): void {
    if (!bolts || !storm) return; const mid = py + (MIDDLE + now.up) * size;
    for (const e of events) if (e.type === "boss" && e.what === "bolt") { struck = 0; mark[0] = e.pos[0]; mark[2] = e.pos[2]; }
    struck += dt; const w = b.act === "strike" ? state.warnings.find((v) => v.id === b.x.m0) : undefined; if (w) { mark[0] = w.pos[0]; mark[2] = w.pos[2]; }
    const k = w ? clamp(w.t / w.dur) : 1, there = w ? spring(w.t / 0.4) : b.act === "strike" ? 1 - soft((struck - 0.25) / 0.25) : 0; storm.set(mark[0], SKY + 0.08 * sin(time * 4), mark[2], there * 0.98, w ? 0.15 + 0.5 * k * k : Math.max(0, 1 - struck * 3));
    if (w) for (let i = 0; i < 2; i++) { const a = i * 3.1 + Math.floor(time * 6 + i * 0.5) * 2.1; from(mark[0] + Math.cos(a) * 0.6, SKY - 0.35, mark[2] + sin(a) * 0.4); to(p1[0] + sin(a) * 0.5, SKY - 0.7 - 1.1 * k, p1[2]); bolts.add(p1, p2, 0.10 + 0.08 * k, 0.4 + 0.4 * k, 0.24, 0, i); }
    if (struck < 0.42) { const g = soft(struck / 0.05) * (1 - soft((struck - 0.14) / 0.28)); from(mark[0], SKY - 0.3, mark[2]); to(mark[0], 0.05, mark[2]); bolts.add(p1, p2, 0.62, g, 0.13, 0, 1); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.4; p1[1] = 0.12; to(mark[0] + Math.cos(a) * 2.4, 0.12, mark[2] + sin(a) * 2.4); bolts.add(p1, p2, 0.24, g * 0.8, 0.16, 0, i + 3); } }
    // He comes as a bolt out of the clouds.
    if (b.act === "enter" && b.t < 0.95) { const g = b.t < 0.6 ? soft(b.t / 0.15) : 1 - soft((b.t - 0.6) / 0.35); from(px - 1.5, 17, pz - 1); to(px, mid + 0.6 * size, pz); bolts.add(p1, p2, 0.85, g * 0.9, 0.10, 0, 2); }
    // Put the little discharges on the forks. They follow his lean and
    // squash, and they cannot jump between the camera and his expression.
    const many = Math.round(4 * power);
    for (let i = 0; i < many; i++) {
      const s = i % 2 ? -1 : 1, a = Math.floor(time * 6 + i * .37) * 1.7 + i * 2.5;
      const low = i >= 2, height = low ? -.30 : .54;
      rootPoint(p1, s, 1.02, height, -.14);
      rootPoint(p2, s, 1.24 + sin(a) * .16, height + (low ? -.30 : .43) + sin(a * 2) * .14, -.22);
      bolts.add(p1, p2, .086 * size, .75 * power, .25, 0, 9 + i);
    }
    // A quick pulse travels from his outstretched hand to the new carrier.
    // It starts on the tag, never while he is chasing or warning of a strike.
    const carrierId = state.spark?.unit;
    const carrier = b.act === "laugh" && b.t < .42 && carrierId != null
      ? state.units.find((u) => u.id === carrierId) : null;
    if (carrier) {
      contact.set(0, -.22, 0).applyMatrix4(own.uBone.value[BONE.handR]).applyMatrix4(him.matrix).toArray(p1);
      to(carrier.pos[0], carrier.pos[1] + 1, carrier.pos[2]);
      const t = b.t / .42, amount = 1 - soft((t - .45) / .55);
      bolts.add(p1, p2, .2, amount, .11, 0, 17);
      contact.fromArray(p1).lerp(target.fromArray(p2), soft(t)).toArray(p1);
      bolts.add(p1, p2, .12, .7 * amount, .28, 1, 18);
    }
    // Empty: now and then one tiny spark, and nothing more.
    if (b.act === "empty" && b.t % 1.6 < 0.3) { from(px, mid + 0.7 * size, pz); to(px + 0.3, p1[1] + 0.4, pz + 0.1); bolts.add(p1, p2, 0.07, 0.8, 0.25, 0, 7); }
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; struck = 9; if (body) return; const low = tier === "low"; body = new Mesh(drawZap(!low, false), zapMaterial(own, low, false)); body.frustumCulled = false; body.name = "zap"; him.add(body); halo = createHalo(); storm = cloud(); bolts = createBolts(24); root.add(halo.mesh, storm.mesh, bolts.mesh);
    },
    frame(dt, state, events, alpha, time) {
      const b = state.boss; if (!body || !halo || !storm || !bolts) return; const here = b?.id === "zap"; him.visible = halo.mesh.visible = here; if (!b || !here) { act = ""; storm.set(0, -50, 0, 0, 0); bolts.done(); return; }
      const run = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (run > 0) { dx = (b.pos[0] - x) / run; dy = (b.pos[1] - y) / run; dz = (b.pos[2] - z) / run; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; else steps += Math.hypot(dx, dz) * run; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh && b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act;
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-12 * dt)); spun = b.act === "flying" ? spun + 12 * dt : 0;
      const jailed = b.act === "jailed", size = jailed ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, pz = z - dz * rest, fall = b.act === "enter" ? 15 * (1 - clamp(b.t / 0.6)) : 0, py = y - dy * rest + fall, holder = b.act === "carried" ? holderOf(-1) : null, power = 1 - (b.x.dim ?? 0); bossSize.zap!.shade = b.act === "enter" ? 0.3 + 0.65 * soft(b.t / 0.6) : 0.95;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.5 * size, size, time);
      else if (b.act === "flying") { place(rows, px, py + TALL * size * 0.5, pz, yaw + spun, -spun * 0.7, 0, size, size, size); for (const i of [0, 4, 8]) rows[i + 3] -= rows[i + 1] * TALL * 0.5; }
      else if (jailed) { const n = jail, nx = sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py, pz, yaw, 0, 0, size, size, size);
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; own.uZap.value.x = power;
      const tick = Math.floor(time / HELD); if (tick !== beat || fresh) { beat = tick; toward(now, want(b, time, tick, steps / size, Math.hypot(dx, dz) * 60 / size), first || (fresh && SNAP.has(b.act)) ? 1 : 0.55); pose(now); }
      const off = !!holder || jailed || b.act === "flying" ? 0 : power; halo.set(r[3] + r[1] * MIDDLE, r[7] + r[5] * MIDDLE, r[11] + r[9] * MIDDLE, 2.5 * size, (0.55 + 0.35 * now.hot) * power); lightning(b, state, events, dt, time, px, py, pz, size, off); bolts.done();
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } for (const m of [halo, storm, bolts]) m?.dispose(); him.clear(); root.clear(); root.add(him); body = null; halo = storm = bolts = null; act = ""; },
  };
}
