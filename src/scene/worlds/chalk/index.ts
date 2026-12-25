/** World 7: the chalk board. A round blackboard lies in a classroom, warm light falls on it through tall windows, and everything in it is chalk, slate and wood. Nothing is downloaded. */
import { Group, Mesh, Vector4 } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createSwing } from "../mosaic/stuff.ts";
import { createRays, type Ray } from "../mosaic/water.ts";
import { drawBoards } from "./drawings.ts";
import { createFloor, paintPlan } from "./floor.ts";
import { drawGrain } from "./grain.ts";
import { KEY } from "./light.ts";
import { createDust, createRoom } from "./room.ts";
import { stuff } from "./stuff.ts";
import { buildRoom, buildThings, pegsOf, spongesOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", side = TIERS[tier].picture, smooth = tier === "high" ? 8 : low ? 2 : 4, /** Place, how much is gone, height. */ pegs = pegsOf(spec).map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)), loading = loadHome(tier); loading.catch(() => {});
  try {
    const grain = keep(drawGrain(smooth)); await rest(0.2); const drawn = keep(drawBoards(smooth)); await rest(0.45); const plan = keep(paintPlan(side, spec)); plan.anisotropy = smooth; await rest(0.65);
    const material = keep(stuff(drawn, grain, spongesOf(spec), pegs)), swing = createSwing(material), things = new Mesh(keep(buildThings(spec)), material), room = new Mesh(keep(buildRoom()), material); things.name = "things"; room.name = "room"; drawSectors(room); await rest(0.8);
    const floor = keep(createFloor(plan, grain, pegs, !low)), sky = keep(createRoom()), dust = keep(createDust(low ? 60 : 160));
    // Without the last pass the light is added after the tone curve, and so it counts for more (README, rule 20).
    const thin = tier === "high" ? 1 : 0.3, beams = keep(createRays([[-9, 7, 5], [-1, 1, 6], [8, -6, 5], [13, 9, 5]].map(([x, z, wide]): Ray => ({ from: [x + KEY[0] * 34, KEY[1] * 34, z + KEY[2] * 34], to: [x, 0, z], wide, color: [0.085 * thin, 0.07 * thin, 0.045 * thin] }))));
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, room, beams.mesh, dust.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.12, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.42, 1.22, 0.92); look.uFillUp.value.setRGB(0.36, 0.38, 0.42); look.uFillDown.value.setRGB(0.24, 0.22, 0.20); look.uFront.value.setRGB(0.42, 0.41, 0.42); look.uRimColor.value.setRGB(1.1, 0.98, 0.8);
        look.uHazeColor.value.setRGB(0.60, 0.37, 0.30); look.uHazeKey.value.setRGB(0.95, 0.68, 0.48); look.uHaze.value.set(0.006, 26, 0.22); look.uSkyLow.value.setRGB(0.80, 0.72, 0.60); look.uSkyHigh.value.setRGB(0.74, 0.55, 0.45);
        look.uShadeTint.value.setRGB(0.96, 1, 1.03); look.uLightTint.value.setRGB(1.02, 1, 0.97); look.uGrade.value.set(1.16, 1.06, 0.25, 1); look.uShadeInk.value.set(0.006, 0.012, 0.012, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); pegs.forEach((p, i) => { p.z = state.boss?.x[`gone${i}`] ?? 0; }); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
