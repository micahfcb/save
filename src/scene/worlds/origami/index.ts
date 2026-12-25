/** World 8: Paper Land. Everything is folded from single sheets, and the first light of the day comes from behind and shines through them. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFlock } from "./flock.ts";
import { createFloor } from "./floor.ts";
import { KEY } from "./light.ts";
import { drawFibers, sheet } from "./sheet.ts";
import { createSky } from "./sky.ts";
import { buildLand, buildThings, springsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const smooth = tier === "high" ? 8 : tier === "low" ? 2 : 4, loading = loadHome(tier); loading.catch(() => {});
  try {
    const fiber = keep(drawFibers(smooth)); await rest(0.3); const material = keep(sheet(fiber, springsOf(spec))), swing = createSwing(material);
    const things = new Mesh(keep(buildThings(spec)), material), land = new Mesh(keep(buildLand()), material); things.name = "things"; land.name = "land"; things.frustumCulled = false; drawSectors(land); await rest(0.6);
    const floor = keep(createFloor(fiber, spec)), sky = keep(createSky()), flock = keep(createFlock(keep(sheet(fiber, [], true)))); await rest(0.8);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, land, flock.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.14, opens: true, jailOpens: true,
      light() {
        // The ink of the shades is less blue on low and mid. There it is mixed after the tone curve, and the same ink would give a blue ring on this pale floor.
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.85, 1.22, 0.84); look.uFillUp.value.setRGB(0.25, 0.32, 0.50); look.uFillDown.value.setRGB(0.22, 0.19, 0.30); look.uFront.value.setRGB(0.27, 0.28, 0.34); look.uRimColor.value.setRGB(1.6, 1.15, 0.9);
        look.uHazeColor.value.setRGB(0.55, 0.38, 0.56); look.uHazeKey.value.setRGB(1.15, 0.74, 0.60); look.uHaze.value.set(0.011, 26, 0.30); look.uSkyLow.value.setRGB(0.80, 0.44, 0.50); look.uSkyHigh.value.setRGB(0.16, 0.20, 0.52);
        look.uShadeTint.value.setRGB(0.97, 0.99, 1.05); look.uLightTint.value.setRGB(1.02, 1, 0.98); look.uGrade.value.set(1.12, 1.08, 0.22, 1); look.uShadeInk.value.set(0.05, 0.06, tier === "high" ? 0.16 : 0.115, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); flock.frame(time); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
