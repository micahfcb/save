/** Mister Blank as a hero: the same gentleman, smaller, in all his colours, with a cape and a gold star. His power draws a road of paint: sim/powers/blank.ts. */
import { Group, Matrix4, Mesh, Vector3, type ShaderMaterial, type Vector4 } from "three";
import { draw, FROM, JOINT } from "../bosses/blank/model.ts";
import { bend, pose, rest, type Pose } from "../bosses/blank/poses.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { inkMaterial } from "../worlds/coloringbook/ink.ts";
import { createRoads } from "./blank/road.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.5;
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

function createPart(): HeroPart {
  const root = new Group(), now: Pose = rest(), place = new Matrix4(), m4 = new Matrix4(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); root.name = "blank hero";
  let body: Mesh | null = null, ink: ShaderMaterial | null = null, roads: ReturnType<typeof createRoads> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if (body) return; ink = inkMaterial({ parts: JOINT.length, figure: true, fill: FROM, line: 0.62 }); body = new Mesh(draw(tier === "high", true), ink); body.name = "blank hero"; body.frustumCulled = false; body.matrixAutoUpdate = false; (ink.uniforms.uFill.value as Vector4).set(1, 1, 1, 1); roads = createRoads(); root.add(body, roads.mesh);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !ink || !roads) return; body.visible = m !== null; roads.show(shots, time);
      if (!m) return; way += (m.speed / SIZE) * dt; const r = m.place, cast = m.bone("body"); let b = cast;
      if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true;
      // Who plays for the bad guys has lost his colours.
      const bad = m.act === "turned" || (m as { turned?: number }).turned ? 0 : 1, fill = ink.uniforms.uFill.value as Vector4; for (const k of ["x", "y", "z", "w"] as const) fill[k] += (bad - fill[k]) * Math.min(1, dt * 6);
      if (m.fresh) bend(ink.uniforms.uPart.value as Matrix4[], now, pose(m.act === "swapIn" ? "cheer" : m.act, m.t, m.k, way, Math.min(1, m.speed / 6), time, m.act === "squashed" ? "dizzy" : "smile"), 0.6);
    },
    clear() { body?.geometry.dispose(); ink?.dispose(); roads?.dispose(); root.clear(); body = null; ink = null; roads = null; },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#ff3d52", second: "#ffffff", third: "#2f8dff", trim: "#ffc71c", cape: "#8b3dff", white: "#ffffff" };
export const hero: HeroFile = {
  id: "blank", body: { tall: 1.55, top: 1.6, thick: 0.36, wide: 0.45, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 1.0, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.3 : 0.3, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.92, 0.02], parent: 0 }, { name: `fore${s}`, pos: [x * 1.4, 0.7, 0.05], parent: at }, { name: `hand${s}`, pos: [x * 1.6, 0.52, 0.08], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
