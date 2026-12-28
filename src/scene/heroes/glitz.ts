/**
 * Princess Glitz: Madame Glitz as a hero, small and sweet, in sequins and a tutu.
 * Her power: she glides on her toes, turning, and a ring of hearts and stars opens around her. Whoever it reaches has to dance until he is dizzy (sim/powers/glitz.ts, glitz/ring.ts).
 */
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Model } from "../cast/pack.ts";
import { clayFigures, MAX_BONES, paint, SLOTS, type Colors } from "../cast/rig.ts";
import type { Clip } from "../cast/skeleton.ts";
import { createRing } from "./glitz/ring.ts";
import { glitzModel, STUFF } from "./glitz/shape.ts";
import { FACES, FLAT, LID, upright } from "./shared/body.ts";
import { noGrain, noRelief } from "./shared/maker.ts";
import type { HeroFile } from "./types.ts";

/** `main` the sequins, `skin` the gold of the team, `accent` her powdered face, `second` the light tulle, `third` deep pink, `hair` lilac sugar, `cape` and `lining` her cape. */
const CLAY: Colors = { main: "#ff6bae", skin: "#f3b72f", second: "#ffd9ea", accent: "#ffcfe0", third: "#ff5c9e", trim: "#fff0f8", shoe: "#ff4f98", white: "#fffafd", dark: "#2a1038", mouth: "#7a1648", tongue: "#ff7f9e", eye: "#fffafc", cape: "#ff4f9e", lining: "#8a3fc8", hair: "#cfa6ff", metal: "#e9e4f2" };
/** A pirouette: one arm up, one foot at the other knee, twice around. */
const turnTo = (yaw: number, up = 1): object => ({ body: [0, yaw, 0], arms: [20, 150 * up, 0], fores: [10, 0, 0], legs: [4, 4, 0], size: [0.96, 1.06, 0.96] });
const KICK: Clip = { keys: [[0, { body: [6, 0, 0], arms: [10, 60, 0], fores: [30, 0, 0], legs: [0, 10, 0], size: [1.05, 0.93, 1.05] }], [0.1, turnTo(120, 0.7)], [0.26, turnTo(300)], [0.42, turnTo(480)], [0.58, turnTo(660)], [0.72, turnTo(720, 0.75)], [0.95, { body: [0, 720, 0], arms: [30, 80, 0], fores: [20, 0, 0], legs: [0, 12, 0], size: [1, 1, 1] }]] } as Clip;
const JAW: Partial<Record<string, number>> = { idle: 2, move: 6, kick: 20, cheer: 22, swapIn: 20, toss: 18, spin: 14, squashed: 18, turned: 10, carried: 22, flying: 22 };
/** Sequins, tulle and sugar, on the rest pose. */
const STUFFS = /* glsl */ `
  if (abs(vRest.w - ${STUFF.sequin}.) < .5) {
    vec3 q = vRest.xyz - vec3(0., .8, 0.); float row = q.y / .062, a = atan(q.x, q.z), ring = max(.12, sqrt(max(0., .194 - q.y * q.y))); vec2 u = vec2(a * floor(ring * 6.2832 / .068) / 6.2832, row); u.x += .5 * mod(floor(u.y), 2.); vec2 c = floor(u), f = fract(u) - vec2(.5, .62), h = fract(sin(vec2(dot(c, vec2(12.9, 78.2)), dot(c, vec2(39.3, 11.1)))) * 43758.5); float near1 = 1. - smoothstep(.25, .8, max(fwidth(u.y), fwidth(q.y / .062)));
    base = mix(base, mix(base * (.72 + .5 * h.x), vLight, smoothstep(.72, 1., h.y) * (.45 + .25 * sin(uTime * 1.1 + h.x * 6.3))) * (1. - .35 * smoothstep(.34, .52, length(f))), near1);
    float face = 1. - smoothstep(.86, .98, length(vec2(q.x / .375, (q.y - .02) / .335)) + step(q.z, 0.) * 9.); base = mix(base, vWhite, face);
  } else if (abs(vRest.w - ${STUFF.tulle}.) < .5) { vec2 u = vec2(atan(vRest.x, vRest.z) * 9., (length(vRest.xz) + vRest.y) * 13.), c = floor(u), h = fract(sin(vec2(dot(c, vec2(12.9, 78.2)), dot(c, vec2(39.3, 11.1)))) * 43758.5); base *= .95 + .08 * sin(atan(vRest.x, vRest.z) * 46.); base = mix(base, vLight, (1. - smoothstep(.10, .20, length(u - c - .3 - .4 * h))) * step(.5, h.x) * .9); }
  else if (abs(vRest.w - ${STUFF.sugar}.) < .5) { float w = sin(vRest.y * 34. + sin(vRest.x * 13.) * 2. + sin(vRest.z * 11.) * 2.); base = mix(base, vLight, .22 + .22 * w); }`;
let body: Model | undefined;
const color = (slot: (typeof SLOTS)[number]) => `px(${MAX_BONES * 3 + SLOTS.indexOf(slot)} + (wiped ? ${SLOTS.length} : 0)).rgb`;

export const hero: HeroFile = {
  id: "glitz",
  body: { tall: 1.55, top: 1.5, thick: 0.40, wide: 0.52, stride: 0.72, swing: 30, bob: 0.05, moves: { ...PAL, kick: KICK, move: upright(PAL.move, 0.7), toss: upright(PAL.toss, 0.85), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#4d3a72", amount: 0.55 }), faces: FACES,
  async load() {
    await loadClay(); body ??= glitzModel(); let jaw = 2, flare = 0;
    return {
      model: body, part: createRing(),
      materials(pose) { const m = clayFigures(pose, noRelief(), { rim: 0.6, iris: "#8a4fd6", vertexHead: "varying vec4 vRest; varying vec3 vLight, vWhite;", vertexMain: `${LID}vRest = vec4(position, aPart.z); vLight = ${color("trim")}; vWhite = ${color("accent")};`, fragmentHead: "varying vec4 vRest; varying vec3 vLight, vWhite;", fragmentColor: STUFFS }); m.uniforms.uGrain = { value: noGrain() }; m.uniforms.uGrainDepth.value = 0; return [m]; },
      pose(p, skeleton, m) {
        const sing = m.act === "cheer" || m.act === "turned" ? 9 * Math.max(0, Math.sin(m.tick * 1.7)) : 0; jaw += ((JAW[m.act] ?? 3) + sing - jaw) * 0.7; p[skeleton.slot("jaw")] += jaw;
        // Bun and curls swing behind her steps, and the tutu sways.
        p[skeleton.slot("bun")] -= Math.min(16, m.speed * 2.4) + 4 * Math.sin(m.tick * 0.9); p[skeleton.slot("curls")] += Math.min(14, m.speed * 2); p[skeleton.slot("curls") + 2] += 6 * Math.sin(m.tick * 0.8); flare += ((m.act === "cheer" ? 8 : m.speed > 1 ? 5 : 2) - flare) * 0.4; p[skeleton.slot("tutu") + 2] += flare * Math.sin(m.tick * 1.3); p[skeleton.slot("tutu")] += flare * 0.5 * Math.cos(m.tick * 1.1);
      },
    };
  },
};
