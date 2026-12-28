/** The Big Bang: a round floor of mother-of-pearl in white nothing. Each bang fills more of the space around it, until all galaxies are there and the pieces of the old pictures float in the sky. Nothing is downloaded but the jail. */
import { Group, Mesh, Vector4 } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFloor } from "./floor.ts";
import { lightOf } from "./light.ts";
import { createMoving } from "./moving.ts";
import { createSky, space } from "./space.ts";
import { stuff } from "./stuff.ts";
import { buildThings } from "./things.ts";

/** So long the ring of a bang needs to run over the floor and up the sky. Slow enough that nothing ever flashes. */
const RUN = 1.7;
export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { space.uBorn.value = space.uWas.value = 1; space.uWave.value = 1; space.uCheer.value = 0; for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const springs = spec.solids.filter((s) => s.bouncy), material = keep(stuff({ swing: springs.length })); material.uniforms.uSwing.value = springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)); const swing = createSwing(material);
    const floor = keep(createFloor()), sky = keep(createSky()); await rest(0.4); const things = new Mesh(keep(buildThings(spec, low)), material); things.name = "things"; drawSectors(things); await rest(0.65); const moving = keep(createMoving(low)); await rest(0.85);
    const models = await loading, home = keep(createHome(models, spec, 0.42)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, moving.mesh, home.root);
    let born = 0, now = 0, first = true, cheer = 0;
    return {
      root, bytes: models.bytes, glow: 0.12, opens: true, jailOpens: true, light() { lightOf(now); },
      frame(dt, state, events, _alpha, time, eye) {
        const b = state.boss?.id === "bigbang" ? state.boss : null, won = b?.act === "jailed" || state.phase === "won", /* He comes out again as a friend, and his sky stays. */ goal = won ? 1 : b ? Math.max(b.x.grow ?? 0, 0.012) : 0.012 * Math.min(1, (state.idea?.x.done ?? 0) / 3);
        cheer = Math.max(0, Math.min(1, cheer + (won ? dt / 1.6 : -dt))); space.uCheer.value = cheer * cheer * (3 - 2 * cheer);
        if (first) { first = false; born = space.uBorn.value = space.uWas.value = goal; space.uWave.value = 1; } else if (Math.abs(goal - born) > 0.001) { space.uWas.value = born; born = space.uBorn.value = goal; space.uWave.value = goal - space.uWas.value > 0.05 ? 0 : 1; }
        space.uWave.value = Math.min(1, space.uWave.value + dt / RUN); const k = Math.min(1, space.uWave.value * 1.5), was = space.uWas.value; now = was + (born - was) * k * k * (3 - 2 * k); lightOf(now);
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); moving.frame(dt, state, time, space.uCheer.value, floor);
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
