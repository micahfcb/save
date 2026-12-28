/**
 * Slurp as a hero: a small bowl of noodles on two chopsticks, with a cape.
 * His power: he cracks a long noodle like a whip. It winds round up to four crooks, and he slurps them back to his feet, dizzy (sim/powers/ramen.ts, ramen/whip.ts).
 */
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Model } from "../cast/pack.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import type { Clip } from "../cast/skeleton.ts";
import { ramenModel, STUFF } from "./ramen/shape.ts";
import { createWhip } from "./ramen/whip.ts";
import { FACES, FLAT, LID, scaleBone, upright } from "./shared/body.ts";
import { noGrain, noRelief } from "./shared/maker.ts";
import type { HeroFile } from "./types.ts";

/** `skin` is the gold of the team, `second` the blue of his band, `third` the seaweed, `metal` his noodles, `lining` the wood of his sandals. */
const CLAY: Colors = { main: "#fbf3e2", skin: "#efb42c", second: "#2b56b0", accent: "#ffa51f", third: "#1c4636", trim: "#f7a08c", shoe: "#b93028", white: "#fffaf0", dark: "#120d1e", mouth: "#5e1420", tongue: "#f0708a", eye: "#fbf8ee", cape: "#0f8f74", lining: "#c78a4e", hair: "#fffaf0", metal: "#ffd97a" };
/** He throws the noodle from behind his head, and then he leans back and slurps. */
const KICK: Clip = { keys: [[0, { body: [-12, 0, 0], head: [-8, 0, 0], arms: [-150, 16, 0], fores: [-30, 0, 0], legs: [6, 8, 0], size: [0.95, 1.07, 0.95] }], [0.1, { body: [16, 0, 0], head: [10, 0, 0], arms: [-70, 8, 0], fores: [-6, 0, 0], legL: [-20, 8, 0], legR: [16, 8, 0], size: [1.04, 0.97, 1.04] }], [0.36, { body: [18, 0, 0], head: [8, 0, 0], arms: [-78, 6, 0], legL: [-20, 8, 0], legR: [16, 8, 0] }], [0.5, { body: [-14, 0, 0], head: [-16, 0, 0], arms: [-30, 46, 0], fores: [-50, 0, 0], legL: [-12, 10, 0], legR: [-4, 10, 0], size: [1.12, 0.92, 1.12] }], [0.6, { body: [-8, 0, 0], head: [-6, 0, 0], arms: [-10, 34, 0], fores: [-26, 0, 0], legs: [0, 10, 0], size: [1.06, 1, 1.06] }]] } as Clip;
/** How wide his mouth is. */
const MOUTH: Partial<Record<string, number>> = { idle: 0.6, move: 0.9, kick: 1.9, cheer: 1.9, swapIn: 1.8, toss: 1.6, spin: 1.3, grab: 0.4, carry: 0.6, squashed: 1.4, turned: 1, carried: 1.7, flying: 1.8, catchAndSlam: 0.5 };
const LINES = /* glsl */ `if (abs(vRest.w - ${STUFF.noodle}.) < .5) { float f = abs(fract(atan(vRest.x, vRest.z) * 9. + vRest.y * 3.) - .5) * 2.; base *= .84 + .2 * f; }`;
let body: Model | undefined;

export const hero: HeroFile = {
  id: "ramen",
  body: { tall: 1.55, top: 1.5, thick: 0.4, wide: 0.56, stride: 0.72, swing: 34, bob: 0.045, moves: { ...PAL, kick: KICK, move: upright(PAL.move, 0.6), toss: upright(PAL.toss, 0.85), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }), faces: FACES,
  async load() {
    await loadClay(); body ??= ramenModel(); let mouth = 0.6, swing = 0;
    return {
      model: body, part: createWhip(),
      materials(pose) { const m = clayFigures(pose, noRelief(), { rim: 0.6, iris: "#7a3510", vertexHead: "varying vec4 vRest;", vertexMain: `${LID}vRest = vec4(position, aPart.z);`, fragmentHead: "varying vec4 vRest;", fragmentColor: LINES }); m.uniforms.uGrain = { value: noGrain() }; m.uniforms.uGrainDepth.value = 0; return [m]; },
      pose(p, skeleton, m) {
        const chew = m.act === "cheer" || m.act === "turned" ? 0.6 * Math.sin(m.tick * 1.7) : 0; mouth += ((MOUTH[m.act] ?? 0.7) + chew - mouth) * 0.7; scaleBone(p, skeleton, "jaw", 1, Math.max(0.25, mouth), 1);
        // The noodles on his head swing after him, and the comb nods.
        swing += (Math.min(1, m.speed / 6) - swing) * 0.35; const wave = Math.sin(m.tick * 0.9); p[skeleton.slot("mop")] += -7 * swing + 3 * wave * swing; p[skeleton.slot("mop") + 2] += 4 * wave * (0.4 + swing); p[skeleton.slot("comb")] += -16 * swing + 6 * wave;
      },
    };
  },
};
