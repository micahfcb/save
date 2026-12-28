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
const CLAY: Colors = { main: "#df222e", skin: "#f6c02e", second: "#f8ecd0", accent: "#06aebc", third: "#ff7313", trim: "#06aebc", shoe: "#37303f", white: "#fff6e2", dark: "#141c35", mouth: "#3a0d26", tongue: "#ff7da6", eye: "#fffdf4", cape: "#0f8f9c", lining: "#06aebc", hair: "#fffaf0", metal: "#e9e4ee" };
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
        // The feet are the drive wheels. A fist turns the other way in bone space.
        const zoom = m.shot?.act === "zoom", skid = m.shot?.act === "skid";
        down += ((zoom ? 1 : skid ? 0.65 : 0) - down) * 0.74;
        if (m.fresh) roll = (roll + (zoom ? 137 : m.speed * 21)) % 360;
        for (const s of ["L", "R"]) add("foot" + s, roll);
        if (down > 0.02) {
          // Blend out the asymmetric kick. Both knuckles reach the front axle together
          // and the leg links fold under the engine. The head stays level through a skid.
          const fold = (bone: string, a: number, b = 0, c = 0) => {
            const i = skeleton.slot(bone);
            p[i] += down * (a - p[i]);
            p[i + 1] += down * (b - p[i + 1]);
            p[i + 2] += down * (c - p[i + 2]);
          };
          const bank = Math.max(-6, Math.min(6, -m.aside * 0.83));
          fold("body", 71, skid ? 17 : 0, bank);
          fold("head", -64, skid ? -15 : 0, -bank * 0.7);
          fold("jaw", 8);
          for (const s of ["L", "R"]) {
            fold("arm" + s, 121, 3);
            fold("fore" + s, -4);
            fold("leg" + s, 28, 12);
            fold("foot" + s, roll);
            fold("hand" + s, -roll, 0, skid ? -23 : 0);
          }
          const at = skeleton.slot("body", 3);
          p[at + 1] -= 0.032 * down;
          p[at + 2] -= 0.135 * down;
        }
        // The two ear vanes perk up on takeoff, then fold back as the boost hits.
        const perk = m.act === "cheer" ? 24 : m.act === "kick" ? 19 * Math.sin(Math.PI * m.k) : m.act === "turned" ? -12 : 0;
        const sweep = perk - 18 * down - Math.min(10, m.speed * 1.2);
        for (const side of [1, -1]) {
          const flutter = Math.sin(m.tick * 0.94 + side) * (2 + 4 * down);
          add(side > 0 ? "finL" : "finR", sweep + flutter, -side * (15 + 13 * down), -side * (4 + 3 * flutter));
        }
        // The helmet slides about on his head.
        swing += (Math.max(-1, Math.min(1, m.ahead / 7)) - swing) * 0.35; add("hat", 10 * swing + 4 * Math.sin(m.tick * 0.8), 0, 8 * Math.sin(m.tick * 0.55) + 12 * Math.max(-1, Math.min(1, m.aside / 7))); if (m.act === "squashed" || m.act === "carried") { const i = skeleton.slot("hat", 3); p[i + 1] -= 0.08; p[i + 2] += 0.2; add("hat", 40); }
      },
    };
  },
};
