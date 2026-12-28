/** World 33: Donut Drive, a bakery in the first sun. Cream tiles, a counter full of donuts, shelves up to the ceiling, and in the middle three machines with their belts. Everything is baked while it loads, and nothing is downloaded. */
import { Group, Mesh, Vector4 } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createGround } from "./ground.ts";
import { KEY } from "./light.ts";
import { createMachines } from "./machines.ts";
import { createSky } from "./sky.ts";
import { stuff } from "./stuff.ts";
import { buildFans, buildFar, buildRing, buildThings } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const springs = spec.solids.filter((s) => s.bouncy), material = keep(stuff({ swing: springs.length })), plain = keep(stuff({ far: true, double: true })), crowd = keep(stuff({ far: true, fans: true })); material.uniforms.uSwing.value = springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)); const swing = createSwing(material);
    const ground = keep(createGround(TIERS[tier].picture, spec, tier === "high" ? 8 : low ? 2 : 4)); await rest(0.4);
    const things = new Mesh(keep(buildThings(spec, low)), material); things.name = "things"; drawSectors(things); await rest(0.55);
    const rim = new Mesh(keep(buildRing(low)), plain), far = new Mesh(keep(buildFar(low)), plain), fans = new Mesh(keep(buildFans(low)), crowd); rim.name = "rim"; far.name = "far"; fans.name = "fans"; for (const m of [rim, far, fans]) drawSectors(m); await rest(0.75);
    const machines = keep(createMachines(low)), sky = keep(createSky()); await rest(0.85);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9); let joy = 0;
    root.add(sky.mesh, ground.mesh, things, rim, far, fans, machines.root, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.12, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.62, 1.28, 0.88); look.uFillUp.value.setRGB(0.42, 0.44, 0.50); look.uFillDown.value.setRGB(0.36, 0.27, 0.19); look.uFront.value.setRGB(0.27, 0.24, 0.22); look.uRimColor.value.setRGB(1.25, 0.95, 0.62);
        look.uHazeColor.value.setRGB(0.62, 0.42, 0.27); look.uHazeKey.value.setRGB(0.95, 0.72, 0.46); look.uHaze.value.set(0.007, 30, 0.35); look.uSkyLow.value.setRGB(0.80, 0.55, 0.36); look.uSkyHigh.value.setRGB(0.52, 0.36, 0.26);
        look.uShadeTint.value.setRGB(0.99, 0.98, 1.03); look.uLightTint.value.setRGB(1.03, 1, 0.95); look.uGrade.value.set(1.12, 1.05, 0.28, 1); look.uShadeInk.value.set(0.05, 0.03, 0.035, 0);
      },
      frame(dt, state, events, _alpha, time, eye) {
        for (const e of events) if ((e.type === "boss" && ["pop", "hurt", "bowl", "end"].includes(e.what)) || e.type === "won" || (e.type === "jailed" && e.boss)) joy = 1;
        joy = state.phase === "won" ? 1 : Math.max(0, joy - dt / 2.4); crowd.uniforms.uJoy.value += (joy - (crowd.uniforms.uJoy.value as number)) * Math.min(1, dt * 0.8); prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); machines.frame(dt, state, events, time); ground.show(machines);
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
