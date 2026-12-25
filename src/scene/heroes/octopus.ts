/**
 * The octopus as a hero: "eight gloves". His head hangs on the pose of the cast, and his arms are moved here: eight hands, each with a place, a turn and a size.
 * His power: up to four gloves shoot out to four crooks at once (`state.powers`, acts `glove` and `home`), and the arms follow them.
 * Two draw calls: head with cap and cape, and the arms. Shapes: octopus/shapes.ts. Glass, crack and mask: octopus/skin.ts.
 */
import { Color, DynamicDrawUsage, Euler, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, Quaternion, Vector3 } from "three";
import type { GameState, PowerShot, Tier } from "../../contract.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { BONES } from "../bosses/octopus/shapes.ts";
import { armShape, BONE, bodyShape, EYE, NECK, SIZE } from "./octopus/shapes.ts";
import { skin, type HeroUniforms } from "./octopus/skin.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

const ARMS = 8, GLOVE = 0.66, clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** Where the arms grow and hang around him, from ahead to behind. The first four are on his left, the others mirror them. */
const ROUND = [0.42, 1.12, 1.78, 2.42].flatMap((a) => [a]).concat([-0.42, -1.12, -1.78, -2.42]);
/** The two pairs that grab and carry. */
const FRONT = [0, 4], SECOND = [1, 5];
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
type Hand = { at: Vector3; spin: Quaternion; size: number };
const hand = (): Hand => ({ at: new Vector3(), spin: new Quaternion(), size: GLOVE });
/** What his face does. `up` and `low`: where the edges of the lids are, above and below the middle of the eye. */
const REST = { up: 0.98, low: 0.52, pupil: 0.52, dizzy: 0, brow: 0.16, roll: 0, yaw: 0, pitch: 0.02, smile: 0.8, cape: 0.10, flow: 0.25, lean: 0 };

function createPart(): HeroPart {
  const root = new Group(); root.name = "octopus hero"; let body: Mesh | null = null, arms: Mesh | null = null, own: HeroUniforms, act = "", bad = 0, since = 9, blink = 2;
  const bones = Array.from({ length: BONES }, () => new Matrix4()), attr: Record<string, InstancedBufferAttribute> = {}, hands = Array.from({ length: ARMS }, hand), want = Array.from({ length: ARMS }, hand), face = { ...REST }, goal = { ...REST };
  const v = new Vector3(), w = new Vector3(), one = new Vector3(), e = new Euler(), q = new Quaternion(), m4 = new Matrix4(), head = new Matrix4(), place = new Matrix4(), inverse = new Matrix4();
  const aim = (i: number, x: number, y: number, z: number, rx: number, ry: number, rz = 0, size = GLOVE) => { const h = want[i]; h.at.set(x, y, z); h.spin.setFromEuler(e.set(rx, ry, rz, "YXZ")); h.size = size; };
  /** A hand on the ring around him. bend: 0 the fingers point up, a quarter turn outward, a half turn down. */
  const ring = (i: number, r: number, y: number, bend: number, size = GLOVE) => aim(i, Math.sin(ROUND[i]) * r, y, Math.cos(ROUND[i]) * r, bend, ROUND[i], 0, size);
  /** The same for a pair, mirrored. */
  const pair = (two: number[], x: number, y: number, z: number, rx: number, ry: number, rz: number, size = GLOVE) => two.forEach((i, n) => aim(i, n ? -x : x, y, z, rx, n ? -ry : ry, n ? -rz : rz, size));

  function pose(m: Moment, s: GameState): void {
    const beat = m.tick, odd = beat % 2 ? 1 : -1, fast = clamp(m.ahead / 7, -0.4, 1), g = Object.assign(goal, REST);
    // At rest the arms hang around him like a skirt and bob one after the other. In flight they trail behind him and beat like those of a jellyfish.
    for (let i = 0; i < ARMS; i++) {
      const wave = Math.sin(beat * 0.55 + (i % 4) * 1.2), beatOut = Math.max(0, fast) * 0.26 * Math.sin(beat * 1.05 + (i % 4) * 0.5), r = 1.50 + beatOut; ring(i, r, 0.62 + 0.10 * wave, 2.30 + 0.12 * wave);
      const h = want[i]; h.at.z -= fast * (1.0 + 0.25 * (i % 4 < 2 ? 1 : 0)); h.at.y += Math.abs(fast) * 0.34; h.at.x -= clamp(m.aside * 0.09, -0.6, 0.6); if (fast > 0.2) h.spin.slerp(q.setFromEuler(e.set(1.95 + 0.2 * wave, Math.PI - ROUND[i] * 0.35 * (Math.abs(ROUND[i]) > 1.5 ? 0.4 : 1), 0, "YXZ")), 0.75 * fast);
    }
    g.cape = 0.10 + 0.62 * Math.max(0, fast) + 0.03 * odd; g.flow = 0.25 + 0.75 * Math.max(0, fast); if (fast > 0.3) { g.smile = 1.1; g.low = 0.46; }
    // The eye goes to the one whom he would hit, or straight ahead.
    const to = s.units.find((u) => u.id === s.target); if (to && m.unit.id === s.active) { v.fromArray(to.pos).applyMatrix4(inverse); if (v.z > -1) g.yaw = clamp(Math.atan2(v.x, Math.max(0.5, v.z)) * 0.7, -0.62, 0.62); } else g.yaw = 0.16 * Math.sin(beat * 0.11);
    switch (m.act) {
      case "kick": {
        // The first picture is the hit. The gloves of the power are placed by `reach`, and the others spread for balance.
        const back = clamp((m.t - 0.12) / 0.2, 0, 1); for (let i = 0; i < ARMS; i++) ring(i, 1.9 - 0.4 * back, 1.45 - 0.7 * back, 1.45 + 0.7 * back); if (!m.shot) pair(FRONT, 0.42, 1.5 - 0.5 * back, 3.0 - 1.4 * back, 1.35, 0, 0, 1.05);
        Object.assign(g, { up: 1.02, low: 0.72, pupil: 0.40, brow: -0.06, smile: 1.45, cape: 0.5 }); break;
      }
      case "grab": pair(FRONT, 0.55, 0.8, 1.9, 1.8, 0.2, 0, 0.8); pair(SECOND, 1.05, 0.9, 1.4, 1.8, 0.4, 0, 0.8); g.low = 0.6; g.pitch = 0.4; break;
      case "carry": case "catchAndSlam": /* At the head and the feet of whom he carries. */ pair(FRONT, 1.62, 3.75 + 0.05 * odd, 0.05, 0, 0, 0.35, 0.8); g.smile = 1.2; g.pitch = -0.14; break;
      case "spin": pair(FRONT, 0.30, 3.05, 1.75, 0.7, 0.3, 0.2, 0.8); pair(SECOND, 0.42, 2.65, 1.65, 0.9, 0.5, 0.2, 0.8); for (const i of [2, 3, 6, 7]) ring(i, 2.0, 1.0 + 0.1 * odd, 1.7); Object.assign(g, { up: 1.05, low: 0.5, smile: 1.5, cape: 0.8, flow: 1 }); break;
      case "toss": pair(FRONT, 0.6, 2.5, 2.4, 1.1, 0, -0.2, 0.9); pair(SECOND, 1.2, 2.2, 2.0, 1.2, 0.3, -0.2, 0.9); Object.assign(g, { up: 1.0, smile: 1.5, cape: 0.4 }); break;
      case "swapIn": for (let i = 0; i < ARMS; i++) ring(i, 2.0, 1.9, 1.0); Object.assign(g, { up: 1.05, smile: 1.4, cape: 0.6 }); break;
      case "cheer": for (let i = 0; i < ARMS; i++) { const high = (beat >> 1) % 2 === (i % 4) % 2; const left = i < 4 ? 1 : -1; if (i % 4 < 2) aim(i, left * (i % 4 ? 2.0 : 1.35), (i % 4 ? 2.7 : 3.6) + (high ? 0.4 : -0.3), 0.2, 0.1, 0, -left * (i % 4 ? 0.75 : 0.25), 0.78); else ring(i, 1.8, 1.0 + (high ? 0.4 : 0), 1.6); } Object.assign(g, { up: 0.86, low: 0.34, pupil: 0.6, brow: 0.3, smile: 1.5 + 0.1 * odd }); break;
      case "squashed": for (let i = 0; i < ARMS; i++) ring(i, 2.0, 0.3, Math.PI / 2); g.dizzy = 1; g.up = 0.9; g.smile = -0.6; break;
      case "turned": {
        // He plays for the bad guys: all front gloves are claws beside his head, never before the mask, and one lid hangs.
        const wind = m.unit.dur > 0 && m.t < m.unit.dur; for (const [n, i] of [...FRONT, ...SECOND].entries()) { const left = n % 2 ? -1 : 1, far = n < 2 ? 1 : 1.3; aim(i, left * far * 1.85, (wind ? 3.3 : 2.1) - 0.8 * (n >> 1) + 0.12 * odd * left, wind ? 0.2 : 0.6, wind ? 0.1 : 0.9, left * 0.2, -left * 0.3, 0.76); }
        Object.assign(g, { up: 0.26, low: 0.46, pupil: 0.34, brow: -0.20, roll: 0.24, smile: 0.55 }); break;
      }
    }
    if (m.cracked && !m.masked) { g.brow = 0.25; g.roll = -0.22; g.smile = Math.min(g.smile, 0.35); g.low = 0.6; }
    if (blink < 0.1 && !g.dizzy) { g.up = 0.04; g.low = 0.06; }
  }
  const put = (i: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1) => bones[i].compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, "YXZ")), one.set(sx, sy, 1)).premultiply(head);
  function setHead(m: Moment): void {
    // The host counts in meters, the shapes in SIZE meters.
    const r = m.bone("head"); head.set(r[0], r[1], r[2], r[3] / SIZE, r[4], r[5], r[6], r[7] / SIZE, r[8], r[9], r[10], r[11] / SIZE, 0, 0, 0, 1).multiply(m4.makeTranslation(0, NECK, 0)); const f = face;
    bones[BONE.head].copy(head); put(BONE.eye, 0, EYE.y, EYE.z, f.pitch, f.yaw); put(BONE.upper, 0, EYE.y, EYE.z, -f.up, 0, f.roll * 0.7); put(BONE.lower, 0, EYE.y, EYE.z, f.low, 0, 0);
    const lift = Math.max(f.up, 0.42) + 0.16; put(BONE.brow, 0, EYE.y + Math.sin(lift) * EYE.r * 1.12 + 0.10 + f.brow * 0.5, EYE.z + Math.cos(lift) * EYE.r * 1.14, -0.35, 0, f.roll); put(BONE.cap, 0, 2.17 + Math.max(0, f.brow) * 0.2, -0.16, -0.14, 0, -0.10); put(BONE.mouth, 0, 0.56, 0, 0, 0, 0, 0.75 + 0.2 * Math.min(1.2, Math.abs(f.smile)), f.smile);
    put(BONE.cape, 0, 0.42, 0, f.cape, 0, f.lean); bones[BONE.cape].multiply(m4.makeTranslation(0, -0.42, 0));
    own.uPupil.value = f.pupil; own.uDizzy.value = f.dizzy; own.uFlow.value = f.flow; own.uTurn.value = m.tick * -0.046;
  }
  /** The gloves of his power are where the rules have them. Each takes the arm that is nearest to its direction. */
  function reach(shots: readonly PowerShot[]): void {
    let used = 0; for (const s of shots) {
      v.fromArray(s.pos).applyMatrix4(inverse); const a = Math.atan2(v.x, v.z); let best = -1, near = 9; for (let i = 0; i < ARMS; i++) { const d = Math.abs(Math.atan2(Math.sin(a - ROUND[i]), Math.cos(a - ROUND[i]))); if (!(used & (1 << i)) && d < near) { near = d; best = i; } } if (best < 0) return;
      used |= 1 << best; const h = hands[best], out = clamp(Math.hypot(v.x, v.z) / 3, 0, 1); h.at.set(v.x, Math.max(v.y, 0.9), v.z); h.spin.setFromEuler(e.set(1.35, a, 0, "YXZ")); h.size = GLOVE + 1.0 * out;
    }
  }
  /** Arms: from the rim of the head outward, and into the wrists from behind the fingers. */
  function setArms(): void {
    for (let i = 0; i < ARMS; i++) {
      const h = hands[i], a = ROUND[i]; w.set(Math.sin(a) * 0.78, 0.0, Math.cos(a) * 0.72).applyMatrix4(head); attr.aA.setXYZ(i, w.x, w.y, w.z); const ax = w.x, ay = w.y, az = w.z;
      v.set(0, -0.04, 0).applyQuaternion(h.spin).multiplyScalar(h.size).add(h.at); attr.aE.setXYZ(i, v.x, v.y, v.z); const ex = v.x, ey = v.y, ez = v.z, long = Math.hypot(ex - ax, ey - ay, ez - az), far = Math.min(2.2, 0.15 + 0.38 * long); v.set(0, -1, 0).applyQuaternion(h.spin);
      attr.aB.setXYZ(i, ax + Math.sin(a) * 0.3 * Math.min(1.6, long), ay - 0.12 * long + (ey > ay ? 0.28 * (ey - ay) : 0), az + Math.cos(a) * 0.3 * Math.min(1.6, long)); attr.aD.setXYZ(i, ex + v.x * far, Math.max(0.2, ey + v.y * far), ez + v.z * far); v.set(0.35, 0.05, 1).normalize().multiplyScalar(h.size); attr.aRef.setXYZ(i, v.x, v.y, v.z); attr.aHand.setXYZW(i, h.spin.x, h.spin.y, h.spin.z, h.spin.w);
    }
    for (const a of Object.values(attr)) a.needsUpdate = true;
  }
  return {
    root,
    async prepare(tier: Tier) {
      const low = tier === "low", b = bodyShape(low), a = armShape(low); act = ""; bad = 0; Object.assign(face, REST);
      own = { uGlove: { value: new Color("#1f52f2") }, uLamp: { value: new Vector3() }, uInside: { value: 1.05 }, uRing: { value: 0 }, uPupil: { value: 0.5 }, uDizzy: { value: 0 }, uTurn: { value: 0 }, uGlue: { value: 0 }, uCandy: { value: 0 }, uFlow: { value: 0.3 }, uBad: { value: 0 }, uCrack: { value: 0 } };
      body = new Mesh(b.geometry(), skin(false, own, { uBone: { value: bones } })); const g = new InstancedBufferGeometry(), flat = a.geometry(); g.index = flat.index; for (const k in flat.attributes) g.setAttribute(k, flat.attributes[k]);
      for (const [k, n] of [["aA", 3], ["aB", 3], ["aD", 3], ["aE", 3], ["aRef", 3], ["aHand", 4]] as const) { attr[k] = new InstancedBufferAttribute(new Float32Array(ARMS * n), n).setUsage(DynamicDrawUsage); g.setAttribute(k, attr[k]); } g.instanceCount = ARMS; arms = new Mesh(g, skin(true, own));
      for (const o of [body, arms]) { o.frustumCulled = false; o.matrixAutoUpdate = false; root.add(o); }
    },
    frame(m, shots, state, dt) {
      if (!body || !arms) return; body.visible = arms.visible = m !== null; if (!m) { act = ""; return; }
      const r = m.place, fresh = m.act !== act, first = act === ""; act = m.act; since = fresh ? 0 : since + dt; blink = blink < 0 ? 1.8 + ((m.time * 7.3) % 1) * 3 : blink - dt;
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).scale(one.setScalar(SIZE)); inverse.copy(place).invert(); for (const o of [body, arms]) { o.matrix.copy(place); o.matrixWorldNeedsUpdate = true; }
      if (m.fresh || fresh) {
        pose(m, state); const k = first || (fresh && SNAP.has(act)) ? 1 : 0.55; for (const n in goal) { const key = n as keyof typeof goal; face[key] += (goal[key] - face[key]) * (key === "dizzy" ? 1 : k); }
        hands.forEach((h, i) => { h.at.lerp(want[i].at, k); h.spin.slerp(want[i].spin, k); h.size += (want[i].size - h.size) * k; }); setHead(m);
      }
      if (shots.length) reach(shots); if (m.fresh || fresh || shots.length) setArms();
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 3.2 : 4.3) * SIZE; m.hand[2] = spins ? 1.9 * SIZE : 0; }
      bad = clamp(bad + (m.masked ? dt : -dt) / 0.4, 0, 1); own.uBad.value = bad; own.uCrack.value = m.cracked ? 1 : 0; (own.uLamp.value as Vector3).set(0, 1.35, 0).applyMatrix4(head).applyMatrix4(place);
    },
    clear() { for (const o of [body, arms]) if (o) { o.geometry.dispose(); (o.material as { dispose(): void }).dispose(); } root.clear(); body = arms = null; },
  };
}

const VIOLET = { main: "#7b3be0", second: "#24104e", third: "#1f52f2", trim: "#fff3d6", cape: "#0fae7c", white: "#ffffff" };
export const hero: HeroFile = {
  id: "octopus", body: { tall: 1.5, top: 1.6, thick: 0.3, wide: 0.62, stride: 1, swing: 0, bob: 0, moves: PAL }, colors: paint(VIOLET), turned: paint(VIOLET, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, NECK * SIZE, 0], parent: -1 }, { name: "head", pos: [0, NECK * SIZE + 0.02, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.3 : 0.3, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.4, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.25, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.1, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
