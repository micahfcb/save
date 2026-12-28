/** Block Boss as a hero: his head on one block with a star, on two feet, with a cape. The figure is that of the boss (bosses/tower/model.ts). His power: sim/powers/tower.ts, bosses/tower/wall.ts. */
import { Group, Matrix4, Mesh, type ShaderMaterial, Vector3, Vector4 } from "three";
import { FACE, faceUniforms, show } from "../bosses/tower/face.ts";
import { COLOR, draw, J, joints } from "../bosses/tower/model.ts";
import { bend, calm, toward, want } from "../bosses/tower/poses.ts";
import { createWall } from "../bosses/tower/wall.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { wood } from "../worlds/blocks/wood.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss, and how high his block hangs over the ground. */
const SIZE = 0.53, HANGS = 0.24, HIGH = 0.95;
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

function createPart(): HeroPart {
  const root = new Group(), now = calm(), own = faceUniforms(), bones = joints(), place = new Matrix4(), m4 = new Matrix4(), head = new Matrix4(), foot = new Matrix4(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); root.name = "tower hero";
  const bad = { value: new Vector4() };
  let body: Mesh | null = null, wall: ReturnType<typeof createWall> | null = null, way = 0, beat = 0, turned = 0;
  return {
    root,
    async prepare(tier) {
      if (body && wall) { wall.mesh.visible = true; return; }
      body = new Mesh(draw(tier === "high", true), wood({ bones, face: { code: FACE, uniforms: own }, rim: 0.8, bad })); body.name = "tower hero"; body.frustumCulled = false; body.matrixAutoUpdate = false; wall = createWall(); wall.mesh.visible = true; root.add(body, wall.mesh);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !wall) return; body.visible = m !== null; wall.show(shots[0]); if (m) { turned = Math.max(0, Math.min(1, turned + (m.masked ? dt : -dt) / 0.4)); bad.value.set(turned, m.cracked ? 1 : 0, 0, 0); }
      if (!m) return; way += (m.speed / SIZE) * dt; const r = m.place, cast = m.bone("body"); let b = cast;
      if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.min(1.22, Math.max(0.78, Math.hypot(cast[i], cast[i + 4], cast[i + 8]))); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true;
      if (!m.fresh) return; beat++; const fast = Math.min(1, m.speed / 6), bob = Math.abs(Math.sin(way * 2.6)) * 0.07 * fast;
      toward(now, want(m.act, m.t, m.k, way, fast, time, beat % 2 ? 1 : -1), 0.6); show(own, now);
      bones[J.block].makeRotationZ(-0.05 * Math.sin(way * 2.6) * fast).setPosition(0, HANGS + HIGH / 2 + bob, 0); head.makeTranslation(0, HANGS + HIGH + bob * 1.4, 0); foot.makeTranslation(0, 0, -0.24); bend(bones, now, head, foot, -0.86);
    },
    clear() { body?.geometry.dispose(); (body?.material as ShaderMaterial | undefined)?.dispose(); wall?.dispose(); root.clear(); body = null; wall = null; },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: COLOR.head, second: "#fff0d8", third: COLOR.roof, trim: COLOR.loose, cape: COLOR.cape, white: "#ffffff" };
export const hero: HeroFile = {
  id: "tower", body: { tall: 1.55, top: 1.6, thick: 0.45, wide: 0.55, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.5 : 0.5, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.9, 0.02], parent: 0 }, { name: `fore${s}`, pos: [x, 0.7, 0.02], parent: at }, { name: `hand${s}`, pos: [x, 0.5, 0.02], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
