/** Planet Park. A sunny round garden with three orbits laid into its plaza, planets clipped from hedges, balloons and flags. When all planets are in line, it is night for a moment: the chips in the stone are stars, the lamps shine, and the sun is black with a crown. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS } from "../../kit.ts";
import { share } from "../../share.ts";
import { createAway } from "../away.ts";
import { drawGrain } from "../chalk/grain.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { daylight, shine } from "./light.ts";
import { createPlanets } from "./planets.ts";
import { createPlaza, paintPlan } from "./plaza.ts";
import { createSky } from "./sky.ts";
import { stuff } from "./stuff.ts";
import { buildMirror, buildRing, buildThings, moonsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", even = tier === "high" ? 8 : low ? 2 : 4, round = low ? 0.6 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const grain = keep(share("paper grain", () => drawGrain(even))).value; await rest(0.25); const plan = keep(paintPlan(TIERS[tier].picture, spec)); plan.anisotropy = even; await rest(0.5);
    const material = keep(stuff(grain, moonsOf(spec))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, round)), material); await rest(0.62);
    const ring = new Mesh(keep(buildRing(round)), material), mirror = new Mesh(keep(buildMirror(round)), material); things.name = "things"; ring.name = "ring"; mirror.name = "mirror"; mirror.position.set(0, 0, -1); mirror.matrixAutoUpdate = true; drawSectors(ring); drawSectors(things); await rest(0.78);
    const plaza = keep(createPlaza(plan, grain)), planets = keep(createPlanets(low ? 0.8 : 1.4)), sky = keep(createSky());
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, plaza.mesh, things, ring, mirror, planets.mesh, home.root); let night = 0;
    return {
      root, bytes: homeModels.bytes, glow: 0.18, opens: true, jailOpens: true,
      light() { night = 0; daylight(); },
      frame(dt, state, events, alpha, time, eye) {
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); plaza.frame(dt, state); planets.frame(dt, state, alpha, time);
        const b = state.boss?.id === "quasar" ? state.boss : null, goal = b?.x.dark ?? 0, x = b ? b.x : state.idea?.x; night += (goal - night) * Math.min(1, dt * 12); if (Math.abs(night - goal) < 0.002) night = goal; shine(night * night * (3 - 2 * night));
        // The rules turn the lane, the mirror follows it.
        if (x?.cup !== undefined) mirror.rotation.y = -x.cup;
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
