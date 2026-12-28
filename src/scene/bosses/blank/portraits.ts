/** How Mister Blank is photographed for the interface. Only the page src/scene/cast/dev reads it. */
import { CylinderGeometry, Group, Matrix4, Mesh, SphereGeometry, Vector3, type Object3D } from "three";
import type { Boss, GameState, LevelSetup } from "../../../contract.ts";
import { WORLDS } from "../../../worlds/index.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { ALWAYS, BLACK, drawn, inkMaterial, WHITE, type Drawn } from "../../worlds/coloringbook/ink.ts";
import { emblem, inside, PAINT } from "../../worlds/coloringbook/shapes.ts";
import { puddle } from "../../worlds/coloringbook/moving.ts";
import { createBlank } from "../blank.ts";

const thing = (list: Drawn[], line = 1.2): Object3D => { const g = new Group(); g.add(new Mesh(drawn(list), inkMaterial({ line }))); return g; };
/** All of him, in one act. `c`: his colours. */
const whole = (act: string, c: number, heading: number, t = 0.7, dur = 6) => async (): Promise<Object3D> => {
  const part = createBlank(), setup = { world: "coloringbook", round: 1, seed: 1, pals: 3, losses: 0, help: 0 } as LevelSetup; await part.prepare(setup, WORLDS.coloringbook!, "high");
  const b: Boss = { id: "blank", pos: [0, 0, 0], vel: [0, 0, 0], heading, stage: 3, act, t, dur, size: 1, solid: 0, x: { c1: c, c2: c, c3: c, c4: c }, parts: [] }; for (let i = 0; i < 60; i++) part.frame(1 / 60, { boss: b, time: i / 60, units: [] } as unknown as GameState, [], 1, 1 + i / 60); return part.root as Object3D;
};
const icon = (n: number) => () => thing([{ shape: emblem(n, 0.26), color: PAINT[n], zone: ALWAYS }, ...inside(n, 0.15).map((v): Drawn => ({ shape: v.shape, at: v.at, turn: v.turn, color: "#0f6b2a", zone: ALWAYS, line: 0 }))], 1.7);
const roller = (): Drawn[] => [1, 2, 3, 4].map((n, i): Drawn => ({ shape: new CylinderGeometry(0.46, 0.46, 0.55, 30), at: [-0.84 + i * 0.56, 0.5, 0], turn: [0, 0, Math.PI / 2], color: PAINT[n], zone: ALWAYS, line: 0.5 }))
  .concat([1, 2, 3, 4].map((n, i): Drawn => ({ shape: emblem(n, 0.05), at: [-0.84 + i * 0.56, 0.62, 0.47], turn: [-0.2, 0, 0], size: 0.36, color: "#ffffff", zone: ALWAYS, line: 0.6 })))
  .concat([{ shape: new CylinderGeometry(0.05, 0.05, 0.4, 8), at: [1.3, 0.5, 0], turn: [0, 0, Math.PI / 2], color: "", zone: BLACK }, { shape: new CylinderGeometry(0.05, 0.05, 0.9, 8), at: [1.46, 0.92, 0], color: "", zone: BLACK }, { shape: new CylinderGeometry(0.05, 0.05, 1.5, 8), at: [0.74, 1.35, 0], turn: [0, 0, Math.PI / 2], color: "", zone: BLACK }, { shape: new CylinderGeometry(0.15, 0.19, 1.1, 14), at: [0, 1.85, 0], color: "#8b3dff", zone: ALWAYS }, { shape: new SphereGeometry(0.16, 14, 9), at: [0, 2.42, 0], color: "#8b3dff", zone: ALWAYS }]);
const face = { from: [1.5, 2.9, 9.5] as [number, number, number], to: [0, 2.32, 0.1] as [number, number, number], fov: 13.5 }, body = { from: [0, 2.4, 14] as [number, number, number], to: [0, 1.62, 0] as [number, number, number], fov: 15.5 };
export const portraits: Portraits = {
  faces: {
    1: { ...face, act: "walk", t: 0.6, x: {} }, 2: { ...face, act: "aim", t: 1.1, dur: 1.3, stage: 2, x: { c1: 1 }, to: [0.1, 2.45, 0.1], fov: 14.5 }, 3: { ...face, act: "glad", t: 0.9, dur: 7, stage: 3, x: { c1: 1, c2: 1, c3: 1, c4: 1 }, to: [0, 2.42, 0.1], fov: 14.5 },
    dizzy: { ...face, act: "dizzy", t: 1.3, dur: 7, stage: 3, x: { c1: 1, c2: 1, c3: 1, c4: 1 } },
  },
  hero: { mid: 0.87, high: 1.0, turn: 0.4 }, turned: { mid: 0.87, high: 1.0, turn: 0.4 },
  things: {
    "blank-white": { make: whole("walk", 0, Math.PI), ...body }, "blank-color": { make: whole("walk", 1, Math.PI), ...body }, "blank-glad": { make: whole("glad", 1, Math.PI, 0.44), ...body, to: [0, 1.75, 0], fov: 17 },
    ...Object.fromEntries((["heart", "star", "drop", "leaf"] as const).flatMap((name, i) => [[`blank-${name}`, { make: icon(i + 1), from: [0.9, 0.5, 8], to: [0, 0, 0], fov: 10.8 }], [`blank-puddle-${name}`, { make: () => thing(puddle(i + 1, true, 0), 1.6), from: [0, 7, 8], to: [0, 0, 0.05], fov: 24 }]])),
    "blank-sponge": { make: () => { const g = thing([{ shape: new SphereGeometry(1, 26, 16), size: [0.86, 0.56, 0.5], color: "#ffb35c", zone: ALWAYS }, ...[[-0.45, 0.16, 0.42], [0.1, 0.26, 0.46], [0.42, -0.06, 0.45], [-0.15, -0.16, 0.5], [0.62, 0.2, 0.32], [-0.62, -0.1, 0.33]].map(([x, y, z], i): Drawn => ({ shape: new SphereGeometry(1, 10, 7), at: [x, y, z], size: [0.1 + 0.03 * (i % 2), 0.09, 0.03], color: "#d9781f", zone: ALWAYS, line: 0 })), ...[[-0.7, 0.55, 0.2, 0.24], [-0.4, 0.7, 0.2, 0.17], [0.72, -0.5, 0.3, 0.22], [0.45, -0.62, 0.3, 0.14]].map(([x, y, z, r]): Drawn => ({ shape: new SphereGeometry(r, 14, 9), at: [x, y, z], color: "#fff", zone: WHITE }))], 1.5); g.matrixAutoUpdate = false; g.matrix.copy(new Matrix4().makeRotationZ(-0.25)); return g; }, from: [0, 0.6, 9], to: new Vector3().toArray() as [number, number, number], fov: 14.8 },
    "blank-power": { make: () => { const g = thing(roller(), 1.5); g.rotation.z = -0.42; g.position.set(-0.5, -0.1, 0); return g; }, from: [0, 1.6, 10], to: [-0.08, 0.98, 0], fov: 19 },
  },
};
