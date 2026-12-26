/** World 10: the race track. Glossy plastic, metal-flake paint, chrome and rubber on a play table in the last sun of the day. Everything is cast in forge.ts, and nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createGround } from "./ground.ts";
import { KEY } from "./light.ts";
import { createMoving } from "./moving.ts";
import { createSky } from "./sky.ts";
import { buildFlags, buildRing, buildThings } from "./things.ts";
import { toy } from "./toy.ts";
import { Vector4 } from "three";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const springs = spec.solids.filter((s) => s.bouncy), material = keep(toy({ swing: springs.length })), plain = keep(toy({ far: true })), cloth = keep(toy({ waves: true, double: true })); material.uniforms.uSwing.value = springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)); const swing = createSwing(material);
    const ground = keep(createGround(TIERS[tier].picture, spec, tier === "high" ? 8 : low ? 2 : 4)); await rest(0.4);
    const things = new Mesh(keep(buildThings(spec, low)), material); things.name = "things"; drawSectors(things); await rest(0.6); const ring = new Mesh(keep(buildRing(low)), plain); ring.name = "ring"; drawSectors(ring); await rest(0.75);
    const flags = new Mesh(keep(buildFlags(low)), cloth), moving = keep(createMoving(low)), sky = keep(createSky()); flags.name = "flags"; flags.frustumCulled = false; await rest(0.85);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, ground.mesh, things, ring, flags, moving.mesh, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.16, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.85, 1.10, 0.58); look.uFillUp.value.setRGB(0.30, 0.27, 0.50); look.uFillDown.value.setRGB(0.26, 0.15, 0.28); look.uFront.value.setRGB(0.30, 0.26, 0.34); look.uRimColor.value.setRGB(1.7, 1.0, 0.62);
        look.uHazeColor.value.setRGB(0.42, 0.18, 0.40); look.uHazeKey.value.setRGB(1.25, 0.58, 0.28); look.uHaze.value.set(0.012, 30, 0.42); look.uSkyLow.value.setRGB(0.85, 0.40, 0.42); look.uSkyHigh.value.setRGB(0.14, 0.12, 0.36);
        look.uShadeTint.value.setRGB(0.98, 0.97, 1.05); look.uLightTint.value.setRGB(1.02, 1, 0.97); look.uGrade.value.set(1.10, 1.06, 0.26, 1); look.uShadeInk.value.set(0.035, 0.012, 0.06, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); moving.frame(dt, state, events, time); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
