/** How the Big Bang is photographed for the interface. Only the page src/scene/cast/dev reads it. */
import { Group, Matrix4, Mesh, type Object3D, type ShaderMaterial } from "three";
import type { Boss, GameState, LevelSetup, V3 } from "../../../contract.ts";
import { WORLDS } from "../../../worlds/index.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { Forge, spot } from "../../worlds/bang/forge.ts";
import { BACK, FIRE, FRONT, LAMP, PULL, SEED, SHEET, createMoving } from "../../worlds/bang/moving.ts";
import { BRASS, GLOW, PANE, WAX, stuff } from "../../worlds/bang/stuff.ts";
import { INK, st, starLine } from "../../worlds/bang/things.ts";
import { createBigbang } from "../bigbang.ts";

const cast = (build: (f: Forge) => void): Object3D => { const f = new Forge(); build(f); f.place(); return new Mesh(f.done(), stuff({ far: true })); };
/** Some of the moving pieces of the arena, each at its place, and how much it shines. */
function some(show: Record<number, [Matrix4, number]>): Object3D { const { mesh } = createMoving(false), u = (mesh.material as ShaderMaterial).uniforms, part = u.uPart.value as Matrix4[], lit = u.uLit.value as number[]; part.forEach((m, i) => { if (show[i]) { m.copy(show[i][0]); lit[i] = show[i][1]; } else m.makeScale(0, 0, 0); }); mesh.visible = true; return mesh; }
/** He himself, in one act. */
async function him(act: string, t: number, more: Partial<Boss> = {}, x: Record<string, number> = {}): Promise<Object3D> {
  const p = createBigbang(), setup = { world: "bang", round: 1, seed: 1, pals: 3, losses: 0, help: 0 } as LevelSetup; await p.prepare(setup, WORLDS.bang!, "high"); const b: Boss = { id: "bigbang", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage: 1, act, t: 0, dur: 3, size: 1, solid: 0, x: { piece: 0, air: 0, show: 0, ...x }, parts: [], ...more };
  for (let i = 0; i < 60; i++) { b.t = Math.min(t, i / 60); p.frame(1 / 60, { boss: b, time: i / 60, units: [] } as unknown as GameState, [], 1, i / 60); } const g = new Group(); g.add(p.root as Object3D); return g;
}
const I = new Matrix4(), eye = { from: [0.9, 1.5, 9] as V3, to: [0, 1.27, 0] as V3, fov: 22.5 }, x = { piece: 0, air: 0, show: 1 };
const star = (f: Forge, c = "#ffd23e"): void => { f.press(starLine(1.0, 0.47, 5), 0.16, st(c, WAX), st("#e09a1c", WAX), true); };
export const portraits: Portraits = {
  faces: {
    1: { ...eye, act: "pose", t: 0.35, dur: 6, x }, 2: { ...eye, act: "breathe", t: 1.3, dur: 1.7, stage: 2, x }, 3: { ...eye, act: "enter", t: 1.2, dur: 1.5, stage: 3, x },
    dizzy: { ...eye, act: "stun", t: 1.5, dur: 7, stage: 3, x },
  },
  hero: { mid: 0.51, high: 1.46, turn: 0.35 }, turned: { mid: 0.51, high: 1.46, turn: 0.35 },
  things: {
    "bang-him": { make: () => him("shout", 0.3, { dur: 0.8 }), from: [1.6, 1.3, 13], to: [0, 1.25, 0], fov: 15.4 },
    "bang-full": { make: () => him("huge", 1.2, {}, { air: 4, show: 1 }), from: [0.8, 1.2, 13], to: [0, 1.25, 0], fov: 15.4 },
    "bang-dark": { make: () => some({ [LAMP]: [I, 0], [FIRE]: [I, -0.34] }), from: [1.2, 2.2, 14], to: [0, 1.75, 0], fov: 15.5 },
    "bang-lamp": { make: () => some({ [LAMP]: [I, 0.1], [FIRE]: [I, 0.9] }), from: [1.2, 2.2, 14], to: [0, 1.75, 0], fov: 15.5 },
    "bang-card": { make: () => some({ [SHEET]: [I, 0], [BACK]: [spot(0, 0.12, -1.75), 0], [FRONT]: [spot(0, 0.13, 1.75), 0], [PULL]: [spot(0, 0, 4.4, 0, 1.35), 0.2] }), from: [1.5, 14, 24], to: [0, 0.75, 1.1], fov: 21 },
    "bang-tab": { make: () => some({ [PULL]: [spot(0, 0, 0, 0, 1), 0.2] }), from: [0, 12, 5], to: [0, 0, -0.55], fov: 15.2 },
    "bang-seed": { make: () => some({ [SEED]: [I, 0.05] }), from: [0.4, 0.4, 9], to: [0, 0, 0], fov: 12 },
    "bang-star": { make: () => cast((f) => star(f)), from: [0, 0, 9], to: [0, -0.02, 0], fov: 14 },
    "bang-black": { make: () => cast((f) => { star(f); for (const [n, a] of [[0, 0.5], [1, -0.9]] as const) f.place(spot(0, 0, 0.24 + n * 0.1, 0, 1, 0, a)).tube(Array.from({ length: 90 }, (_, i): V3 => { const k = i / 89; return [(k * 2 - 1) * 0.86 + 0.14 * Math.sin(k * 60), Math.sin(k * 46 + n) * 0.92 * Math.sqrt(Math.max(0.04, 1 - (k * 2 - 1) ** 2)), 0]; }), 0.062, 7, st("#1b1626", WAX)); }), from: [0, 0, 9], to: [0, -0.02, 0], fov: 14 },
    "bigbang-power": {
      make: () => {
        const g = new Group();
        g.add(cast((f) => {
          for (const [r, q, z, light, tint] of [
            [2.0, 1.28, -.5, "#b27265", "#a62f56"],
            [1.78, 1.12, -.39, "#edb863", "#bc5675"],
            [1.47, .84, -.24, "#ffe7b2", "#e79952"],
          ] as const) {
            const sheet = starLine(r, q, 11, z);
            f.place(spot(0, 0, z)).press(sheet, .086, st(light, BRASS), st(tint, BRASS));
            f.place(spot(0, 0, z + .091, 0, .945)).press(sheet, .029, st(tint, PANE));
          }
        }), some({ [SEED]: [spot(0, 0, .11, 0, 1.50), .1] }));
        return g;
      },
      from: [0, 0, 14], to: [0, 0, 0], fov: 18.3,
    },
  },
};
