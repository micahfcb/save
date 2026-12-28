/** Noodle Street. A tiny night market in a lacquered box: narrow houses with light in their windows, strings of paper lanterns, wet boards, rain and steam. Nothing is downloaded. */
import { Group, Mesh, Vector4 } from "three";
import { POT } from "../../../worlds/noodlebar.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look, TIERS } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFloor } from "./floor.ts";
import { lacquer, woodSurface } from "./lacquer.ts";
import { KEY, lampsOf } from "./light.ts";
import { createPantry } from "./pantry.ts";
import { createPot } from "./pot.ts";
import { createRain } from "./rain.ts";
import { createSky } from "./sky.ts";
import { buildLand, buildThings, springsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const smooth = tier === "high" ? 8 : tier === "low" ? 2 : 4, low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const surface = keep(woodSurface(smooth)), lamps = lampsOf(spec); await rest(0.3);
    const springs = springsOf(spec), material = keep(lacquer(surface, { name: "things", lamps, see: true, uniforms: { uSwing: { value: springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } }, head: `uniform vec4 uSwing[${springs.length}];`,
      // A parasol that somebody has hit opens and shuts a few times.
      main: "if (aHow.x > .5) { vec4 s = uSwing[int(aHow.x) - 1]; vec2 q = p.xz - s.xy; p.xz = s.xy + q * (1. + s.z * .22); p.y *= 1. + s.z * .14; }" }));
    const far = keep(lacquer(surface, { name: "street", lamps, tile: 3 })), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, low)), material), land = new Mesh(keep(buildLand(low)), far); things.name = "things"; land.name = "land"; things.frustumCulled = false; drawSectors(land); await rest(0.6);
    const floor = keep(createFloor(surface, spec, lamps, [POT[0], POT[2] + 0.6, 7.6])), pantry = keep(createPantry(surface, lamps, low)), pot = keep(createPot(surface, lamps, low)), rain = keep(createRain(spec, TIERS[tier].amount)), sky = keep(createSky()); await rest(0.8);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.4)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, land, pantry.mesh, pot.mesh, rain.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.3, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.06, 0.92, 0.86); look.uFillUp.value.setRGB(0.20, 0.17, 0.30); look.uFillDown.value.setRGB(0.20, 0.10, 0.09); look.uFront.value.setRGB(0.20, 0.15, 0.15); look.uRimColor.value.setRGB(1.5, 0.95, 0.62);
        look.uHazeColor.value.setRGB(0.20, 0.09, 0.18); look.uHazeKey.value.setRGB(0.42, 0.18, 0.14); look.uHaze.value.set(0.010, 26, 0.4); look.uSkyLow.value.setRGB(0.17, 0.09, 0.17); look.uSkyHigh.value.setRGB(0.03, 0.03, 0.11);
        look.uShadeTint.value.setRGB(0.95, 0.94, 1.12); look.uLightTint.value.setRGB(1.05, 1, 0.94); look.uGrade.value.set(1.12, 1.04, 0.24, 1); look.uShadeInk.value.set(0.06, 0.02, 0.10, 0);
      },
      frame(dt, state, events, alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); pantry.frame(dt, state, time, eye, alpha); pot.frame(dt, state, time); rain.frame(look.uSee.value.x, look.uSee.value.z); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
