/**
 * The dragon as a hero: folded from green paper, with fans for wings and the paper roll of a party blower in his mouth.
 * His power: the roll shoots straight through all who stand in a row, and as it rolls up again its wind blows the others away.
 */
import { DoubleSide } from "three";
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Model } from "../cast/pack.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import type { Clip } from "../cast/skeleton.ts";
import { COLOR, END, FHEAD, VHEAD, VMAIN } from "./dragon/look.ts";
import { createRoll } from "./dragon/roll.ts";
import { dragonModel } from "./dragon/shape.ts";
import { boing, FACES, FLAT, LID, scaleBone, upright } from "./shared/body.ts";
import { noGrain, noRelief } from "./shared/maker.ts";
import type { HeroFile } from "./types.ts";

/** `skin` is the gold of the team's star, `hair` the pale crack, `main` and `third` the two greens. */
const CLAY: Colors = { main: "#46a83e", skin: "#f6c02e", second: "#f1e6cc", accent: "#ea6fa4", third: "#1f7a3c", trim: "#f1e6cc", shoe: "#1f7a3c", white: "#fbf6e8", dark: "#17122a", mouth: "#141a20", tongue: "#c9557f", eye: "#fbf8ee", cape: "#9c2c68", lining: "#a5dc52", hair: "#fffaf0", metal: "#f1e6cc" };
/** He throws his head forward and blows with his whole body. */
const KICK: Clip = { keys: [
  [0, { body: [14, 0, 0], head: [-4, 0, 0], arms: [-46, 60, 0], fores: [40, 0, 0], legL: [30, 14, 0], legR: [-30, 10, 0], feet: [20], wings: [0, -24, 0], size: [1.12, 0.96, 1.12], at: [0, 0.02, 0.08] }],
  [0.12, { body: [18, 0, 0], head: [-8, 0, 0], arms: [-60, 66, 0], fores: [30, 0, 0], legL: [24, 14, 0], legR: [-38, 10, 0], feet: [30], size: [0.98, 1.04, 1.06], at: [0, 0.04, 0.12] }],
  [0.25, { body: [-10, 0, 0], head: [-6, 0, 0], arms: [-20, 80, 0], fores: [50, 0, 0], legs: [16, 14, 0], size: [1.04, 1, 1.02], at: [0, 0.02, -0.04] }],
  [0.5, { body: [2, 0, 0], arms: [16, 40, 0], fores: [30, 0, 0], legs: [0, 10, 0] }]] };
/** How far his jaw hangs down, in degrees, and how far his wings are up. */
const JAW: Partial<Record<string, number>> = { idle: 9, move: 11, kick: 22, cheer: 24, swapIn: 26, toss: 24, spin: 18, grab: 5, carry: 12, squashed: 18, turned: 14, carried: 26, flying: 26, catchAndSlam: 5 };
const WINGS: Partial<Record<string, number>> = { idle: 0, move: 6, kick: 26, cheer: 30, swapIn: 28, toss: 20, spin: 24, grab: -10, carry: 10, squashed: -46, turned: -26, carried: -30, flying: 20, sorry: -46 };
let body: Model | undefined;

export const hero: HeroFile = {
  id: "dragon",
  body: { tall: 1.5, top: 1.62, thick: 0.3, wide: 0.52, stride: 0.75, swing: 32, bob: 0.035, moves: { ...PAL, kick: KICK, move: upright(PAL.move, 0.7), toss: upright(PAL.toss, 0.85), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }), faces: FACES,
  async load() {
    await loadClay(); body ??= dragonModel(); let jaw = 9, wing = 0, tail = 0;
    return {
      model: body, part: createRoll(),
      materials(pose) { const m = clayFigures(pose, noRelief(), { rim: 0.8, iris: "#3a2a18", vertexHead: VHEAD, vertexMain: LID + VMAIN, fragmentHead: FHEAD, fragmentColor: COLOR, fragmentEnd: END }); m.side = DoubleSide; m.uniforms.uGrain = { value: noGrain() }; m.uniforms.uGrainDepth.value = 0; return [m]; },
      pose(p, skeleton, m) {
        const chat = m.act === "cheer" || m.act === "turned" ? 9 * Math.max(0, Math.sin(m.tick * 1.7)) : 0; jaw += ((JAW[m.act] ?? 9) + chat - jaw) * 0.7; p[skeleton.slot("jaw")] += jaw;
        // His wings beat the faster he flies, and the tail comes after him.
        const fast = Math.min(1, m.speed / 6), beat = Math.sin(m.tick * (0.9 + 0.9 * fast)) * (7 + 17 * fast); wing += ((WINGS[m.act] ?? 0) - wing) * 0.6; for (const [n, s] of [["wingL", 1], ["wingR", -1]] as const) { const i = skeleton.slot(n); p[i + 2] += s * (wing + beat); p[i + 1] += s * (10 * fast + beat * 0.7); }
        tail += (Math.max(-1, Math.min(1, m.aside / 7)) - tail) * 0.3; for (const [n, k] of [["tail1", 0], ["tail2", 1.1], ["tail3", 2.2]] as const) { const i = skeleton.slot(n); p[i + 1] += 9 * Math.sin(m.tick * 0.7 - k) + 16 * tail; p[i] += 8 * fast + 4 * Math.sin(m.tick * 0.5 - k); }
        // While the paper is out, the small roll in his mouth is gone. Then it pops back.
        const roll = skeleton.slot("roll"); p[roll] += 6 * Math.sin(m.tick * 0.8); if (m.shot) scaleBone(p, skeleton, "roll", 0.001); else if (m.act === "kick") scaleBone(p, skeleton, "roll", 0.4 + 0.6 * boing(m.t - 0.45, 0.2));
      },
    };
  },
};
