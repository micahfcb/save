/** World 13: the Night Bedroom. The rug before a bed at night, seen by somebody as small as a toy. The jail stands under the bed. Everything is real and soft: pile, plush, knitted wool, painted wood, shiny plastic. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { share } from "../../share.ts";
import { createAway } from "../away.ts";
import { drawGrain } from "../chalk/grain.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFloor, drawPile, paintPlan } from "./floor.ts";
import { KEY } from "./light.ts";
import { createMovers } from "./remote.ts";
import { createRoom } from "./room.ts";
import { moving, stuff } from "./stuff.ts";
import { buildRoom, buildThings, pillowsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", even = tier === "high" ? 8 : low ? 2 : 4, round = low ? 0.65 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const grain = keep(share("paper grain", () => drawGrain(even))).value; await rest(0.2); const pile = keep(drawPile(even)); await rest(0.35); const plan = keep(paintPlan(TIERS[tier].picture, spec)); plan.anisotropy = even; await rest(0.55);
    const material = keep(stuff(grain, pillowsOf(spec))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, round)), material); await rest(0.7); const room = new Mesh(keep(buildRoom(round)), material); things.name = "things"; room.name = "room"; things.frustumCulled = false; drawSectors(room); await rest(0.8);
    const floor = keep(createFloor(plan, pile)), sky = keep(createRoom()), movers = keep(createMovers(spec, keep(moving(grain)), round)); await rest(0.85);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, room, home.root, ...movers.meshes);
    return {
      root, bytes: homeModels.bytes, glow: 0.17, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.30, 0.98, 0.62); look.uFillUp.value.setRGB(0.24, 0.31, 0.58); look.uFillDown.value.setRGB(0.24, 0.20, 0.24); look.uFront.value.setRGB(0.27, 0.27, 0.36); look.uRimColor.value.setRGB(0.55, 0.85, 1.65);
        look.uHazeColor.value.setRGB(0.075, 0.095, 0.24); look.uHazeKey.value.setRGB(0.24, 0.17, 0.16); look.uHaze.value.set(0.007, 20, 0.34); look.uSkyLow.value.setRGB(0.26, 0.24, 0.42); look.uSkyHigh.value.setRGB(0.09, 0.12, 0.32);
        look.uShadeTint.value.setRGB(0.94, 0.98, 1.10); look.uLightTint.value.setRGB(1.03, 1, 0.96); look.uGrade.value.set(1.12, 1.05, 0.30, 1); look.uShadeInk.value.set(0.012, 0.012, 0.045, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); movers.frame(dt, state, time); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
