/** World 12: the Star Room. A planetarium at night: a velvet carpet with a map of the sky, rows of plum seats, brass telescopes, a star projector, and a dome full of stars above a small dark city. Nothing is downloaded. */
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
import { createCarpet, paintPlan } from "./carpet.ts";
import { createDome } from "./dome.ts";
import { KEY } from "./light.ts";
import { createPlanets } from "./planets.ts";
import { stuff } from "./stuff.ts";
import { buildGreat, buildRoom, buildThings, drumsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", even = tier === "high" ? 8 : low ? 2 : 4, round = low ? 0.62 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const grain = keep(share("paper grain", () => drawGrain(even))).value; await rest(0.25); const plan = keep(paintPlan(TIERS[tier].picture, spec)); plan.anisotropy = even; await rest(0.55);
    const material = keep(stuff(grain, drumsOf(spec))), turning = keep(stuff(grain, [], true)), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, round)), material); await rest(0.65);
    const room = new Mesh(keep(buildRoom(round)), material), great = new Mesh(keep(buildGreat(low ? 0.5 : 1)), turning); things.name = "things"; room.name = "room"; great.name = "great planets"; great.frustumCulled = false; drawSectors(room); await rest(0.8);
    const floor = keep(createCarpet(plan, grain, tier)), sky = keep(createDome(tier)), planets = keep(createPlanets(spec, low ? 0.55 : 1));
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, room, great, planets.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.2, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(0.98, 0.98, 1.22); look.uFillUp.value.setRGB(0.36, 0.38, 0.72); look.uFillDown.value.setRGB(0.24, 0.17, 0.36); look.uFront.value.setRGB(0.40, 0.36, 0.42); look.uRimColor.value.setRGB(1.15, 0.72, 0.52);
        look.uHazeColor.value.setRGB(0.15, 0.06, 0.24); look.uHazeKey.value.setRGB(0.28, 0.16, 0.34); look.uHaze.value.set(0.005, 26, 0.22); look.uSkyLow.value.setRGB(0.62, 0.34, 0.36); look.uSkyHigh.value.setRGB(0.09, 0.10, 0.38);
        look.uShadeTint.value.setRGB(0.98, 0.97, 1.08); look.uLightTint.value.setRGB(1.04, 1, 0.97); look.uGrade.value.set(1.12, 1.05, 0.34, 1); look.uShadeInk.value.set(0.010, 0.008, 0.050, 0);
      },
      frame(dt, state, events, alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); planets.frame(dt, state, events, alpha); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
