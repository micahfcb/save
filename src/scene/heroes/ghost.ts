import { OIL, OIL_HEAD } from "../ghost-paint.ts";
/**
 * The Ghost as a hero: small, awake and proud, with a violet cape. Shape: art/cast/hero_ghost.py.
 * His power: he turns see-through, dashes through everything (`dash`), and scares whoever stands around him (`boo`).
 * Two draw calls at most: in the dash the second one is his depth, in the scare it is the ring.
 */
import type { Texture } from "three";
import { loadClay } from "../cast/clay.ts";
import type { Face } from "../cast/looks.ts";
import { PAL } from "../cast/moves/index.ts";
import { loadModels, type Model } from "../cast/pack.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import { sample, type Clip, type Pose, type ReadyClip } from "../cast/skeleton.ts";
import { loadPicture } from "../kit.ts";
import { KICK, long, reach } from "./cloth.ts";
import { createBoo } from "./ghost/boo.ts";
import type { HeroFile } from "./types.ts";

const CLAY: Colors = { main: "#ece3d6", skin: "#ece3d6", trim: "#f6c02e", lining: "#54407f", second: "#3a2f52", accent: "#f0a9a6", white: "#fbf6ea", mouth: "#3c1f3f", tongue: "#d97a88", eye: "#fbf7ec", dark: "#241a36", cape: "#6a4fc0" };
const DASH: Clip = { keys: [[0, { body: [66, 0, 0], head: [-46, 0, 0], hem1: [16, 0, 0], hem2: [16, 0, 0], arms: [150, 16, 0], ...long(1.25), cape1: [22, 0, 0], cape2: [12, 0, 0], hood1: [-20, 0, 0], hood2: [-60, 0, 0], size: [0.84, 0.9, 1.35], at: [0, 0.05, 0] }]] };
const scare = (s: number, tip: number): Pose => ({ body: [-8, 0, tip], head: [-8, 0, -tip], hem1: [0, 0, tip], hem2: [0, 0, -tip * 2], arms: [116, 44, 0], fores: [26, 0, 0], ...long(1.45), cape1: [60, 0, 0], cape2: [20, 0, 0], hood1: [0, 0, 0], hood2: [-50, 0, 0], size: [s * 1.06, s, s * 1.06], at: [0, 0.1, 0] });
const BOO: Clip = { keys: [[0, scare(1.34, 6)], [0.08, scare(1.42, -6)], [0.16, scare(1.36, 6)], [0.25, scare(1.32, -4)], [0.34, scare(1.12, 2)], [0.45, { body: [6, 0, 0], arms: [20, 50, 0] }]] };

/** The hem ripples in the held steps of his poses. uGhost: 1 solid to 0 see-through, and the time. */
const SHAPE = /* glsl */ `
  vCanvas = position / 1.45;
  float low = 1. - smoothstep(.05, .75, position.y), round_ = atan(position.x, position.z), loose = low * low * step(aPart.x, 3.5);
  q.xz *= 1. + loose * .09 * sin(round_ * 5. + uGhost.y * 5.); q.y += loose * .05 * sin(round_ * 4. - uGhost.y * 6.5);`;
const VEIL = /* glsl */ `
  float edge = (1. - ndv) * sqrt(1. - ndv), dark = max(step(.5, vEye.w), 1. - smoothstep(.15, .45, dot(vTint, vec3(.33)))), line = smoothstep(.26, .64, 1. - ndv) * (1. - dark);
  alpha = mix(clamp(.24 + .7 * edge + .8 * dark, 0., .96), 1., uGhost.x);
  col = mix(mix(col * .82 + vec3(.10, .16, .30) * edge, vec3(.86, 1.05, 1.25), line * .9), col, uGhost.x);`;

const glad = (mouth: Face["mouth"], lid: number, slant: number, pupil: number, brow: number, worry: number): Face => ({ mouth, lid, slant, pupil, brow, worry });
let files: Promise<{ model: Model; relief: Texture }> | undefined;
const load = () => (files ??= Promise.all([loadModels("hero-ghost"), loadPicture("models/cast/hero-ghost.webp", "mid", false), loadClay()]).then(([m, relief]) => ({ model: m.get("hero-ghost")!, relief })).catch((e) => { files = undefined; throw e; }));

export const hero: HeroFile = {
  id: "ghost",
  body: { tall: 1.45, top: 1.56, thick: 0.28, wide: 0.55, stride: 1, swing: 0, bob: 0.02, moves: { ...PAL, kick: KICK, grab: reach(PAL.grab, 1.4), carry: reach(PAL.carry, 1.55), spin: reach(PAL.spin, 1.3), toss: reach(PAL.toss, 1.4), catchAndSlam: reach(PAL.catchAndSlam, 1.5) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }),
  faces: { carry: glad("grin", 0.02, 0, 0.5, 1.2, 4), idle: glad("grin", 0.04, 0, 0.6, 0.6, 2), move: glad("grin", 0.08, -0.08, 0.56, 0.4, -6), kick: glad("shout", -0.04, 0, 0.36, 2.4, -8) },
  async load() {
    const { model, relief } = await load(), uGhost = { value: { x: 1, y: 0, z: 0 } }; let dash: ReadyClip | undefined, boo: ReadyClip | undefined, behind: { visible: boolean } | undefined, drawn = 0;
    return {
      model, part: createBoo(),
      materials(pose) {
        const common = { rim: 1.1, iris: "#5a3fa8", uniforms: { uGhost }, vertexHead: OIL_HEAD + "uniform vec3 uGhost;", shape: SHAPE, fragmentHead: OIL_HEAD + "uniform vec3 uGhost;", transparent: true }, first = clayFigures(pose, relief, { ...common, depthOnly: true }); behind = first; drawn = 0;
        return [first, clayFigures(pose, relief, { ...common, fragmentEnd: OIL + VEIL })];
      },
      pose(p, skeleton, m) {
        const act = m.act === "kick" ? m.shot?.act : undefined, one = skeleton.slot("hem1"), two = skeleton.slot("hem2"), fast = Math.max(-0.4, Math.min(1, m.ahead / 7)), beat = m.tick * 0.9;
        if (act === "dash") sample((dash ??= skeleton.clip(DASH)), m.t, p); else if (act === "boo") sample((boo ??= skeleton.clip(BOO)), m.shot!.t, p);
        // The hem trails behind him and swims.
        else if (m.act === "idle" || m.act === "move" || m.act === "carry" || m.act === "cheer") { p[one] += 12 * fast + 5 * Math.sin(beat); p[two] += 20 * fast + 11 * Math.sin(beat - 1.1); p[two + 2] -= Math.max(-24, Math.min(24, m.aside * 4)); }
        uGhost.value.x = act === "dash" ? 0 : 1; uGhost.value.y = m.time; if (++drawn > 2) behind!.visible = act === "dash";
      },
    };
  },
};
