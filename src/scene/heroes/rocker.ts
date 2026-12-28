/** Larry as a hero: he is still loud, but now on our side. His power: he strikes his strings, and a wall of sound sweeps up to four crooks together on one heap. Rules: sim/powers/rocker.ts. */
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Model } from "../cast/pack.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import { COLOR, END, FHEAD, VHEAD, VMAIN } from "./rocker/look.ts";
import { rockerModel } from "./rocker/shape.ts";
import { createSound } from "./rocker/sound.ts";
import { FACES, FLAT, LID, upright } from "./shared/body.ts";
import { noGrain, noRelief } from "./shared/maker.ts";
import { TINTS } from "../worlds/stage/finish.ts";
import type { HeroFile } from "./types.ts";

/** `skin` is the gold of the team's star, `lining` the wig, `trim` its pink strand, `hair` the pale crack, `third` the neck. */
const CLAY: Colors = { main: "#f7a51e", skin: TINTS.gold, second: TINTS.indigo, accent: TINTS.mint, third: "#8a4a20", trim: TINTS.rose, shoe: TINTS.violet, white: "#fff6e2", dark: "#241c30", mouth: "#3a0d26", tongue: "#ff7da6", eye: "#fffdf4", cape: "#3e2b73", lining: "#2959bd", hair: "#fffaf0", metal: "#e9e4ee" };
const JAW: Partial<Record<string, number>> = { idle: 0.012, move: 0.02, kick: 0.045, cheer: 0.05, swapIn: 0.045, toss: 0.045, spin: 0.03, grab: 0.01, carry: 0.015, squashed: 0.04, turned: 0.03, carried: 0.05, flying: 0.05 };
let body: Model | undefined;

export const hero: HeroFile = {
  id: "rocker",
  body: { tall: 1.62, top: 1.66, thick: 0.26, wide: 0.44, stride: 0.55, swing: 34, bob: 0.05, moves: { ...PAL, move: upright(PAL.move, 0.8), toss: upright(PAL.toss, 0.85), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }), faces: FACES,
  async load() {
    await loadClay(); body ??= rockerModel(); let jaw = 0, blow = 0, tilt = 0, strike = 0;
    return {
      model: body, part: createSound(),
      materials(pose) { const m = clayFigures(pose, noRelief(), { rim: 0.6, iris: "#8b4fe0", vertexHead: VHEAD, vertexMain: LID + VMAIN, fragmentHead: FHEAD, fragmentColor: COLOR, fragmentEnd: END }); m.uniforms.uGrain = { value: noGrain() }; m.uniforms.uGrainDepth.value = 0; return [m]; },
      pose(p, skeleton, m) {
        const add = (bone: string, x: number, y = 0, z = 0) => { const i = skeleton.slot(bone); p[i] += x; p[i + 1] += y; p[i + 2] += z; }, sing = m.act === "cheer" || m.act === "turned" || m.shot ? 0.02 * Math.max(0, Math.sin(m.tick * 1.7)) : 0; jaw += ((JAW[m.act] ?? 0.012) + sing - jaw) * 0.7; const j = skeleton.slot("jaw", 3); p[j + 1] -= jaw - 0.012;
        // The mane flies behind him, a moment later than he.
        blow += (Math.max(-1, Math.min(1, m.ahead / 7)) - blow) * 0.35; tilt += (Math.max(-1, Math.min(1, m.aside / 7)) - tilt) * 0.35; add("wig", -24 * blow + 3 * Math.sin(m.tick * 0.8), 0, 14 * tilt + 5 * Math.sin(m.tick * 0.55));
        // He strikes his strings: the right arm swings over his belly like a windmill, the left holds the neck.
        const play = m.shot ? 1 : 0; strike += (play - strike) * 0.7; if (strike > 0.03 && m.act !== "carried" && m.act !== "flying") { const t = m.shot?.t ?? 1; add("body", -13 * strike); add("head", 10 * strike, 0, 9 * strike); add("armR", (-70 + 60 * Math.cos(t * 16)) * strike, 0, -18 * strike); add("foreR", -48 * strike); add("armL", -62 * strike, 0, 40 * strike); add("foreL", -62 * strike); }
        if (m.act === "squashed" || m.act === "carried") add("wig", 30);
      },
    };
  },
};
