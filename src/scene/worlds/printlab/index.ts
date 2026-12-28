/** A workshop at night where everything is printed. The floor is a printing plate, spools stand round it, and two towers print without a break. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFloor, paintShadows } from "./floor.ts";
import { createLive } from "./live.ts";
import { KEY } from "./plastic.ts";
import { createRoom } from "./room.ts";
import { stuff } from "./stuff.ts";
import { buildThings, buildTown } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const shade = keep(paintShadows(Math.min(1024, TIERS[tier].picture), spec)); await rest(0.3);
    const material = keep(stuff(spec.solids.filter((s) => s.bouncy))), swing = createSwing(material);
    const things = new Mesh(keep(buildThings(spec, low)), material); things.name = "things"; await rest(0.5); const town = new Mesh(keep(buildTown(low)), material); town.name = "town"; drawSectors(town); drawSectors(things); await rest(0.7);
    const live = keep(createLive(spec, low)), floor = keep(createFloor(shade, tier)), room = keep(createRoom(low)); await rest(0.9);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.5)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(room.mesh, floor.mesh, things, town, live.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.16, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.12, 1.08, 1.20); look.uFillUp.value.setRGB(0.32, 0.30, 0.56); look.uFillDown.value.setRGB(0.20, 0.13, 0.32); look.uFront.value.setRGB(0.44, 0.40, 0.48); look.uRimColor.value.setRGB(0.50, 1.05, 1.30);
        look.uHazeColor.value.setRGB(0.050, 0.034, 0.125); look.uHazeKey.value.setRGB(0.07, 0.065, 0.19); look.uHaze.value.set(0.013, 24, 0.55); look.uSkyLow.value.setRGB(0.40, 0.24, 0.62); look.uSkyHigh.value.setRGB(0.14, 0.38, 0.60);
        look.uShadeTint.value.setRGB(0.96, 0.96, 1.08); look.uLightTint.value.setRGB(1, 1, 1); look.uGrade.value.set(1.12, 1.06, 0.26, 1); look.uShadeInk.value.set(0.035, 0.025, 0.11, 0); look.uFarCrook.value.set(0.10, 0.22, 0.30, 0.12);
      },
      frame(dt, state, events, _alpha, time, eye) {
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); live.frame(dt, state, time, floor);
      },
      setTier() {}, dispose() { look.uFarCrook.value.set(0, 0, 0, 0); free(); },
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
