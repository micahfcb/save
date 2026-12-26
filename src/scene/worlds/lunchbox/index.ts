/** The Lunch Box. A picnic at noon, seen from inside a steel box: buns are hills, slices of fruit are houses, and the ground is a napkin. Nothing is downloaded. */
import { Group, Mesh, Vector4 } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createCups } from "./cups.ts";
import { createFloor } from "./floor.ts";
import { food, foodSurface } from "./food.ts";
import { KEY } from "./light.ts";
import { createSky } from "./sky.ts";
import { buildLand, buildThings, springsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", smooth = tier === "high" ? 8 : low ? 2 : 4, loading = loadHome(tier); loading.catch(() => {});
  try {
    const surface = keep(foodSurface(smooth)); await rest(0.3);
    const springs = springsOf(spec), material = keep(food(surface, { name: "things", see: true, uniforms: { uSwing: { value: springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } }, head: `uniform vec4 uSwing[${springs.length}];`,
      // Jelly: the top sways, always a little, and a lot when somebody has bounced off.
      main: `if (aHow.z > .5) { vec4 s = uSwing[int(aHow.z) - 1]; float up = p.y / s.w, idle = .025 * sin(uTime * 2.6 + s.x); p.x += (idle + s.z * .35) * up * up; p.z += s.z * .22 * up * up * sin(uTime * 9.); p.y *= 1. - .16 * s.z; p.xz = s.xy + (p.xz - s.xy) * (1. + .14 * s.z * sin(3.1416 * up)); }` }));
    const far = keep(food(surface, { name: "lunch", tile: 5 })), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, low)), material), land = new Mesh(keep(buildLand(low)), far); things.name = "things"; land.name = "land"; things.frustumCulled = false; drawSectors(land); await rest(0.6);
    const floor = keep(createFloor(surface, spec)), cups = keep(createCups(surface, low)), sky = keep(createSky()); await rest(0.8);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.4)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, land, cups.mesh, cups.bits, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.14, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.52, 1.32, 1.0); look.uFillUp.value.setRGB(0.27, 0.33, 0.43); look.uFillDown.value.setRGB(0.36, 0.33, 0.30); look.uFront.value.setRGB(0.18, 0.17, 0.17); look.uRimColor.value.setRGB(1.0, 1.1, 1.2);
        look.uHazeColor.value.setRGB(0.62, 0.78, 0.90); look.uHazeKey.value.setRGB(0.98, 0.95, 0.84); look.uHaze.value.set(0.006, 32, 0.24); look.uSkyLow.value.setRGB(0.62, 0.83, 0.96); look.uSkyHigh.value.setRGB(0.06, 0.28, 0.72);
        look.uShadeTint.value.setRGB(0.95, 0.98, 1.06); look.uLightTint.value.setRGB(1.02, 1, 0.97); look.uGrade.value.set(1.16, 1.14, 0.2, 1); look.uShadeInk.value.set(0.03, 0.06, 0.14, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); cups.frame(dt, state, events, time, eye); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
