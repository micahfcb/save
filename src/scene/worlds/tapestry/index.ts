/** World 22: the Banner Castle. A court of tapestry under a stitched sun: a carpet with a thousand flowers, striped banners, towers of cloth, walls of woven stones. Everything is warp and weft and gold thread. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { share } from "../../share.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFloor, paintPlan } from "./floor.ts";
import { createHangings } from "./hangings.ts";
import { createSky } from "./sky.ts";
import { poufsOf, stuff } from "./stuff.ts";
import { buildCastle, buildStands, buildThings } from "./things.ts";
import { KEY, drawWeave } from "./weave.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", even = tier === "high" ? 8 : low ? 2 : 4, round = low ? 0.54 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const weave = keep(share("weave", () => drawWeave(even))).value; await rest(0.2); const plan = keep(paintPlan(TIERS[tier].picture, spec)); plan.anisotropy = even; await rest(0.5);
    const material = keep(stuff(weave, poufsOf(spec.solids))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, round)), material); await rest(0.65); const castle = new Mesh(keep(buildCastle(round)), material), stands = new Mesh(keep(buildStands(round)), material); stands.name = "stands"; things.name = "things"; castle.name = "castle"; drawSectors(things); drawSectors(castle); await rest(0.8);
    const floor = keep(createFloor(plan, weave)), sky = keep(createSky(weave)), hangings = keep(createHangings(weave, !low)); await rest(0.85);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, castle, stands, hangings.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.10, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.42, 1.14, 0.74); look.uFillUp.value.setRGB(0.38, 0.46, 0.68); look.uFillDown.value.setRGB(0.42, 0.34, 0.24); look.uFront.value.setRGB(0.24, 0.23, 0.24); look.uRimColor.value.setRGB(1.10, 0.88, 0.52);
        look.uHazeColor.value.setRGB(0.62, 0.60, 0.58); look.uHazeKey.value.setRGB(1.00, 0.80, 0.48); look.uHaze.value.set(0.005, 26, 0.22); look.uSkyLow.value.setRGB(0.92, 0.74, 0.46); look.uSkyHigh.value.setRGB(0.34, 0.52, 0.86);
        look.uShadeTint.value.setRGB(0.96, 0.97, 1.08); look.uLightTint.value.setRGB(1.03, 1, 0.95); look.uGrade.value.set(1.16, 1.08, 0.24, 1); look.uShadeInk.value.set(0.05, 0.04, 0.09, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); hangings.frame(dt, state, time); /* The last picture is taken before the jail: no pole stands before the heroes. */ stands.visible = hangings.mesh.visible = state.phase !== "won"; },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
