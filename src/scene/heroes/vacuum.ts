/**
 * The vacuum as a hero: drawn with chalk on dark board, with a cord and a hose for arms.
 * His power: he opens his mouth, the wind draws everybody in the cone before him into one heap, and there they lie dizzy.
 */
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Model } from "../cast/pack.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import type { Clip } from "../cast/skeleton.ts";
import { boing, FACES, FLAT, LID, scaleBone, upright } from "./shared/body.ts";
import { noGrain, noRelief } from "./shared/maker.ts";
import type { HeroFile } from "./types.ts";
import { CHALK, COLOR, END, VHEAD, VMAIN } from "./vacuum/look.ts";
import { vacuumModel } from "./vacuum/shape.ts";
import { createWind } from "./vacuum/wind.ts";

/** `skin` is the gold of the team's star, `hair` the pale crack. */
const CLAY: Colors = { main: "#4fb4f2", skin: "#f6c02e", second: "#ece8da", accent: "#f2759f", third: "#ece8da", trim: "#f2759f", shoe: "#ece8da", white: "#f7f3e6", dark: "#120d1e", mouth: "#0c1016", tongue: "#f2759f", eye: "#fbf8ee", cape: "#d9477f", lining: "#4fb4f2", hair: "#fffaf0", metal: "#f7f3e6" };
/** He leans into the wind and holds the nozzle out. */
const pull = (tip: number) => ({ body: [-9, 0, tip], head: [-7, 0, -tip], armL: [-46, 60, 0], armR: [84, 8, 0], foreL: [30, 0, 0], foreR: [8, 0, 0], legL: [30, 14, 0], legR: [16, 14, 0], feet: [10], size: [1.1, 0.96, 1.12], at: [0, 0.02, -0.05] });
const KICK: Clip = { keys: [[0, { body: [10, 0, 0], head: [6, 0, 0], armL: [-30, 40, 0], armR: [60, 10, 0], fores: [30, 0, 0], legs: [10, 12, 0], size: [0.96, 1.06, 0.96] }], [0.08, pull(4)], [0.17, pull(-4)], [0.25, pull(4)], [0.33, pull(-4)], [0.42, pull(4)], [0.5, pull(-3)], [0.6, { body: [6, 0, 0], arms: [10, 40, 0], fores: [30, 0, 0], legs: [0, 10, 0], size: [1.16, 1.02, 1.16] }]] } as Clip;
/** How far his jaw hangs down, in degrees. */
const JAW: Partial<Record<string, number>> = { idle: 5, move: 8, kick: 26, cheer: 20, swapIn: 22, toss: 20, spin: 14, grab: 3, carry: 7, squashed: 16, turned: 12, carried: 24, flying: 24, catchAndSlam: 3 };
let body: Model | undefined;

export const hero: HeroFile = {
  id: "vacuum",
  body: { tall: 1.5, top: 1.66, thick: 0.34, wide: 0.54, stride: 0.7, swing: 30, bob: 0.035, moves: { ...PAL, kick: KICK, move: upright(PAL.move, 0.75), toss: upright(PAL.toss, 0.85), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }), faces: FACES,
  async load() {
    await loadClay(); body ??= vacuumModel(); let jaw = 6, roll = 0, swing = 0;
    return {
      model: body, part: createWind(),
      materials(pose) { const m = clayFigures(pose, noRelief(), { rim: 0.4, iris: "#101820", vertexHead: VHEAD, vertexMain: LID + VMAIN, fragmentHead: VHEAD + CHALK, fragmentColor: COLOR, fragmentEnd: END }); m.uniforms.uGrain = { value: noGrain() }; m.uniforms.uGrainDepth.value = 0; return [m]; },
      pose(p, skeleton, m) {
        const chew = m.act === "cheer" || m.act === "turned" ? 8 * Math.max(0, Math.sin(m.tick * 1.7)) : 0; jaw += ((JAW[m.act] ?? 6) + chew - jaw) * 0.7; p[skeleton.slot("jaw")] += jaw;
        // His wheels turn with the way, his handle swings after him.
        if (m.fresh) roll = (roll + 6 + m.speed * 9) % 360; for (const f of ["footL", "footR"]) p[skeleton.slot(f)] += roll; swing += (Math.max(-1, Math.min(1, m.ahead / 7)) - swing) * 0.35; const h = skeleton.slot("handle"); p[h] -= 22 * swing + 4 * Math.sin(m.tick * 0.8); p[h + 2] += 14 * Math.max(-1, Math.min(1, m.aside / 7)) + 5 * Math.sin(m.tick * 0.6);
        // The bag swells while he swallows wind, and pops back.
        if (m.act === "kick") { const k = m.t < 0.55 ? 1 + 0.22 * (m.t / 0.55) + (m.tick % 2 ? 0.03 : 0) : 1.22 - 0.22 * boing(m.t - 0.55, 0.2); scaleBone(p, skeleton, "head", k, 0.96 + 0.1 * (k - 1), k); scaleBone(p, skeleton, "handR", 1.35); }
      },
    };
  },
};
