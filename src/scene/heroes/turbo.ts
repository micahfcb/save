/**
 * Turbo as a hero: a small racer on his back wheels, with a cape. His power: he drops on all four wheels and races in a zigzag through up to four crooks, and they fall like pins. Rules: sim/powers/turbo.ts.
 */
import { loadClay } from "../cast/clay.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Model } from "../cast/pack.ts";
import { clayFigures, paint, type Colors } from "../cast/rig.ts";
import { FACES, FLAT, LID, upright } from "./shared/body.ts";
import { noGrain, noRelief } from "./shared/maker.ts";
import { COLOR, END, FHEAD, VHEAD, VMAIN } from "./turbo/look.ts";
import { turboModel } from "./turbo/shape.ts";
import { createTrail } from "./turbo/trail.ts";
import type { HeroFile } from "./types.ts";

/** `skin` is the gold of the team's star, `lining` the helmet, `hair` the pale crack. */
const CLAY: Colors = { main: "#e0194f", skin: "#f6c02e", second: "#f8ecd0", accent: "#12a5a0", third: "#f8ecd0", trim: "#12a5a0", shoe: "#37303f", white: "#fff6e2", dark: "#2f2838", mouth: "#3a0d26", tongue: "#ff7da6", eye: "#fffdf4", cape: "#0f8f9c", lining: "#12a5a0", hair: "#fffaf0", metal: "#e9e4ee" };
const JAW: Partial<Record<string, number>> = { idle: 5, move: 8, kick: 20, cheer: 20, swapIn: 18, toss: 18, spin: 12, grab: 3, carry: 6, squashed: 14, turned: 12, carried: 20, flying: 20 };
let body: Model | undefined;

export const hero: HeroFile = {
  id: "turbo",
  body: { tall: 1.5, top: 1.6, thick: 0.34, wide: 0.56, stride: 0.75, swing: 26, bob: 0.03, moves: { ...PAL, move: upright(PAL.move, 0.8), toss: upright(PAL.toss, 0.85), squashed: upright(PAL.squashed, 1, FLAT) } },
  colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.62 }), faces: FACES,
  async load() {
    await loadClay(); body ??= turboModel(); let jaw = 6, roll = 0, swing = 0, down = 0;
    return {
      model: body, part: createTrail(),
      materials(pose) { const m = clayFigures(pose, noRelief(), { rim: 0.6, iris: "#18b6c9", vertexHead: VHEAD, vertexMain: LID + VMAIN, fragmentHead: FHEAD, fragmentColor: COLOR, fragmentEnd: END }); m.uniforms.uGrain = { value: noGrain() }; m.uniforms.uGrainDepth.value = 0; return [m]; },
      pose(p, skeleton, m) {
        const add = (bone: string, x: number, y = 0, z = 0) => { const i = skeleton.slot(bone); p[i] += x; p[i + 1] += y; p[i + 2] += z; }, chew = m.act === "cheer" || m.act === "turned" ? 8 * Math.max(0, Math.sin(m.tick * 1.7)) : 0; jaw += ((JAW[m.act] ?? 5) + chew - jaw) * 0.7; add("jaw", jaw);
        // Wheels turn with the way. In the zigzag he is a car again: down on all four, nose ahead, and he leans into the corner.
        const zoom = m.shot?.act === "zoom" ? 1 : m.shot ? 0.35 : 0; down += (zoom - down) * 0.7; if (m.fresh) roll = (roll + 8 + (m.shot ? 150 : m.speed * 12)) % 360; for (const f of ["footL", "footR"]) add(f, roll); if (m.shot) for (const f of ["handL", "handR"]) add(f, roll);
        if (down > 0.02) { add("body", 62 * down, 0, (m.tick % 2 ? 4 : -4) * down); add("head", -56 * down); for (const s of ["L", "R"]) { add(`arm${s}`, -58 * down); add(`leg${s}`, 30 * down); } const lift = skeleton.slot("body", 3); p[lift + 1] -= 0.05 * down; }
        // The helmet slides about on his head.
        swing += (Math.max(-1, Math.min(1, m.ahead / 7)) - swing) * 0.35; add("hat", 10 * swing + 4 * Math.sin(m.tick * 0.8), 0, 8 * Math.sin(m.tick * 0.55) + 12 * Math.max(-1, Math.min(1, m.aside / 7))); if (m.act === "squashed" || m.act === "carried") { const i = skeleton.slot("hat", 3); p[i + 1] -= 0.08; p[i + 2] += 0.2; add("hat", 40); }
      },
    };
  },
};
