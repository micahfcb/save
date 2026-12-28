/** Bunk Rocket: a bunk bed at night that is a space ship. A quilted sheet, a rail with portholes, sheets for sails, paper planets for lamps, and the real sky behind the round window. Nothing is downloaded but the jail. */
import { Group, Mesh, Vector4 } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFloor } from "./floor.ts";
import { lightOf } from "./light.ts";
import { createMoving } from "./moving.ts";
import { createRoom } from "./room.ts";
import { stuff } from "./stuff.ts";
import { buildSails, buildThings, createBeams } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, spots = [0, 1, 2, 3, 4], free = () => { for (const i of spots) look.uSpot.value[i].set(0, -99, 0, 0); for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const springs = spec.solids.filter((s) => s.bouncy), material = keep(stuff({ swing: springs.length })); material.uniforms.uSwing.value = springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)); const swing = createSwing(material);
    const floor = keep(createFloor()), room = keep(createRoom()); await rest(0.4); const things = new Mesh(keep(buildThings(spec, low)), material); things.name = "things"; drawSectors(things); await rest(0.6);
    const sails = new Mesh(keep(buildSails(low)), keep(stuff({ sails: true, far: false }))); sails.name = "sails"; const beams = keep(createBeams(spec)), moving = keep(createMoving(low)); await rest(0.85);
    const models = await loading, home = keep(createHome(models, spec, 0.42)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(room.mesh, floor.mesh, things, sails, moving.mesh, home.root, beams.mesh);
    const torches = spec.solids.filter((s) => s.look === "torch");
    return {
      root, bytes: models.bytes, glow: 0.16, opens: true, jailOpens: true, light: lightOf,
      frame(dt, state, events, _alpha, time, eye) {
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); moving.frame(dt, state, time, floor);
        torches.forEach((s, i) => { look.uSpot.value[3 + i].set(s.pos[0] - Math.sin(s.turn) * 6.5, 2.2, s.pos[2] + Math.cos(s.turn) * 6.5, 0.7); look.uSpotLook.value[3 + i].set(1.5, 1.05, 0.55, 4.6); });
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
