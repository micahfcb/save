/** World 27: the splash pool. Everything in it is blown up, and the water is the star. All of it is built here, and nothing is downloaded. */
import { Group, Mesh, Vector4 } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { KEY } from "./light.ts";
import { createMoving } from "./moving.ts";
import { createSky } from "./sky.ts";
import { buildRing, buildThings } from "./things.ts";
import { vinyl } from "./vinyl.ts";
import { createWater } from "./water.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const springs = spec.solids.filter((s) => s.bouncy), material = keep(vinyl({ swing: springs })), plain = keep(vinyl({ far: true })); material.uniforms.uSwing.value = springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)); const swing = createSwing(material);
    const water = keep(createWater(low ? 1024 : 2048, spec, !low, tier === "high" ? 8 : low ? 2 : 4)); await rest(0.4);
    const things = new Mesh(keep(buildThings(spec, low)), material); things.name = "things"; drawSectors(things); await rest(0.6); const ring = new Mesh(keep(buildRing(low)), plain); ring.name = "ring"; drawSectors(ring); await rest(0.8);
    const moving = keep(createMoving(low, spec)), sky = keep(createSky()); await rest(0.88);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, water.mesh, things, ring, moving.root, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.12, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.72, 1.52, 1.12); look.uFillUp.value.setRGB(0.34, 0.46, 0.62); look.uFillDown.value.setRGB(0.10, 0.34, 0.38); look.uFront.value.setRGB(0.32, 0.33, 0.32); look.uRimColor.value.setRGB(1.2, 1.15, 0.95);
        look.uHazeColor.value.setRGB(0.55, 0.80, 0.95); look.uHazeKey.value.setRGB(1.0, 0.92, 0.70); look.uHaze.value.set(0.006, 36, 0.2); look.uSkyLow.value.setRGB(0.42, 0.78, 0.88); look.uSkyHigh.value.setRGB(0.14, 0.40, 0.85);
        look.uShadeTint.value.setRGB(0.97, 1.0, 1.05); look.uLightTint.value.setRGB(1.02, 1.0, 0.97); look.uGrade.value.set(1.06, 1.08, 0.18, 1); look.uShadeInk.value.set(0, 0.07, 0.13, 0);
      },
      frame(dt, state, events, _alpha, time, eye) {
        for (const e of events) if (e.type === "boss" && e.pos) { const k = ({ flop: 1.3, burst: 0.8, shove: 0.6, rise: 0.9, gush: 1, hurt: 1, puff: 0.7 } as Record<string, number>)[e.what]; if (k) water.splash(e.pos, k); }
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); water.frame(dt); moving.frame(dt, state, events, time);
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
