/**
 * The Swing King as a hero: a small monkey of rope with his crown and a new cape. His power: a rope falls from the sky, he jumps into its tire and swings round once, and everybody in his way tumbles. Rules: sim/powers/swinger.ts.
 */
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Model } from "../cast/pack.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import { FACES, FLAT, LID, upright } from "./shared/body.ts";
import { noGrain, noRelief } from "./shared/maker.ts";
import { COLOR, END, FHEAD, VHEAD, VMAIN } from "./swinger/look.ts";
import { swingerModel } from "./swinger/shape.ts";
import { createTrail } from "./swinger/trail.ts";
import type { HeroFile } from "./types.ts";

/** `main` is the rope, `skin` the gold of star and crown, `second` the painted face, `third` the dark rope, `hair` the pale crack. */
const CLAY: Colors = { main: "#d1954c", skin: "#f6bd2c", second: "#f6dcae", accent: "#2776ad", third: "#99642f", trim: "#8b4f86", shoe: "#33343a", white: "#fff6e2", dark: "#33343a", mouth: "#4a1520", tongue: "#f0788c", eye: "#fffdf4", cape: "#1f6fb2", lining: "#e8a58c", hair: "#fffaf0", metal: "#d3dadb" };
const JAW: Partial<Record<string, number>> = { idle: 5, move: 9, kick: 22, cheer: 24, swapIn: 20, toss: 20, spin: 14, grab: 3, carry: 6, squashed: 16, turned: 12, carried: 22, flying: 22 };
let body: Model | undefined;

export const hero: HeroFile = {
  id: "swinger",
  body: { tall: 1.5, top: 1.62, thick: 0.28, wide: 0.5, stride: 0.8, swing: 34, bob: 0.045, moves: { ...PAL, move: upright(PAL.move, 0.75), toss: upright(PAL.toss, 0.85), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }), faces: FACES,
  async load() {
    await loadClay(); body ??= swingerModel(); let jaw = 6, swing = 0, sit = 0;
    return {
      model: body, part: createTrail(),
      materials(pose) { const m = clayFigures(pose, noRelief(), { rim: 0.5, iris: "#7a4a1e", vertexHead: VHEAD, vertexMain: LID + VMAIN, fragmentHead: FHEAD, fragmentColor: COLOR, fragmentEnd: END }); m.uniforms.uGrain = { value: noGrain() }; m.uniforms.uGrainDepth.value = 0; return [m]; },
      pose(p, skeleton, m) {
        const add = (bone: string, x: number, y = 0, z = 0) => { const i = skeleton.slot(bone); p[i] += x; p[i + 1] += y; p[i + 2] += z; }, set = (bone: string, k: number, x: number, y = 0, z = 0) => { const i = skeleton.slot(bone); p[i] += (x - p[i]) * k; p[i + 1] += (y - p[i + 1]) * k; p[i + 2] += (z - p[i + 2]) * k; };
        const chew = m.act === "cheer" || m.act === "turned" ? 8 * Math.max(0, Math.sin(m.tick * 1.7)) : 0; jaw += ((JAW[m.act] ?? 5) + chew - jaw) * 0.7; add("jaw", jaw);
        // On the rope: both hands hold it over his head, his feet fly out in front, and he leans into the circle.
        const on = m.shot?.act === "swing"; sit += ((on ? 1 : 0) - sit) * (on ? 0.8 : 0.6);
        if (sit > 0.02) { set("body", sit, -14, 0, 20); set("head", sit, 6, 12, -10); for (const [s, q] of [["L", 1], ["R", -1]] as const) { set(`arm${s}`, sit, 166 - 8 * q, 26 * q, 0); set(`fore${s}`, sit, 14); set(`leg${s}`, sit, 78 + 8 * q * Math.sin(m.tick * 1.3), 12 * q); } const i = skeleton.slot("body", 3); p[i + 1] += 0.42 * sit; }
        // His tail is never still, and the crown always hangs a little askew.
        swing += (Math.max(-1, Math.min(1, m.ahead / 7)) - swing) * 0.35; add("tail1", -20 * swing + 5 * Math.sin(m.tick * 0.5), 14 * Math.sin(m.tick * 0.45), 0); add("tail2", 12 * Math.sin(m.tick * 0.45 - 0.9), 20 * Math.sin(m.tick * 0.45 - 0.9), 0); add("hat", 7 * swing + 3 * Math.sin(m.tick * 0.8), 0, 9 + 5 * Math.sin(m.tick * 0.55) + 10 * Math.max(-1, Math.min(1, m.aside / 7)));
      },
    };
  },
};
