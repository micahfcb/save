/** World 6: the glass sea. Its floor is a mosaic, everything that grows is stained glass, and the light carries the colors of the great window. Nothing is downloaded. */
import { Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createFish } from "./fish.ts";
import { FALL, createFloor, paintPlan } from "./floor.ts";
import { drawGlass } from "./glass.ts";
import { createSwing, stuff } from "./stuff.ts";
import { WINDOW, buildReef, buildThings, spongesOf } from "./things.ts";
import { createBubbles, createRays, createSky, type Ray } from "./water.ts";

/** Toward the light: over the great window, in the middle of the arena. */
const UP = 0.82, KEY: V3 = [0, Math.sin(UP), -Math.cos(UP)];
/** Soft lamps in the colors of the glass, where these lie on the floor. They color the clay of everybody who walks through. Place: part of the size of the picture on the floor. */
const POOLS: { at: [number, number]; color: V3 }[] = [{ at: [-0.52, -0.22], color: [0.85, 0.25, 0.65] }, { at: [0.52, -0.22], color: [0.1, 0.75, 0.45] }, { at: [-0.42, 0.55], color: [0.1, 0.65, 0.75] }, { at: [0.42, 0.55], color: [0.85, 0.25, 0.65] }];

export const createWorld: WorldModule["createWorld"] = async ({ renderer, tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", side = TIERS[tier].picture, smooth = tier === "high" ? 8 : low ? 2 : 4, loading = loadHome(tier); loading.catch(() => {});
  try {
    const glass = keep(drawGlass(side, smooth)); await rest(0.3); const plan = paintPlan(side, spec); made.push(plan); await rest(0.5);
    const material = keep(stuff(glass, spongesOf(spec))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec)), material), reef = new Mesh(keep(buildReef()), material); things.name = "things"; reef.name = "reef"; drawSectors(reef); await rest(0.75);
    const floor = keep(createFloor(renderer, plan, glass, !low, smooth)); if (low) plan.dispose(); await rest(0.85);
    const sky = keep(createSky()), fish = keep(createFish(3, low ? 14 : 22)), bubbles = keep(createBubbles([[-17.5, -6], [17, -8], [-9, -20], [10, -21], [-20, 9], [20, 8], [6, 19]], low ? 7 : 12));
    const rays: Ray[] = [[-0.75, 0.3, 0.9, 0.3, 0.7], [0.75, 0.25, 0.2, 0.85, 0.55], [-0.45, 0.75, 0.2, 0.75, 0.75], [0.5, 0.72, 0.9, 0.35, 0.7]].map(([x, y, ...color]) => ({ from: [WINDOW.x + x * WINDOW.r * 0.8, WINDOW.y + y * WINDOW.r * 0.8, WINDOW.z + 1], to: [FALL.x + x * FALL.wide * 1.25, 0, FALL.z - y * FALL.long * 0.8], wide: 3, color: color.map((v) => v * 0.11) }));
    const beams = keep(createRays(rays)), homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, reef, beams.mesh, bubbles.mesh, fish.mesh, home.root);
    return {
      root, bytes: homeModels.bytes + floor.bytes, glow: 0.12, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.0, 1.06, 1.02); look.uFillUp.value.setRGB(0.30, 0.44, 0.56); look.uFillDown.value.setRGB(0.15, 0.27, 0.34); look.uFront.value.setRGB(0.56, 0.54, 0.54); look.uRimColor.value.setRGB(0.6, 1.05, 1.3);
        look.uHazeColor.value.setRGB(0.02, 0.19, 0.29); look.uHazeKey.value.setRGB(0.06, 0.36, 0.42); look.uHaze.value.set(0.012, 20, 0.55); look.uSkyLow.value.setRGB(0.35, 0.8, 0.95); look.uSkyHigh.value.setRGB(0.012, 0.10, 0.24);
        look.uShadeTint.value.setRGB(0.95, 1, 1.06); look.uLightTint.value.setRGB(1.02, 1, 0.98); look.uGrade.value.set(1.12, 1.08, 0.2, 1); look.uShadeInk.value.set(0.02, 0.05, 0.16, 0);
      },
      frame(dt, state, events, _alpha, time, eye) {
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); fish.frame(dt, state);
        POOLS.forEach(({ at, color }, i) => { look.uSpot.value[i].set(FALL.x + at[0] * FALL.wide, 3.2, FALL.z + at[1] * FALL.long, 0.8); look.uSpotLook.value[i].set(...color, 3.6); });
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
