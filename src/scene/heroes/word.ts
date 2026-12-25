/**
 * The Word as a hero: B, O, S and S on a thick comic sticker, readable from the front and from behind, with a drop of ink for a head.
 * His power: one of his letters jumps off his chest and tumbles through the row of crooks. A moment later it pops up on him again.
 */
import { PAL } from "../cast/moves/index.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import type { Clip } from "../cast/skeleton.ts";
import { boing, FACES, FLAT, LID, loadBody, scaleBone, upright } from "./shared/body.ts";
import type { HeroFile } from "./types.ts";
import { createLetter } from "./word/letter.ts";

/** `skin` is the gold of the team's star, `hair` the pale crack, `metal` his mask. */
const CLAY: Colors = { main: "#23212b", skin: "#f6c02e", second: "#f4ead2", accent: "#25b4d6", third: "#f4ead2", trim: "#f1ea86", shoe: "#25b4d6", white: "#fbf4e2", dark: "#15121f", mouth: "#3a1a2c", tongue: "#d9708a", eye: "#f6f1e6", cape: "#1d74c4", lining: "#9fdcec", hair: "#fffaf0", metal: "#ffffff" };
/** He throws his chest out, ducks, and the letter jumps over his head. */
const KICK: Clip = { keys: [
  [0, { body: [-26, 0, 0], head: [16, 0, 0], arms: [-54, 58, 0], fores: [20, 0, 0], legL: [40, 14, 0], legR: [-20, 10, 0], feet: [30], size: [1.12, 0.9, 1.1], at: [0, -0.10, 0.06] }],
  [0.1, { body: [-14, 0, 0], head: [6, 0, 0], arms: [-70, 66, 0], fores: [10, 0, 0], legL: [30, 14, 0], legR: [-26, 10, 0], feet: [34], size: [1.18, 0.76, 1.12], at: [0, -0.28, 0.04] }],
  [0.24, { body: [2, 0, 0], arms: [-20, 60, 0], fores: [30, 0, 0], legs: [30, 16, 0], feet: [34], size: [1.12, 0.84, 1.1], at: [0, -0.2, 0] }], [0.34, { body: [10, 0, 0], arms: [30, 50, 0], fores: [30, 0, 0], legs: [0, 10, 0], feet: [34] }]] };

/** Printed on him: dots of blue ink that get smaller upward, like the shade in a comic. */
const PRINT = /* glsl */ `
  if (vPrint.z > .5) {
    vec2 d = mat2(.8, -.6, .6, .8) * vPrint.xy * 34.; float fine = 1. - smoothstep(.35, .8, fwidth(d.x) + fwidth(d.y)), big = vPrint.z < 1.5 ? smoothstep(.92, .40, vPrint.y) * .56 : vPrint.z < 2.5 ? smoothstep(.72, .46, vPrint.y) * .30 : smoothstep(.42, .06, vPrint.y) * .52;
    float r = length(fract(d) - .5), w = fwidth(r) + .02, dot_ = 1. - smoothstep(big - w, big + w, r); dot_ = mix(big * big * 3.1, dot_, fine) * vInk;
    base = mix(base, vPrint.z < 1.5 ? vDots : vPrint.z < 2.5 ? vDots * .40 : base * .55, dot_ * (vPrint.z < 1.5 ? .75 : .8));
  }`;

export const hero: HeroFile = {
  id: "word",
  body: { tall: 1.44, top: 1.5, thick: 0.16, wide: 0.6, stride: 0.8, swing: 34, bob: 0.03, moves: { ...PAL, kick: KICK, move: upright(PAL.move, 0.62), toss: upright(PAL.toss, 0.8), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }), faces: { ...FACES, idle: { ...FACES.idle!, mouth: "grin" } },   // a thin smile would be lost on black ink
  async load() {
    const { model, relief } = await loadBody("hero-word"); let lost = -1, back = -9, out = false;
    return {
      model, part: createLetter(model),
      materials: (pose) => [clayFigures(pose, relief, {
        rim: 1.1, iris: "#1f6f9c", vertexHead: "varying vec3 vPrint, vDots; varying float vInk;",
        vertexMain: LID + `float s_ = aPart.x, flat_ = step(.6, abs(normal.z)); vInk = 1.; vDots = px(${32 * 3 + 13}).rgb; vPrint = vec3(position.xy, flat_ * (abs(s_ - 4.) < .5 ? 1. : abs(s_ - 2.) < .5 && abs(position.y - .77) < .27 && abs(position.x) < .56 ? 2. : abs(s_ - 14.) < .5 ? 3. : 0.));`,
        fragmentHead: "varying vec3 vPrint, vDots; varying float vInk;", fragmentColor: PRINT,
      })],
      pose(p, skeleton, m) {
        const lively = m.act === "move" || m.act === "idle" || m.act === "carry" || m.act === "cheer" || m.act === "spin", big = m.act === "cheer" || m.act === "spin" ? 1 : m.act === "move" ? 0.7 : 0.35;
        const flies = m.shot?.kind === "word"; if (flies) { lost = m.shot!.id % 4; out = true; } else if (out) { out = false; back = m.time; }
        // The four cannot stand still beside each other. Front and back of a letter move together.
        for (let i = 0; i < 4; i++) {
          const wave = lively ? big * Math.sin(m.tick * 0.95 + i * 1.5) : 0, size = i !== lost ? 1 : flies ? 0.001 : boing(m.time - back, 0.42);
          for (const side of ["f", "r"]) { const s = skeleton.slot(side + i); p[s + 4] += 0.022 * wave; p[s + 2] += (side === "f" ? 1 : -1) * 4 * wave; if (size !== 1) scaleBone(p, skeleton, side + i, size); }
        }
      },
    };
  },
};
