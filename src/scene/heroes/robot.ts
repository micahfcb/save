/**
 * The wind-up robot as a hero: pressed tin in teal, a big key on his back, and green slime in the volcano on his head.
 * His power: he bows, the volcano says "blub", and a lump of slime flies over every lid and splashes far around.
 */
import { DataTexture } from "three";
import { PAL } from "../cast/moves/index.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import type { Clip } from "../cast/skeleton.ts";
import { createSlime } from "./robot/slime.ts";
import { boing, FACES, FLAT, LID, loadBody, scaleBone, upright } from "./shared/body.ts";
import type { HeroFile } from "./types.ts";

/** `skin` is the gold of the team's star, `hair` the pale crack. */
const CLAY: Colors = { main: "#2f9a96", skin: "#f6c02e", second: "#f0e6cc", accent: "#9fdc36", third: "#27406f", trim: "#f0e6cc", shoe: "#27406f", white: "#f7efda", dark: "#17172a", mouth: "#17202e", tongue: "#d9708a", eye: "#fbf6dc", cape: "#0f4a55", lining: "#9fdc36", hair: "#fffaf0", metal: "#b9c2c9" };
/** A deep bow that points the volcano at them, and the recoil. */
const KICK: Clip = { keys: [
  [0, { body: [30, 0, 0], head: [34, 0, 0], arms: [-50, 40, 0], fores: [30, 0, 0], legL: [20, 14, 0], legR: [-30, 10, 0], feet: [30], size: [1.12, 0.9, 1.1] }],
  [0.1, { body: [12, 0, 0], head: [10, 0, 0], arms: [-20, 70, 0], fores: [20, 0, 0], legL: [30, 14, 0], legR: [-20, 12, 0], feet: [34], size: [0.94, 1.1, 0.96], at: [0, 0.05, -0.04] }],
  [0.3, { body: [-6, 0, 0], head: [-4, 0, 0], arms: [24, 40, 0], fores: [50, 0, 0], legs: [0, 10, 0], feet: [34] }]] };
/** How far his jaw hangs down, in degrees. */
const JAW: Partial<Record<string, number>> = { idle: 3, move: 6, kick: 24, cheer: 20, swapIn: 24, toss: 22, spin: 16, grab: 2, carry: 8, squashed: 20, turned: 12, carried: 26, flying: 26, catchAndSlam: 2 };

/** Printed sheet: a pale line runs around each face of the head. vTin: place, 1 tin or 2 bare sheet or 3 slime. vWay: how a side lies. */
const PRINT = /* glsl */ `
  if (vTin.w > .5 && vTin.w < 1.5 && vTin.y > .80) {
    vec3 a = abs(vWay); vec2 f = a.z > a.x ? vec2(vTin.x, .335) : vec2(vTin.z, .235), q = abs(vec2(f.x, vTin.y - 1.02)) - vec2(f.y, .21) + .085; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .042, w = fwidth(d) + .001, on = (1. - smoothstep(.0055, .0055 + w, abs(d))) * smoothstep(.6, .75, max(a.x, a.z)) * (vWay.z > .5 ? 0. : 1.);
    base = mix(base, vec3(.86, .80, .62) * mix(1., .55, vCrook2), on * .9);
  }`;
/** Sheet mirrors the sky. Slime is wet and glows a little where it is thin. */
const SHINE = /* glsl */ `
  if (vTin.w > .5) {
    vec3 r = reflect(-v, nn), sky = skyMirror(r, .16); float side = smoothstep(.66, .82, dot(r, front)); sky = mix(uFillDown * 1.1 + uFront * .25, sky * .9, smoothstep(-.12, .02, r.y)) + (uFront * 1.6 + uKeyColor * .3) * side; float skin = .05 + .42 * pow(1. - ndv, 4.);
    if (vTin.w > 2.5) col = mix(col, base * (light * .6 + .45), .5) + (uFront * 2. + uKeyColor) * smoothstep(.86, .92, dot(r, front)) * .5 + sky * skin * .6;
    else { float bare = step(1.5, vTin.w); col = mix(col + sky * skin * mix(.5, 1., shade), col * .42 + sky * base * 1.25 * mix(.35, 1., shade), bare); }
  }`;
let smooth: DataTexture | undefined;
/** The grain of the clay is for fingers. Pressed sheet has none. */
const plain = () => { if (!smooth) { smooth = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); smooth.needsUpdate = true; } return smooth; };

export const hero: HeroFile = {
  id: "robot",
  body: { tall: 1.46, top: 1.6, thick: 0.26, wide: 0.46, stride: 0.7, swing: 32, bob: 0.035, moves: { ...PAL, kick: KICK, move: upright(PAL.move, 0.8), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }), faces: FACES,
  async load() {
    const { model, relief } = await loadBody("hero-robot"); let wound = 0, jaw = 4, speed = 0;
    return {
      model, part: createSlime(),
      materials(pose) {
        const m = clayFigures(pose, relief, {
          rim: 1.1, iris: "#2b5f73", vertexHead: "varying vec4 vTin; varying vec3 vWay; varying float vCrook2;",
          vertexMain: LID + "float s_ = aPart.x; bool in_ = aPart.y < .5; vTin = vec4(position, !in_ ? 0. : abs(s_ - 2.) < .5 || abs(s_ - 4.5) < .6 ? 1. : abs(s_ - 12.) < .5 ? 2. : abs(s_ - 13.) < .5 ? 3. : 0.); vWay = normal; vCrook2 = mod(floor(look2.w / 2.), 2.); if (vTin.w > .5) gloss = .72;",
          fragmentHead: "varying vec4 vTin; varying vec3 vWay; varying float vCrook2;", fragmentColor: PRINT, fragmentEnd: SHINE,
        });
        m.uniforms.uGrain = { value: plain() }; m.uniforms.uGrainDepth.value = 0; return [m];
      },
      pose(p, skeleton, m) {
        const slow = m.act === "squashed" || m.act === "carried", chew = m.act === "cheer" || m.act === "turned" ? 9 * Math.max(0, Math.sin(m.tick * 1.7)) : 0; jaw += ((JAW[m.act] ?? 5) + chew - jaw) * 0.7; p[skeleton.slot("jaw")] += jaw;
        // The key turns with everything he does, in clicks like a clock. After the shot it whirls.
        speed += ((slow ? 0 : m.act === "kick" ? 58 : m.act === "spin" ? 46 : 9 + 3.4 * Math.min(8, m.speed)) - speed) * 0.4; if (m.fresh) wound = (wound + speed) % 360; p[skeleton.slot("key") + 2] += wound;
        const head = skeleton.slot("head"); if (!slow && m.act !== "kick") p[head + 2] += 3 * (m.tick % 6 < 3 ? 1 : -1);
        if (m.act === "kick") scaleBone(p, skeleton, "head", 1 + 0.10 * (1 - boing(m.t, 0.3)));
      },
    };
  },
};
