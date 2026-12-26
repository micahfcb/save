/**
 * Captain Splash as a hero: a small duck of vinyl with a sailor hat and a cape. He waddles, and when he cheers he swells.
 * His power: he throws up to three water balloons in high arcs. Each bursts, and everybody near it slips. Rules: sim/powers/splash.ts.
 */
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Model } from "../cast/pack.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import { FACES, FLAT, LID, upright } from "./shared/body.ts";
import { noGrain, noRelief } from "./shared/maker.ts";
import { createBalloons } from "./splash/balloons.ts";
import { COLOR, END, FHEAD, VHEAD, VMAIN } from "./splash/look.ts";
import { splashModel } from "./splash/shape.ts";
import type { HeroFile } from "./types.ts";

/** `skin` is the gold of the team's star, `lining` the band of the hat, `hair` the pale crack, `third` his fins. */
const CLAY: Colors = { main: "#ffc414", skin: "#f6c02e", second: "#fff8e6", accent: "#ff7d1f", third: "#3676b8", trim: "#3676b8", shoe: "#ff9a3d", white: "#fffdf4", dark: "#23304f", mouth: "#8f1d2c", tongue: "#ff7f9f", eye: "#fffef8", cape: "#ef4338", lining: "#1b3570", hair: "#fffaf0", metal: "#e9e4ee" };
const JAW: Partial<Record<string, number>> = { idle: 5, move: 8, kick: 18, cheer: 22, swapIn: 18, toss: 20, spin: 14, grab: 3, carry: 6, squashed: 16, turned: 12, carried: 22, flying: 22 };
let body: Model | undefined;

export const hero: HeroFile = {
  id: "splash",
  body: { tall: 1.52, top: 1.58, thick: 0.34, wide: 0.52, stride: 0.55, swing: 22, bob: 0.03, moves: { ...PAL, move: upright(PAL.move, 0.8), toss: upright(PAL.toss, 0.85), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#4c5a86", amount: 0.62 }), faces: FACES,
  async load() {
    await loadClay(); body ??= splashModel(); let jaw = 6, swing = 0;
    return {
      model: body, part: createBalloons(),
      materials(pose) { const m = clayFigures(pose, noRelief(), { rim: 0.6, iris: "#17a6d6", vertexHead: VHEAD, vertexMain: LID + VMAIN, fragmentHead: FHEAD, fragmentColor: COLOR, fragmentEnd: END }); m.uniforms.uGrain = { value: noGrain() }; m.uniforms.uGrainDepth.value = 0; return [m]; },
      pose(p, skeleton, m) {
        const add = (bone: string, x: number, y = 0, z = 0) => { const i = skeleton.slot(bone); p[i] += x; p[i + 1] += y; p[i + 2] += z; }, chew = m.act === "cheer" || m.act === "turned" ? 8 * Math.max(0, Math.sin(m.tick * 1.7)) : 0; jaw += ((JAW[m.act] ?? 5) + chew - jaw) * 0.7; add("jaw", jaw);
        // A duck rolls from side to side when he walks.
        const go = Math.min(1, m.speed / 3); add("body", 0, 0, 7 * go * Math.sin(m.tick * 1.35)); add("head", 0, 0, -5 * go * Math.sin(m.tick * 1.35));
        // He throws with both fins.
        if (m.shot && m.act !== "squashed") { const k = Math.min(1, m.shot.t / 0.3); for (const s of ["L", "R"]) { add(`arm${s}`, -150 + 90 * k); add(`fore${s}`, -20); } add("body", -10 + 22 * k); }
        swing += (Math.max(-1, Math.min(1, m.ahead / 7)) - swing) * 0.35; add("hat", -8 * swing + 3 * Math.sin(m.tick * 0.8), 0, 6 * Math.sin(m.tick * 0.55) + 10 * Math.max(-1, Math.min(1, m.aside / 7))); if (m.act === "squashed" || m.act === "carried") { const i = skeleton.slot("hat", 3); p[i + 1] -= 0.05; p[i + 2] += 0.14; add("hat", 26); }
      },
    };
  },
};
