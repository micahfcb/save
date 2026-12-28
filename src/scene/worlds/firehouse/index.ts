/** A toy fire station in the evening: red lacquer, chrome and brass on polished tiles, and the last sun through tall open doors. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFloor, paintShadows } from "./floor.ts";
import { KEY } from "./hall.ts";
import { createHoses } from "./hoses.ts";
import { createRoom } from "./room.ts";
import { stuff } from "./stuff.ts";
import { buildRing, buildThings } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const shade = keep(paintShadows(Math.min(1024, TIERS[tier].picture), spec)); await rest(0.3);
    const material = keep(stuff(spec.solids.filter((s) => s.bouncy))), swing = createSwing(material);
    const things = new Mesh(keep(buildThings(spec, low)), material); things.name = "things"; await rest(0.5); const ring = new Mesh(keep(buildRing(low)), material); ring.name = "ring"; drawSectors(ring); drawSectors(things); await rest(0.7);
    const truck = spec.solids.find((s) => s.look === "truck")!, floor = keep(createFloor(shade, [truck.pos[0] - Math.sin(truck.turn) * 2.9, truck.pos[2] + Math.cos(truck.turn) * 2.9])), hoses = keep(createHoses(low, floor.pools)), room = keep(createRoom()); await rest(0.9);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.5)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(room.mesh, floor.mesh, things, ring, hoses.root, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.15, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.42, 1.02, 0.66); look.uFillUp.value.setRGB(0.40, 0.32, 0.44); look.uFillDown.value.setRGB(0.27, 0.18, 0.18); look.uFront.value.setRGB(0.46, 0.42, 0.42); look.uRimColor.value.setRGB(1.45, 0.92, 0.62);
        look.uHazeColor.value.setRGB(0.30, 0.16, 0.17); look.uHazeKey.value.setRGB(0.70, 0.38, 0.22); look.uHaze.value.set(0.008, 22, 0.32); look.uSkyLow.value.setRGB(0.95, 0.56, 0.42); look.uSkyHigh.value.setRGB(0.40, 0.28, 0.42);
        look.uShadeTint.value.setRGB(1.0, 0.95, 1.06); look.uLightTint.value.setRGB(1.02, 1, 0.96); look.uGrade.value.set(1.10, 1.06, 0.28, 1); look.uShadeInk.value.set(0.05, 0.03, 0.07, 0); look.uFarCrook.value.set(0.16, 0.12, 0.14, 0.08);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); hoses.frame(dt, state, events, time); },
      setTier() {}, dispose() { look.uFarCrook.value.set(0, 0, 0, 0); free(); },
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
