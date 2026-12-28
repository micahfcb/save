/** Everything of the trick that moves: the puddles with their shapes, the drop of paint over the hero who has it, the white-out that falls, and the shapes that fly when colour bursts. Two draw calls. */
import { CylinderGeometry, ExtrudeGeometry, Matrix4, Mesh, Shape, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Vector4 } from "three";
import type { GameEvent, GameState } from "../../../contract.ts";
import { ALWAYS, drawn, inkMaterial, WHITE, type Drawn } from "./ink.ts";
import { emblem, inside, PAINT } from "./shapes.ts";
import { PUDDLE } from "../../../worlds/coloringbook.ts";

/** Joints: puddles 0 to 3, the shapes over them 4 to 7, the mark of a hero 8 to 11, his ring 12 to 15, blobs of white-out 16 to 18. */
const PARTS = 19, LITTLE = 32;
const gone = new Matrix4().makeScale(1e-5, 1e-5, 1e-5);

function blob(r: number, seed: number, deep: number): BufferGeometry {
  const s = new Shape(); for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, q = r * (1 + 0.075 * Math.sin(a * 5 + seed) + 0.05 * Math.sin(a * 3 + seed * 2)); s[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); }
  return new ExtrudeGeometry(s, { depth: deep, bevelEnabled: false }).rotateX(-Math.PI / 2);
}
/** Paint as thick as cream, its shape in white, and drops around it. */
export function puddle(n: number, fine: boolean, bone: number): Drawn[] {
  const color = PAINT[n], list: Drawn[] = [{ shape: blob(PUDDLE, n * 1.7, 0.09), color, zone: ALWAYS, bone }, { shape: emblem(n, 0.05, fine).rotateX(-Math.PI / 2).translate(0, 0.12, 0), size: [1.5, 1, 1.5], color: "#ffffff", zone: ALWAYS, bone, line: 0.7 }];
  for (let k = 0; k < 5; k++) { const a = k * 1.32 + n, r = PUDDLE + 0.34 + 0.16 * (k % 2); list.push({ shape: new SphereGeometry(1, fine ? 14 : 8, 5), at: [Math.cos(a) * r, 0.03, Math.sin(a) * r], size: [0.2 - 0.03 * (k % 3), 0.07, 0.17], color, zone: ALWAYS, bone, line: 0.7 }); }
  return list;
}
function build(fine: boolean): BufferGeometry {
  const list: Drawn[] = [], b = fine ? 14 : 8;
  for (const n of [1, 2, 3, 4]) {
    const i = n - 1, color = PAINT[n], icon = (bone: number, size: number) => { list.push({ shape: emblem(n, 0.26, fine), size, color, zone: ALWAYS, bone }); for (const v of inside(n, 0.15)) list.push({ shape: v.shape, at: [v.at[0], v.at[1], v.at[2] * size], turn: v.turn, size, color: "#0f6b2a", zone: ALWAYS, bone, line: 0 }); };
    list.push(...puddle(n, fine, i));
    icon(4 + i, 0.95); icon(8 + i, 0.74);
    list.push({ shape: new TorusGeometry(0.92, 0.09, 5, fine ? 30 : 18).rotateX(Math.PI / 2), at: [0, 0.07, 0], color, zone: ALWAYS, bone: 12 + i, line: 0.7 });
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; list.push({ shape: new SphereGeometry(1, b, 5), at: [Math.cos(a) * 0.95, 0.08, Math.sin(a) * 0.95], size: [0.2, 0.1, 0.2], color, zone: ALWAYS, bone: 12 + i, line: 0.7 }); }
  }
  for (let i = 0; i < 3; i++) list.push({ shape: new SphereGeometry(0.55, b, b >> 1), at: [0, 0, 0], color: "#ffffff", zone: WHITE, bone: 16 + i }, { shape: new CylinderGeometry(0.02, 0.32, 0.6, b), at: [0, 0.62, 0], color: "#ffffff", zone: WHITE, bone: 16 + i, line: 0.8 });
  return drawn(list);
}
export type Moving = { root: Mesh[]; frame(dt: number, state: GameState, events: GameEvent[], time: number, eye: Vector3): void; dispose(): void };
export function createMoving(fine: boolean): Moving {
  const g = build(fine), m = inkMaterial({ parts: PARTS }), mesh = new Mesh(g, m), part = m.uniforms.uPart.value as Matrix4[], one = new Vector3(), turn = new Matrix4(), shown = [0, 0, 0, 0], wave = [0, 0, 0, 0]; mesh.name = "paint"; mesh.frustumCulled = false;
  const bits: Drawn[] = []; for (let i = 0; i < LITTLE; i++) bits.push({ shape: emblem(1 + (i % 4), 0.16, false), size: 0.62, color: PAINT[1 + (i % 4)], zone: ALWAYS, bone: i, line: 0.8 });
  const bg = drawn(bits), bm = inkMaterial({ burst: true }), burst = new Mesh(bg, bm), fly = bm.uniforms.uBurst.value as Vector4; burst.name = "shapes"; burst.frustumCulled = false; burst.visible = false; let since = 9;
  /** Over the hero, the shape pops when he gets a paint. */ let mark = 0, markT = 0;
  return {
    root: [mesh, burst],
    frame(dt, state, events, time, eye) {
      const b = state.boss, x = b ? b.x : state.idea?.x, parts = (b ? (["jailed", "carried", "flying"].includes(b.act) ? [] : b.parts) : state.phase === "wave" ? state.idea?.parts : []) ?? [];
      for (const e of events) if (e.type === "boss") {
        const strong = e.what === "flood" ? 1 : e.what === "color" ? 0.4 : e.what === "dye" || e.what === "sponge" ? 0.3 : 0; if (strong && (since > 0.5 || strong === 1)) { fly.set(e.pos[0], 0, e.pos[2], strong); since = 0; }
        if (e.what === "dip" || e.what === "mix") for (const p of parts) if (Math.hypot(p.pos[0] - e.pos[0], p.pos[2] - e.pos[2]) < 0.5) wave[Number(p.id.slice(6)) - 1] = 1;
      }
      since += dt; burst.visible = since < 3.2; fly.y = since;
      const face = (px: number, pz: number) => Math.atan2(eye.x - px, eye.z - pz), want = b && !b.x.demo ? b.x.goal : 0;
      for (let i = 0; i < 4; i++) {
        const p = parts.find((q) => q.id === `paint-${i + 1}`), there = p ? (p.act === "dry" ? 0.32 : 1) : 0; shown[i] += (there - shown[i]) * (1 - Math.exp(-9 * dt)); wave[i] = Math.max(0, wave[i] - dt * 1.6);
        if (shown[i] < 0.02 || !p) { part[i].copy(gone); part[4 + i].copy(gone); if (!p) shown[i] = 0; continue; }
        const s = shown[i] * (1 + 0.14 * Math.sin(wave[i] * 12) * wave[i]), hop = i + 1 === want ? 0.22 * Math.abs(Math.sin(time * 4)) : 0; part[i].makeScale(s, 1, s).setPosition(p.pos[0], 0.02, p.pos[2]);
        const ready = p.act === "dry" ? 0 : 1, big = ready * shown[i] * (i + 1 === want ? 1.12 : 0.9); part[4 + i].makeRotationY(face(p.pos[0], p.pos[2]) + 0.28 * Math.sin(time * 1.7 + i)).scale(one.setScalar(Math.max(1e-5, big))).setPosition(p.pos[0], 1.5 + hop + 0.09 * Math.sin(time * 2.3 + i * 1.8), p.pos[2]);
      }
      const n = x?.paint ?? 0, u = n ? state.units.find((q) => q.id === x!.by) : undefined; if (n !== mark) { mark = n; markT = 0; } markT += dt;
      for (let i = 0; i < 4; i++) {
        if (!u || n !== i + 1) { part[8 + i].copy(gone); part[12 + i].copy(gone); continue; }
        const k = Math.min(1, markT / 0.3), pop = k * (1 + 0.5 * Math.sin(k * Math.PI)), [px, py, pz] = u.pos;
        part[8 + i].makeRotationY(face(px, pz) + 0.35 * Math.sin(time * 3)).multiply(turn.makeRotationZ(0.12 * Math.sin(time * 5))).scale(one.set(pop, pop * (1 + 0.06 * Math.sin(time * 7)), pop)).setPosition(px, py + 2.55 + 0.07 * Math.sin(time * 5), pz); part[12 + i].makeRotationY(time * 2.2).scale(one.set(pop, 1, pop)).setPosition(px, 0.02, pz);
      }
      // White-out: a blob flies to the middle of each ring.
      const rings = b?.act === "aim" ? [b.x.m0, b.x.m1, b.x.m2].map((id) => state.warnings.find((w) => w.id === id)) : [];
      for (let i = 0; i < 3; i++) { const w = rings[i], k = w ? Math.min(1, w.t / w.dur) : 0; if (!w || k < 0.35 || !b) { part[16 + i].copy(gone); continue; } const q = (k - 0.35) / 0.65, grow = 0.7 + 0.8 * q; part[16 + i].makeScale(grow, grow, grow).setPosition(b.pos[0] + (w.pos[0] - b.pos[0]) * q, 2.6 * (1 - q) + 0.5 * q + 7 * q * (1 - q) * 1.6, b.pos[2] + (w.pos[2] - b.pos[2]) * q); }
    },
    dispose() { g.dispose(); m.dispose(); bg.dispose(); bm.dispose(); },
  };
}
