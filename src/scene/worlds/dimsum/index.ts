/** Dumpling House: a kitchen in the evening, everything as large as houses. Woven bamboo, red lacquer, paper lanterns, painted china, and warm steam out of the floor. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createCeiling, createMotes } from "./air.ts";
import { createFloor } from "./floor.ts";
import { KEY } from "./light.ts";
import { kitchen } from "./stuff.ts";
import { bouncyOf, buildHouse, buildThings } from "./things.ts";
import { createTricks } from "./tricks.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", fine = low ? 0.5 : tier === "mid" ? 0.75 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const material = keep(kitchen(bouncyOf(spec))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, fine)), material); await rest(0.35);
    const around = new Mesh(keep(buildHouse(fine)), material); things.name = "things"; around.name = "house"; things.frustumCulled = false; drawSectors(around); drawSectors(things); await rest(0.75);
    const floor = keep(createFloor(spec, low ? 512 : 1024)), ceiling = keep(createCeiling()), motes = keep(createMotes(low ? 14 : 36)), tricks = keep(createTricks(low));
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.4)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(ceiling.mesh, floor.mesh, things, around, ...tricks.meshes, motes.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.16, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.50, 1.12, 0.74); look.uFillUp.value.setRGB(0.40, 0.36, 0.38); look.uFillDown.value.setRGB(0.20, 0.21, 0.19); look.uFront.value.setRGB(0.36, 0.31, 0.30); look.uRimColor.value.setRGB(1.35, 0.85, 0.48);
        look.uHazeColor.value.setRGB(0.20, 0.115, 0.095); look.uHazeKey.value.setRGB(0.46, 0.25, 0.14); look.uHaze.value.set(0.008, 30, 0.34); look.uSkyLow.value.setRGB(0.46, 0.25, 0.18); look.uSkyHigh.value.setRGB(0.16, 0.10, 0.11);
        look.uShadeTint.value.setRGB(1.0, 0.96, 1.04); look.uLightTint.value.setRGB(1.03, 1, 0.94); look.uGrade.value.set(1.12, 1.12, 0.28, 0.98); look.uShadeInk.value.set(0.06, 0.02, 0.04, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); tricks.frame(dt, state, time); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
