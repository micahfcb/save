/** World 2: a printed comic page that lies flat like a town, under one hard lamp. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { createMoving } from "../../home/moving.ts";
import { loadPack, look } from "../../kit.ts";
import type { WorldModule } from "../types.ts";
import { createPage } from "./page.ts";
import { lookOf } from "./looks.ts";
import { loadPrints } from "./print.ts";
import { createSky } from "./sky.ts";
import { createThings } from "./things.ts";

/** Toward the lamp: front right. The black shades on the page are drawn for it, see AROUND and HIGH in art/world/comic.py. */
const around = 0.86, high = 0.6, KEY: [number, number, number] = [Math.sin(around) * Math.cos(high), Math.sin(high), Math.cos(around) * Math.cos(high)];

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, setup, rest }) => {
  const style = lookOf(setup.round);
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  keep({ dispose() { look.uFarCrook.value.set(0, 0, 0, 0); } });
  const loading = Promise.all([loadHome(tier), loadPack("models/world/comic").then(keep), loadPrints(tier).then((p) => { made.push(p.page, p.things, p.paper); return p; })]); loading.catch(() => {});
  // `rest` throws when the player has chosen another level in the meantime. Then everything that exists so far is freed.
  try {
    await rest(0.1); const [homeModels, pack, prints] = await loading; await rest(0.4);
    const moving = createMoving(spec), home = keep(createHome(homeModels, spec, 0.14)); await rest(0.6);
    const things = keep(createThings(pack, prints, style, spec, moving.things)); await rest(0.8);
    const page = keep(createPage(prints, style, moving.things, tier)), sky = keep(createSky(style.sky)); root.add(sky.mesh, page.mesh, things.root, home.root);
    if (style.extra) root.add(keep(style.extra(prints)).root);
    return {
      root, bytes: prints.bytes + homeModels.bytes, glow: style.glow,
      light() { look.uKey.value.set(...KEY); style.light(); },
      frame(dt, state, events, _alpha, time) { moving.frame(dt, state, events); home.frame(dt, state, events, time); things.frame(events); page.frame(); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
