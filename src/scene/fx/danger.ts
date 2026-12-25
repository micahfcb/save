/**
 * Two hits, and a hero plays for the bad guys. While all is well nothing shows. After the first hit a red "!" of clay floats at his head, large beside the played hero and small over the others.
 * At the hit a ring around him breaks into pieces, like the ring at his portrait. When the danger is over, the sign hops up, whirls and is gone.
 * The signs are one draw call. The pieces are sprinkles from bits.ts. All of it stands upright in the air, because red on the floor means an attack.
 */
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedMesh, Matrix4, type Material } from "three";
import type { GameEvent, GameState, Unit } from "../../contract.ts";
import { clay } from "../cast/clay.ts";
import { BODY, bodyOf } from "../cast/looks.ts";
import { place } from "../cast/skeleton.ts";
import type { Bits } from "./bits.ts";

const MOST = 6, /** Height of the sign in meters, over the played hero and over a friend. */ LARGE = 0.78, SMALL = 0.5, /** Seconds that the ring is whole, and that the sign needs to leave. */ WHOLE = 0.09, LEAVE = 0.45, /** So far left of the head of the played hero, in meters. Over his head it would hide what the boss before him is about to do. */ BESIDE = 0.72;
const RED = "#e0202c", EDGE = "#fff0d0", PIECES = 16;

/** A thick bar that gets narrow below, and a round dot: red, with a broad light edge, the same from both sides. 1 high, the middle at 0. */
function signShape(): BufferGeometry {
  const p: number[] = [], c: number[] = [], red = new Color(RED), edge = new Color(EDGE), rings: [number, number, Color][] = [[1, 0, edge], [0.96, 0.08, edge], [0.70, 0.10, edge], [0.68, 0.09, red], [0.36, 0.15, red], [0, 0.17, red]];
  const lump = (steps: number, line: (a: number) => [number, number], y: number, sharp: number) => {
    // Every ring is the outline, moved inward by the same width, so that the light edge is equally broad all around.
    const at = (r: number, i: number, side: number): [number, number, number] => { const a = (i / steps) * Math.PI * 2, [px, py] = line(a), inward = (1 - rings[r][0]) * sharp, l = Math.hypot(Math.sin(a), Math.cos(a)); const x = Math.sign(px) * Math.max(0, Math.abs(px) - inward * Math.abs(Math.sin(a) / l)), h = Math.abs(py) < inward ? 0 : py - Math.sign(py) * inward * Math.abs(Math.cos(a)); return rings[r][0] === 0 ? [0, py * 0.55, rings[r][1] * side] : [x, h, rings[r][1] * side]; };
    const tri = (color: Color, ...v: [number, number, number][]) => { for (const [x, h, z] of v) { p.push(x, h + y, z); c.push(color.r, color.g, color.b); } };
    for (const side of [1, -1]) for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < steps; i++) { const a = at(r, i, side), b = at(r, i + 1, side), d = at(r + 1, i, side), e = at(r + 1, i + 1, side); if (side > 0) { tri(rings[r][2], a, d, b); tri(rings[r][2], b, d, e); } else { tri(rings[r][2], a, b, d); tri(rings[r][2], b, e, d); } }
  };
  lump(14, (a) => { const y = Math.cos(a) * 0.36, k = (y + 0.36) / 0.72; return [Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6 * (0.125 + 0.10 * k), y]; }, 0.17, 0.2); lump(10, (a) => [Math.sin(a) * 0.155, Math.cos(a) * 0.145], -0.36, 0.155);
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("color", new BufferAttribute(new Float32Array(c), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.computeVertexNormals(); return g;
}

/** t: seconds since it came. out: seconds since the danger was over, below 0 before that. */
type Sign = { t: number; out: number };

export class Danger {
  readonly mesh: InstancedMesh; private bits: Bits; private signs = new Map<number, Sign>(); private hits: { id: number; t: number }[] = []; private rows = new Float32Array(12); private m = new Matrix4();
  constructor(bits: Bits) {
    this.bits = bits; const look = clay({ vertexColors: true, grain: "box", grainScale: 1.2, grainDepth: 0.3, gloss: 0.5, rim: 0.6, glow: "#1c0003" }); look.vertexColors = true;
    this.mesh = new InstancedMesh(signShape(), look, MOST); this.mesh.name = "danger"; this.mesh.instanceMatrix.setUsage(DynamicDrawUsage); this.mesh.frustumCulled = false;
    // One tiny copy below the ground, for the hidden frame before play.
    this.mesh.setMatrixAt(0, this.m.makeScale(0.001, 0.001, 0.001).setPosition(0, -9, 0)); this.mesh.count = 1;
  }
  private sign(x: number, y: number, z: number, yaw: number, lean: number, tip: number, size: number): void {
    if (this.mesh.count >= MOST || size < 0.01) return; const r = this.rows; place(r, x, y, z, yaw, lean, tip, size, size, size); this.m.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); this.mesh.setMatrixAt(this.mesh.count++, this.m);
  }
  /** Where piece i of the ring is, which stands upright and looks at the camera. */
  private ring(i: number, u: Unit, r: number, use: (x: number, y: number, z: number, a: number, dx: number, dy: number, dz: number) => void): void {
    const a = ((i + 0.5) / PIECES) * Math.PI * 2, aside = Math.sin(a), up = Math.cos(a), dx = Math.cos(this.bits.eye) * aside, dz = -Math.sin(this.bits.eye) * aside, front = 0.35; use(u.pos[0] + dx * r + Math.sin(this.bits.eye) * front, u.pos[1] + 0.8 + up * r, u.pos[2] + dz * r + Math.cos(this.bits.eye) * front, a, dx, up, dz);
  }

  frame(dt: number, s: GameState, events: GameEvent[], back: number, time: number): void {
    const { bits } = this, over = s.phase === "won" || s.phase === "lost"; this.mesh.count = 0;
    for (const e of events) if ((e.type === "squashed" || e.type === "turned") && !this.hits.some((h) => h.id === e.unit) && s.units.some((u) => u.id === e.unit && u.hearts !== undefined)) this.hits.push({ id: e.unit, t: 0 });
    this.hits = this.hits.filter((h) => {
      const u = s.units.find((v) => v.id === h.id); h.t += dt; if (!u) return false; const whole = h.t < WHOLE;
      for (let i = 0; i < PIECES; i++) this.ring(i, u, 1.02, (x, y, z, a, dx, dy, dz) => { const clay = i % 2 ? "cream" : "red"; if (whole) bits.put("rod", clay, x, y, z, bits.eye, 0, Math.PI / 2 - a, 0.34, 0.62, 0.34); else { const v = 2.6 + (i % 3) * 0.9; bits.toss({ shape: "rod", clay, size: 0.34, long: 1.7, life: 0.55, gravity: 9, spin: 9, drag: 1.2 }, x, y, z, dx * v, dy * v + 1.4, dz * v); } }); return whole;
    });
    for (const u of s.units) {
      if (u.hearts === undefined) continue; let g = this.signs.get(u.id); const danger = u.cracked === true && u.act !== "turned" && !over;
      if (!g) { if (!danger) continue; g = { t: -WHOLE, out: -1 }; this.signs.set(u.id, g); } else if (danger && g.out >= 0) { g.t = 0; g.out = -1; }
      // Whoever is turned loses the sign at once. Otherwise it leaves with a hop.
      if (!danger && g.out < 0) { if (u.act === "turned" || over) { this.signs.delete(u.id); continue; } g.out = 0; }
      g.t += dt; if (g.out >= 0) g.out += dt; if (g.out > LEAVE) { this.signs.delete(u.id); continue; } if (g.t < 0) continue;
      const main = u.id === s.active, tall = main ? LARGE : SMALL, aside = main ? BESIDE : 0, x = u.pos[0] - u.vel[0] * back - Math.cos(bits.eye) * aside, y = u.pos[1] - u.vel[1] * back + BODY[bodyOf(u)].tall + (main ? -0.38 : u.carries === undefined ? 0.16 : 1.0) + tall / 2, z = u.pos[2] - u.vel[2] * back + Math.sin(bits.eye) * aside, k = g.out < 0 ? 0 : g.out / LEAVE;
      const beat = time % 1.1, thump = Math.exp(-beat * 7), come = g.t < 0.12 ? (g.t / 0.12) * 1.35 : 1 + 0.35 * Math.exp(-(g.t - 0.12) * 12);
      if (k > 0 && k - dt / LEAVE <= 0) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; bits.toss({ shape: "chunk", clay: i % 2 ? "mint" : "cream", size: 0.16, life: 0.5, gravity: 5, spin: 6 }, x, y, z, Math.sin(a) * 1.8, 1.6 + (i % 2) * 0.8, Math.cos(a) * 1.8); }
      this.sign(x, y + 0.05 * Math.sin(time * 2.6 + u.id) + 0.55 * Math.sin(k * Math.PI * 0.6), z, bits.eye + k * 9, -bits.lift, 0.10 * Math.sin(time * 5.2 + u.id) * (1 - k), tall * come * (1 + 0.16 * thump) * (k < 0.3 ? 1 + k * 0.8 : 1.24 * (1 - (k - 0.3) / 0.7)));
    }
    this.mesh.visible = this.mesh.count > 0; if (this.mesh.visible) this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose(): void { this.signs.clear(); this.hits.length = 0; this.mesh.geometry.dispose(); (this.mesh.material as Material).dispose(); this.mesh.dispose(); }
}
