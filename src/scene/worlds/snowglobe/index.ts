/** Inside a snow globe on Christmas evening: painted houses in glitter snow below a giant tree, and behind the bent glass the living room, warm and out of focus. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { share } from "../../share.ts";
import { createBoxes } from "../../bosses/gift/boxes.ts";
import { createAway } from "../away.ts";
import { drawGrain } from "../chalk/grain.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFlakes } from "./flakes.ts";
import { createFloor } from "./floor.ts";
import { KEY } from "./light.ts";
import { createRoom } from "./room.ts";
import { stuff } from "./stuff.ts";
import { buildRing, buildThings, buildTree, drumsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", round = low ? 0.62 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const grain = keep(share("paper grain", () => drawGrain(tier === "high" ? 8 : low ? 2 : 4))).value; await rest(0.25);
    const material = keep(stuff(grain, drumsOf(spec))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, round)), material); things.name = "things"; await rest(0.4);
    const ring = new Mesh(keep(buildRing(round)), material); ring.name = "ring"; drawSectors(ring); await rest(0.6); const tree = new Mesh(keep(buildTree(round)), material); tree.name = "tree"; await rest(0.7);
    const floor = keep(createFloor(grain, spec, low)); await rest(0.8); const room = keep(createRoom()), flakes = keep(createFlakes(low ? 260 : tier === "mid" ? 480 : 760)), boxes = keep(createBoxes(5, tier, grain)); await rest(0.85);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.4)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(room.mesh, floor.mesh, things, ring, tree, boxes.root, home.root, flakes.mesh); let stir = 1;
    return {
      root, bytes: homeModels.bytes + floor.bytes, glow: 0.2, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.22, 0.94, 0.62); look.uFillUp.value.setRGB(0.34, 0.42, 0.66); look.uFillDown.value.setRGB(0.24, 0.25, 0.34); look.uFront.value.setRGB(0.36, 0.33, 0.34); look.uRimColor.value.setRGB(1.25, 0.92, 0.55);
        look.uHazeColor.value.setRGB(0.20, 0.24, 0.24); look.uHazeKey.value.setRGB(0.62, 0.44, 0.22); look.uHaze.value.set(0.009, 24, 0.26); look.uSkyLow.value.setRGB(0.62, 0.48, 0.32); look.uSkyHigh.value.setRGB(0.20, 0.24, 0.26);
        look.uShadeTint.value.setRGB(0.93, 0.98, 1.10); look.uLightTint.value.setRGB(1.03, 1, 0.95); look.uGrade.value.set(1.14, 1.06, 0.30, 1); look.uShadeInk.value.set(0.03, 0.05, 0.13, 0);
      },
      frame(dt, state, events, _alpha, time, eye) {
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events);
        for (const e of events) if (e.type === "wave" || (e.type === "jailed" && e.boss) || (e.type === "boss" && e.what === "land")) stir = 1; stir = Math.max(0, stir - dt * 0.45); flakes.stir.value = stir * stir;
        boxes.waves(state, dt, time);
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
