/**
 * Sir Nugget as a hero: crispy again, with a leaf of salad as his cape.
 * His power: he rolls himself in crumbs and is a bowling ball that grows with everybody whom he knocks over (sim/powers/nugget.ts, nugget/ball.ts).
 */
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Model } from "../cast/pack.ts";
import { clayFigures, MAX_BONES, paint, SLOTS, type Colors } from "../cast/rig.ts";
import type { Clip } from "../cast/skeleton.ts";
import { createBall } from "./nugget/ball.ts";
import { nuggetModel, STUFF } from "./nugget/shape.ts";
import { FACES, FLAT, LID, scaleBone, upright } from "./shared/body.ts";
import { noGrain, noRelief } from "./shared/maker.ts";
import type { HeroFile } from "./types.ts";

/** `skin` is the gold of the team, `accent` his own skin, `third` the parsley, `cape` and `second` the leaf and its veins. */
const CLAY: Colors = { main: "#e08d2a", skin: "#f3b72f", second: "#c3e36c", accent: "#f3bd90", third: "#3f9a38", trim: "#ffd98c", shoe: "#8fa3c0", white: "#fffaf0", dark: "#1b1430", mouth: "#5a1230", tongue: "#b04470", eye: "#fbf8ee", cape: "#4fa62f", lining: "#22642a", hair: "#6b3512", metal: "#7389ae" };
/** He pulls in his arms and legs and drops into the crumbs. */
const tuck = (tip: number) => ({ body: [28, 0, tip], arms: [60, 10, 0], fores: [80, 0, 0], legs: [70, 0, 0], size: [1.1, 0.8, 1.1] });
const KICK: Clip = { keys: [[0, { body: [-12, 0, 0], arms: [-30, 50, 0], fores: [20, 0, 0], legs: [6, 10, 0], size: [0.94, 1.1, 0.94] }], [0.08, tuck(6)], [0.24, tuck(-6)], [0.4, tuck(6)], [0.5, { body: [0, 0, 0], arms: [150, 24, 0], fores: [10, 0, 0], legs: [0, 14, 0], size: [1, 1.06, 1] }]] } as Clip;
const JAW: Partial<Record<string, number>> = { idle: 2, move: 6, kick: 22, cheer: 24, swapIn: 22, toss: 20, spin: 14, squashed: 18, turned: 10, carried: 24, flying: 24 };
/** Crumbs on his crust, and the veins of the leaf, on the rest pose. */
const CRUMBS = /* glsl */ `
  if (abs(vRest.w - ${STUFF.crispy}.) < .5 && vEye.w < .5) {
    vec3 q = vRest.xyz * 22., c = floor(q - .5); float h = 0.; for (int i = 0; i < 8; i++) { vec3 o = c + vec3(float(i & 1), float((i >> 1) & 1), float((i >> 2) & 1)), g = fract(sin(vec3(dot(o, vec3(12.9, 78.2, 37.7)), dot(o, vec3(39.3, 11.1, 83.1)), dot(o, vec3(73.1, 52.2, 9.1)))) * 43758.5); h = max(h, (.45 + .55 * g.x) * sqrt(max(0., 1. - dot(q - o - g * .6 - .2, q - o - g * .6 - .2) * 1.25))); }
    float cloud = sin(vRest.x * 9. + sin(vRest.y * 7.)) * sin(vRest.y * 8. + 1. + vRest.z * 6.); base = mix(base * vec3(.74, .58, .44), mix(base, vLight, smoothstep(.45, .95, h) * .6), smoothstep(.05, .5, h)); base *= 1. + .10 * cloud;
  } else if (abs(vRest.w - ${STUFF.leaf}.) < .5) { float x = abs(vRest.x), y = vRest.y, w = fwidth(y) + .004, side = abs(fract((y - x * .85) * 6.) - .5) / 6.; float vein = max(1. - smoothstep(.010, .014 + w, x), 1. - smoothstep(.004, .009 + w, side)); base = mix(base * (.86 + .22 * sin(x * 30. + y * 22.) * sin(y * 26.) + .25 * smoothstep(.62, .40, y)), vWhite, vein * .6 + .35 * smoothstep(.45, .36, y)); }`;
let body: Model | undefined;
const color = (slot: (typeof SLOTS)[number]) => `px(${MAX_BONES * 3 + SLOTS.indexOf(slot)} + (wiped ? ${SLOTS.length} : 0)).rgb`;

export const hero: HeroFile = {
  id: "nugget",
  body: { tall: 1.55, top: 1.46, thick: 0.36, wide: 0.52, stride: 0.78, swing: 34, bob: 0.045, moves: { ...PAL, kick: KICK, move: upright(PAL.move, 0.75), toss: upright(PAL.toss, 0.85), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#4d3a72", amount: 0.55 }), faces: FACES,
  async load() {
    await loadClay(); body ??= nuggetModel(); let jaw = 2, beard = 0;
    return {
      model: body, part: createBall(),
      materials(pose) { const m = clayFigures(pose, noRelief(), { rim: 0.6, iris: "#3f8a2c", vertexHead: "varying vec4 vRest; varying vec3 vLight, vWhite;", vertexMain: `${LID}vRest = vec4(position, aPart.z); vLight = ${color("trim")}; vWhite = ${color("second")};`, fragmentHead: "varying vec4 vRest; varying vec3 vLight, vWhite;", fragmentColor: CRUMBS }); m.uniforms.uGrain = { value: noGrain() }; m.uniforms.uGrainDepth.value = 0; return [m]; },
      pose(p, skeleton, m) {
        const chew = m.act === "cheer" || m.act === "turned" ? 9 * Math.max(0, Math.sin(m.tick * 1.7)) : 0; jaw += ((JAW[m.act] ?? 3) + chew - jaw) * 0.7; p[skeleton.slot("jaw")] += jaw;
        // The parsley nods behind his steps, and his moustache dances when he is glad.
        p[skeleton.slot("plume")] -= Math.min(30, m.speed * 5) + 8 * Math.sin(m.tick * 0.9); beard += ((m.act === "cheer" || m.act === "swapIn" ? 12 : m.act === "squashed" ? -14 : 0) - beard) * 0.5; p[skeleton.slot("beard") + 2] += beard * Math.sin(m.tick * 1.9);
        // While he is a ball, he is inside it.
        if (m.shot?.act === "roll") { scaleBone(p, skeleton, "body", 0.55, 0.45, 0.55); }
      },
    };
  },
};
