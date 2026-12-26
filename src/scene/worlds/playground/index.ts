/** The Swing Park. Painted steel, rope, rubber, old wood and leaves on a windy afternoon in autumn. Everything is built in things.ts and shaded by yard.ts, and nothing is downloaded. */
import { Group, Mesh, Vector4 } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createGround } from "./ground.ts";
import { createLeaves } from "./leaves.ts";
import { KEY } from "./light.ts";
import { createMoving } from "./moving.ts";
import { createSky } from "./sky.ts";
import { buildRing, buildThings } from "./things.ts";
import { yardStuff } from "./yard.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const springs = spec.solids.filter((s) => s.bouncy), material = keep(yardStuff({ swing: springs.length })), plain = keep(yardStuff({ far: true })); material.uniforms.uSwing.value = springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)); const swing = createSwing(material);
    const ground = keep(createGround(TIERS[tier].picture, spec, tier === "high" ? 8 : low ? 2 : 4, low ? 0.6 : 1)); await rest(0.4);
    const things = new Mesh(keep(buildThings(spec, low)), material); things.name = "things"; drawSectors(things); await rest(0.6); const ring = new Mesh(keep(buildRing(low)), plain); ring.name = "ring"; drawSectors(ring); await rest(0.75);
    const moving = keep(createMoving(low, spec.solids.find((s) => s.look === "spinner")!.pos)), leaves = keep(createLeaves(low ? 46 : tier === "mid" ? 90 : 130)), sky = keep(createSky()); await rest(0.85);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, ground.mesh, things, ring, leaves.mesh, moving.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.10, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.85, 1.30, 0.74); look.uFillUp.value.setRGB(0.34, 0.47, 0.66); look.uFillDown.value.setRGB(0.27, 0.24, 0.17); look.uFront.value.setRGB(0.30, 0.30, 0.32); look.uRimColor.value.setRGB(1.5, 1.2, 0.82);
        look.uHazeColor.value.setRGB(0.60, 0.70, 0.74); look.uHazeKey.value.setRGB(1.15, 0.92, 0.62); look.uHaze.value.set(0.008, 32, 0.28); look.uSkyLow.value.setRGB(0.92, 0.84, 0.70); look.uSkyHigh.value.setRGB(0.26, 0.48, 0.76);
        look.uShadeTint.value.setRGB(0.95, 0.99, 1.07); look.uLightTint.value.setRGB(1.03, 1, 0.96); look.uGrade.value.set(1.10, 1.06, 0.20, 1); look.uShadeInk.value.set(0.02, 0.05, 0.085, 0);
      },
      frame(dt, state, events, alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); moving.frame(dt, state, events, alpha, time, eye); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
