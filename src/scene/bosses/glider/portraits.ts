import { Group, Matrix4, Mesh } from "three";
import type { Portraits } from "../../cast/dev/faces.ts";
import { drawWrinkles } from "../../worlds/papersky/paper.ts";
import { stuff } from "../../worlds/papersky/stuff.ts";
import { buildMovers } from "../../worlds/papersky/things.ts";
import { FORMS, buildSheet } from "./folds.ts";
import { want } from "./moves.ts";
import { BIG, createRig } from "./rig.ts";
import { buildCaptain } from "./shape.ts";
import { sheetPaper, sheetUniforms } from "./sheet.ts";
import { Squad } from "./squad.ts";
import { captainWear, wearUniforms } from "./wear.ts";

const wrinkles = () => drawWrinkles(4);
/** The fan and the board as they stand in the sky. `fan`: its yaw, or null. `board`: its yaw, or null. */
function things(fan: number | null, board: number | null): Mesh {
  const m = stuff(wrinkles(), [], [], false), u = m.uniforms as unknown as { uFan: { value: { set(...n: number[]): void }[] }; uBoard: { value: { set(...n: number[]): void }[] }; uTurn: { value: { set(...n: number[]): void }[] } };
  u.uFan.value.forEach((f, i) => f.set(0, 0, fan ?? 0, i === 0 && fan !== null ? 1 : 0)); u.uTurn.value.forEach((t) => t.set(0.5, 0)); u.uBoard.value.forEach((b, i) => b.set(i === 0 && board !== null ? 1 : 0, board ?? 0, 0, 0)); const all = new Mesh(buildMovers(1, 2, 3), m); all.frustumCulled = false; return all;
}
/** He himself in one of his acts. */
function him(act: string, t: number, x: number, y: number, z: number, yaw: number, form = 0): Group {
  const root = new Group(), paper = sheetUniforms(), wear = wearUniforms(), rig = createRig(paper, wear), wide = new Matrix4().makeScale(BIG, BIG, BIG); rig.form(form); Object.assign(rig.now, want({ act, t, dur: 6, x: { left: 3 } } as never, 0.35, false)); for (let i = 0; i < 40; i++) rig.frame(1 / 60, 1 + i / 60, 0);
  const sheet = new Mesh(buildSheet(FORMS[form], 12, 16), sheetPaper(paper, wrinkles())), captain = new Mesh(buildCaptain(true), captainWear(wear)); sheet.matrixAutoUpdate = false; sheet.matrix.multiplyMatrices(rig.body, wide); root.add(sheet, captain); root.position.set(x, y, z); root.rotation.y = yaw; for (const o of [sheet, captain]) o.frustumCulled = false; return root;
}
/** The board stands at its place in the level, so everything around it is moved there. */
const BOARD: [number, number] = [-7.6, -8.6];
export const portraits: Portraits = {
  faces: {
    1: { act: "circle", t: 0.5, from: [5, 4.4, 21], to: [0, 0.55, 0.2], fov: 11.5 },
    2: { act: "loopy", t: 0.02, dur: 90, stage: 2, x: { left: 2, form: 1, roll: 0 }, from: [-6, 5.0, 21], to: [0, 0.55, 0.2], fov: 11.5 },
    3: { act: "swoop", t: 0.6, dur: 1.6, stage: 3, x: { left: 1, form: 2, roll: 0 }, from: [7, 5.4, 20], to: [0.3, 0.45, 0.6], fov: 12.4 },
    dizzy: { act: "dizzy", t: 1, dur: 7, stage: 3, x: { left: 0, form: 2, roll: 0 }, from: [2, 4.4, 21], to: [0, 1.35, 0.2], fov: 9.4 },
  },
  hero: { mid: 0.92, high: 1.28, turn: 0.4 }, turned: { mid: 0.92, high: 1.28, turn: 0.4 },
  things: {
    "glider-fan": { make: () => things(-Math.PI / 2 + 0.35, null), from: [0, 6.4, 24], to: [0, 2.1, 0], fov: 11.4 },
    "glider-board": { make: () => things(null, 0.75), from: [BOARD[0] + 0, 5, BOARD[1] + 24], to: [BOARD[0], 2.15, BOARD[1]], fov: 11 },
    "glider-plane": { make: () => him("circle", 0.4, 0, 0, 0, -1.0), from: [0, 5, 24], to: [0.5, 0.2, 0], fov: 14.5 },
    "glider-stuck": { make: () => him("stuck", 1.9, 0, 0, 0, -1.9), from: [0, 6, 24], to: [0.8, 0.1, 0], fov: 15 },
    "glider-squad": { make: () => { const s = new Squad(1.32), at = [[-0.45, 0.2, 0.3], [0.9, 0.7, -0.4], [0.2, 2.1, -0.2]], shots = at.map((_, i) => ({ id: i + 1, by: 1, kind: "glider", act: "plane", pos: [0, 0, 0], vel: [0, 0, 0], heading: 0, r: 1, t: 1, dur: 2 })); for (let k = 0; k < 40; k++) { shots.forEach((o, i) => { const a = i * 2.1 - (40 - k) * 0.045; o.pos = [at[i][0] - Math.cos(a) * (40 - k) * 0.05, at[i][1] + 0.4 - (40 - k) * 0.012, at[i][2] + 0.6 + (40 - k) * 0.02] as never; o.heading = 1.1 - i * 0.35 - (40 - k) * 0.03; }); s.frame(shots as never, 0.036, 1); } return s.mesh; }, from: [0, 7, 12], to: [0, 1.2, 0], fov: 18.5 },
  },
};
