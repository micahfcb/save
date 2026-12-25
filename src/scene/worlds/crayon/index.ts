/** World 9, the last one: the fridge door. A large crayon drawing lies before a huge fridge, in a kitchen at evening. Drawings are flat wax on paper, everything else is real: enamel, steel, plastic, rubber. Nothing is downloaded. */
import { Group, Mesh } from "three";
import type { GameState } from "../../../contract.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { drawGrain } from "../chalk/grain.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { drawSheets } from "./drawings.ts";
import { createFloor, paintPlan, type Floor } from "./floor.ts";
import { createKitchen } from "./kitchen.ts";
import { KEY } from "./light.ts";
import { bakePictures } from "./pictures.ts";
import { stuff } from "./stuff.ts";
import { buildRoom, buildThings, erasersOf } from "./things.ts";
import { share } from "../../share.ts";

/**
 * Lays the pictures of the boss on the floor. For picture i (0 or 1), `x` holds: `pic{i}` which one and 1, 0 is none; `px{i}`, `pz{i}` its middle; `turn{i}` the heading
 * of the camera when he starts, so that it is upright there; `size{i}`; `drawn{i}` how much is drawn; `strong{i}` 1, and down to 0 while it fades. Each part "dot" is a
 * place on the lines that can be rubbed: `t` says how much, 0 to 1, and `heading` which way the hero ran.
 */
function layPictures(floor: Floor, boss: GameState["boss"]): void {
  floor.pictures.forEach((at, i) => { const x = boss?.x ?? {}, which = x[`pic${i}`] ?? 0; at.set(x[`px${i}`] ?? 0, x[`pz${i}`] ?? 0, x[`turn${i}`] ?? 0, x[`size${i}`] ?? 1); floor.more[i].set(which - 1, x[`drawn${i}`] ?? 0, which ? x[`strong${i}`] ?? 1 : 0, 0); });
  let n = 0; for (const p of boss?.parts ?? []) if (p.id === "dot" && p.t > 0 && n < floor.rubs.length) floor.rubs[n++].set(p.pos[0], p.pos[2], p.t, p.heading - Math.PI / 2); floor.many.value = n;
}

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", even = tier === "high" ? 8 : low ? 2 : 4, loading = loadHome(tier); loading.catch(() => {});
  try {
    const grain = keep(share("paper grain", () => drawGrain(even))).value; await rest(0.2); const drawn = keep(drawSheets(even)); await rest(0.4); const plan = keep(paintPlan(TIERS[tier].picture, spec)); plan.anisotropy = even; await rest(0.65); const pictures = keep(share("crayon pictures", () => bakePictures(even))).value; await rest(0.7);
    const material = keep(stuff(drawn, grain, erasersOf(spec))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, low ? 0.65 : 1)), material), room = new Mesh(keep(buildRoom(low ? 0.7 : 1)), material); things.name = "things"; room.name = "room"; drawSectors(room); await rest(0.8);
    const floor = keep(createFloor(plan, grain, pictures, tier)), sky = keep(createKitchen());
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, room, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.12, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.12, 0.86, 0.56); look.uFillUp.value.setRGB(0.27, 0.27, 0.31); look.uFillDown.value.setRGB(0.27, 0.22, 0.18); look.uFront.value.setRGB(0.24, 0.23, 0.25); look.uRimColor.value.setRGB(0.95, 0.80, 0.62);
        look.uHazeColor.value.setRGB(0.40, 0.24, 0.15); look.uHazeKey.value.setRGB(0.70, 0.42, 0.22); look.uHaze.value.set(0.004, 28, 0.15); look.uSkyLow.value.setRGB(0.66, 0.44, 0.27); look.uSkyHigh.value.setRGB(0.42, 0.33, 0.32);
        look.uShadeTint.value.setRGB(0.95, 0.99, 1.07); look.uLightTint.value.setRGB(1.02, 1, 0.97); look.uGrade.value.set(1.12, 1.05, 0.32, 1); look.uShadeInk.value.set(0.02, 0.014, 0.022, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); layPictures(floor, state.boss); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
