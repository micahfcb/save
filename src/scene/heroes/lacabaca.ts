/**
 * Lacabaca as a hero: a small painted wooden cow bus on two wheels, with one flower horn and a cape.
 * His power: he beeps, and a road of notes rolls out before him, carries up to four crooks away and drops them, dizzy (sim/powers/lacabaca.ts, lacabaca/road.ts).
 */
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Model } from "../cast/pack.ts";
import { clayFigures, MAX_BONES, paint, SLOTS, type Colors } from "../cast/rig.ts";
import type { Clip } from "../cast/skeleton.ts";
import { createRoad } from "./lacabaca/road.ts";
import { lacabacaModel, STUFF } from "./lacabaca/shape.ts";
import { FACES, FLAT, LID, scaleBone, upright } from "./shared/body.ts";
import { noGrain, noRelief } from "./shared/maker.ts";
import type { HeroFile } from "./types.ts";

/** `skin` is the gold of the team, `second` the blue of his patches, `third` his belt, `lining` his windows. */
const CLAY: Colors = { main: "#ffebbd", skin: "#efb42c", second: "#233565", accent: "#f9847d", third: "#007267", trim: "#9fce3d", shoe: "#1d2440", white: "#fffaf0", dark: "#120d1e", mouth: "#5a1230", tongue: "#b04470", eye: "#fbf8ee", cape: "#d83d2b", lining: "#27407e", hair: "#fffaf0", metal: "#e9ae58" };
/** He draws his head back, and beeps with all of himself. */
const beep = (tip: number) => ({ body: [-10, 0, tip], head: [-14, 0, -tip], arms: [-34, 48, 0], fores: [24, 0, 0], legL: [26, 12, 0], legR: [14, 12, 0], feet: [8], size: [1.12, 0.94, 1.14], at: [0, 0.02, -0.04] });
const KICK: Clip = { keys: [[0, { body: [14, 0, 0], head: [16, 0, 0], arms: [30, 14, 0], fores: [30, 0, 0], legs: [8, 10, 0], size: [0.94, 1.08, 0.94] }], [0.09, beep(5)], [0.18, beep(-5)], [0.27, beep(5)], [0.36, beep(-5)], [0.5, { body: [5, 0, 0], arms: [10, 34, 0], fores: [26, 0, 0], legs: [0, 10, 0], size: [1.08, 1.0, 1.08] }]] } as Clip;
/** How far his jaw hangs down, in degrees. */
const JAW: Partial<Record<string, number>> = { idle: 3, move: 8, kick: 30, cheer: 24, swapIn: 24, toss: 22, spin: 16, grab: 3, carry: 7, squashed: 18, turned: 12, carried: 26, flying: 26, catchAndSlam: 3 };
/** Patches, grain and the painted diamond border stay put as the cape swings. */
const COW = /* glsl */ `if (abs(vRest.w - ${STUFF.cow}.) < .5 && vEye.w < .5) { vec3 q = vRest.xyz * 4.3 + vec3(2.1, .3, 1.2); float k = sin(q.x * 1.7 + sin(q.z * 1.3) * 1.4) + sin(q.y * 1.9 + sin(q.x * 1.1 + 2.) * 1.3) + sin(q.z * 1.6 + sin(q.y * 1.5) * 1.5), w = fwidth(k) + .02; base = mix(base, vPatch, smoothstep(.5 - w, .5 + w, k)); }
  if (vEye.w < .5) {
    vec3 p = vRest.xyz;
    float rings = p.y*114.+sin(15.*p.x+12.*p.z)+1.8*cos(8.*p.y-17.*p.x);
    base *= .96+.078*cos(rings)+.048*sin(rings*2.);
    if (abs(vRest.w - ${STUFF.border}.)<.5) {
      float a = atan(p.x,-p.z);
      float d = abs(fract(a*4.6)-.5)*2.+abs(p.y-.45)*15.;
      base = mix(base,vec3(.99,.51,.036),1.-smoothstep(.55,.71,d));
      base = mix(base,vec3(.05,.32,.17),1.-smoothstep(.20,.38,d));
    }
  }`;
let body: Model | undefined;

export const hero: HeroFile = {
  id: "lacabaca",
  body: { tall: 1.55, top: 1.5, thick: 0.34, wide: 0.54, stride: 0.7, swing: 30, bob: 0.035, moves: { ...PAL, kick: KICK, move: upright(PAL.move, 0.75), toss: upright(PAL.toss, 0.85), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }), faces: FACES,
  async load() {
    await loadClay(); body ??= lacabacaModel(); let jaw = 4, roll = 0, flap = 0;
    return {
      model: body, part: createRoad(),
      materials(pose) { const m = clayFigures(pose, noRelief(), { rim: 0.6, iris: "#1d4fb0", vertexHead: "varying vec4 vRest; varying vec3 vPatch;", vertexMain: `${LID}vRest = vec4(position, aPart.z); vPatch = px(${MAX_BONES * 3 + SLOTS.indexOf("second")} + (wiped ? ${SLOTS.length} : 0)).rgb;`, fragmentHead: "varying vec4 vRest; varying vec3 vPatch;", fragmentColor: COW }); m.uniforms.uGrain = { value: noGrain() }; m.uniforms.uGrainDepth.value = 0; return [m]; },
      pose(p, skeleton, m) {
        const chew = m.act === "cheer" || m.act === "turned" ? 9 * Math.max(0, Math.sin(m.tick * 1.7)) : 0; jaw += ((JAW[m.act] ?? 4) + chew - jaw) * 0.7; p[skeleton.slot("jaw")] += jaw;
        // His wheels turn with the way, his ears fly behind him.
        if (m.fresh) roll = (roll + m.speed * 13) % 360; for (const f of ["footL", "footR"]) p[skeleton.slot(f)] += roll; flap += (Math.min(1, m.speed / 6) - flap) * 0.35; const wave = 10 * Math.sin(m.tick * 0.9) * (0.4 + flap), ear = m.act === "squashed" ? -40 : 22 * flap + (m.act === "cheer" ? 25 : 0); p[skeleton.slot("earL") + 2] += ear + wave; p[skeleton.slot("earR") + 2] -= ear + wave;
        // The horn swells with every beep.
        if (m.act === "kick" && m.shot) { const k = m.t < 0.5 ? 1.35 + (m.tick % 2 ? 0.25 : 0) : 1; scaleBone(p, skeleton, "horn", k, k, k); }
      },
    };
  },
};
