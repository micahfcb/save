/** The Mirror Fair at night: a hall of tall mirrors in golden frames, a roof of light strings, a polished floor with all of the lamps in it, and a great wheel behind the jail. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createPies } from "../../bosses/copycat/pies.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { share } from "../../share.ts";
import { createAway } from "../away.ts";
import { drawGrain } from "../chalk/grain.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createSky } from "./fair.ts";
import { createFloor } from "./floor.ts";
import { KEY } from "./light.ts";
import { stuff } from "./stuff.ts";
import { buildRing, buildRoof, buildThings, buildWheel, drumsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", round = low ? 0.5 : tier === "mid" ? 0.85 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const grain = keep(share("paper grain", () => drawGrain(tier === "high" ? 8 : low ? 2 : 4))).value; await rest(0.25);
    const material = keep(stuff(grain, drumsOf(spec))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, round)), material); things.name = "things"; await rest(0.4);
    const ring = new Mesh(keep(buildRing(round)), material); ring.name = "ring"; drawSectors(ring); const roof = new Mesh(keep(buildRoof(round)), material); roof.name = "roof"; roof.frustumCulled = false; await rest(0.6); const wheel = new Mesh(keep(buildWheel(round)), material); wheel.name = "wheel"; wheel.frustumCulled = false; await rest(0.7);
    const floor = keep(createFloor(grain, spec, low)); await rest(0.8); const sky = keep(createSky()), pies = keep(createPies(6, tier, grain)); await rest(0.85);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.4)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, ring, roof, wheel, pies.root, home.root);
    return {
      root, bytes: homeModels.bytes + floor.bytes, glow: 0.17, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.24, 0.94, 0.79); look.uFillUp.value.setRGB(0.26, 0.36, 0.56); look.uFillDown.value.setRGB(0.28, 0.16, 0.27); look.uFront.value.setRGB(0.36, 0.31, 0.36); look.uRimColor.value.setRGB(1.35, 0.80, 0.62);
        look.uHazeColor.value.setRGB(0.012, 0.021, 0.061); look.uHazeKey.value.setRGB(0.07, 0.025, 0.065); look.uHaze.value.set(0.008, 26, 0.30); look.uSkyLow.value.setRGB(0.52, 0.27, 0.32); look.uSkyHigh.value.setRGB(0.10, 0.07, 0.22);
        look.uShadeTint.value.setRGB(0.99, 0.94, 1.10); look.uLightTint.value.setRGB(1.04, 1, 0.94); look.uGrade.value.set(1.14, 1.06, 0.30, 1); look.uShadeInk.value.set(0.035, 0.012, 0.055, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); pies.waves(state, dt, time); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
