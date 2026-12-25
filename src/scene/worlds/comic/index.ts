/** World 2: a printed comic page that lies flat like a town, under one hard lamp. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { createMoving } from "../../home/moving.ts";
import { loadPack, look } from "../../kit.ts";
import type { WorldModule } from "../types.ts";
import { createPage } from "./page.ts";
import { loadPrints, VIGNETTE } from "./print.ts";
import { createSky } from "./sky.ts";
import { createThings } from "./things.ts";

/** Toward the lamp: front right. The black shades on the page are drawn for it, see AROUND and HIGH in art/world/comic.py. */
const around = 0.86, high = 0.6, KEY: [number, number, number] = [Math.sin(around) * Math.cos(high), Math.sin(high), Math.cos(around) * Math.cos(high)];

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const loading = Promise.all([loadHome(tier), loadPack("models/world/comic").then(keep), loadPrints(tier).then((p) => { made.push(p.page, p.things, p.paper); return p; })]); loading.catch(() => {});
  // `rest` throws when the player has chosen another level in the meantime. Then everything that exists so far is freed.
  try {
    await rest(0.1); const [homeModels, pack, prints] = await loading; await rest(0.4);
    const moving = createMoving(spec), home = keep(createHome(homeModels, spec, 0.14)); await rest(0.6);
    const things = keep(createThings(pack, prints, spec, moving.things)); await rest(0.8);
    const page = keep(createPage(prints, moving.things, tier)), sky = keep(createSky()); root.add(sky.mesh, page.mesh, things.root, home.root);
    return {
      root, bytes: prints.bytes + homeModels.bytes, glow: 0.02,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.2, 1.1, 0.95); look.uFillUp.value.setRGB(0.5, 0.5, 0.62); look.uFillDown.value.setRGB(0.3, 0.22, 0.26); look.uFront.value.setRGB(0.5, 0.45, 0.45);
        look.uRimColor.value.setRGB(1.5, 1.35, 1.1); look.uHazeColor.value.setRGB(0.62, 0.74, 0.8); look.uHazeKey.value.setRGB(0.8, 0.78, 0.7); look.uHaze.value.set(0.016, 27, 0.5);
        look.uSkyLow.value.setRGB(0.85, 0.8, 0.68); look.uSkyHigh.value.setRGB(0.3, 0.5, 0.75); look.uGrade.value.set(1, 1, VIGNETTE, 1); look.uShadeInk.value.set(0.006, 0.004, 0.012, 1);
      },
      frame(dt, state, events, _alpha, time) { moving.frame(dt, state, events); home.frame(dt, state, events, time); things.frame(events); page.frame(); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
