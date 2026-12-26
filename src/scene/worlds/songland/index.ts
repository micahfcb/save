/** Laca Land. A valley of glazed pottery: everything is thrown on a wheel, dipped, painted with cobalt and fired, and noon shines on it. Nothing is downloaded. */
import { Group, Mesh, Vector4 } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createDrums, drumLight } from "./drums.ts";
import { createFloor } from "./floor.ts";
import { fireSurface, glaze } from "./glaze.ts";
import { KEY } from "./light.ts";
import { createSky } from "./sky.ts";
import { buildLand, buildThings, springsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const smooth = tier === "high" ? 8 : tier === "low" ? 2 : 4, loading = loadHome(tier); loading.catch(() => {});
  try {
    const surface = keep(fireSurface(smooth)); await rest(0.3);
    const springs = springsOf(spec), material = keep(glaze(surface, { name: "things", see: true, uniforms: { uSwing: { value: springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } }, head: `uniform vec4 uSwing[${springs.length}];`,
      // The bars of a glockenspiel tremble, each a little later than the one before.
      main: `if (aHow.y < .5 && aHow.z > .5) { vec4 s = uSwing[int(aHow.z) - 1]; p.y += s.z * .20 * sin(length(p.xz - s.xy) * 5.) * step(.6, p.y); }` }));
    const far = keep(glaze(surface, { name: "land", tile: 5 })), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, tier === "low")), material), land = new Mesh(keep(buildLand(tier === "low")), far); things.name = "things"; land.name = "land"; things.frustumCulled = false; drawSectors(land); await rest(0.6);
    const light = drumLight(), floor = keep(createFloor(surface, spec, light)), drums = keep(createDrums(surface, light, tier === "low")), sky = keep(createSky()); await rest(0.8);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.4)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, land, drums.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.16, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.55, 1.33, 0.98); look.uFillUp.value.setRGB(0.13, 0.20, 0.31); look.uFillDown.value.setRGB(0.12, 0.13, 0.15); look.uFront.value.setRGB(0.17, 0.16, 0.18); look.uRimColor.value.setRGB(1.1, 1.2, 1.3);
        look.uHazeColor.value.setRGB(0.42, 0.72, 0.78); look.uHazeKey.value.setRGB(0.95, 0.92, 0.78); look.uHaze.value.set(0.008, 30, 0.28); look.uSkyLow.value.setRGB(0.30, 0.68, 0.76); look.uSkyHigh.value.setRGB(0.02, 0.17, 0.46);
        look.uShadeTint.value.setRGB(0.95, 0.99, 1.06); look.uLightTint.value.setRGB(1.02, 1, 0.97); look.uGrade.value.set(1.18, 1.18, 0.22, 1); look.uShadeInk.value.set(0.03, 0.09, 0.11, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); drums.frame(dt, state, events); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
