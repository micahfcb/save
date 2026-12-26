/** World 14: the Clock Tower. The room behind a great dial in the morning: painted boards with flat cogs in them, brass that turns on every wall, weights on chains, a pendulum, and dust in beams of light. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome, merged } from "../../home/models.ts";
import { around, drawArc, drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { share } from "../../share.ts";
import { createAway } from "../away.ts";
import { drawGrain } from "../chalk/grain.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createAlarms } from "./alarms.ts";
import { createBeams, createWall } from "./air.ts";
import { createFloor, paintDial, paintPlan } from "./floor.ts";
import { KEY } from "./light.ts";
import { stuff } from "./stuff.ts";
import { buildCogs, buildRoom, buildThings, springsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", even = tier === "high" ? 8 : low ? 2 : 4, round = low ? 0.55 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const grain = keep(share("paper grain", () => drawGrain(even))).value; await rest(0.25); const plan = keep(paintPlan(TIERS[tier].picture, spec)); plan.anisotropy = even; const dial = keep(paintDial(low ? 512 : 1024)); await rest(0.55);
    const material = keep(stuff(grain, dial, springsOf(spec))), turning = keep(stuff(grain, dial, [], true)), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, round)), material); await rest(0.65);
    const room = new Mesh(keep(buildRoom(round)), material), turns = around(buildCogs(spec, round)), cogs = new Mesh(keep(merged(turns)), turning); things.name = "things"; room.name = "room"; cogs.name = "cogs"; drawArc(cogs, turns); drawSectors(room); await rest(0.8);
    const floor = keep(createFloor(plan, grain)), wall = keep(createWall(grain)), beams = keep(createBeams(low ? 90 : 220)), alarms = keep(createAlarms(low));
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(wall.mesh, floor.mesh, things, room, cogs, beams.mesh, alarms.root, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.2, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.62, 1.14, 0.62); look.uFillUp.value.setRGB(0.26, 0.40, 0.42); look.uFillDown.value.setRGB(0.15, 0.21, 0.22); look.uFront.value.setRGB(0.66, 0.60, 0.52); look.uRimColor.value.setRGB(1.70, 1.22, 0.62);
        look.uHazeColor.value.setRGB(0.075, 0.170, 0.165); look.uHazeKey.value.setRGB(0.62, 0.50, 0.28); look.uHaze.value.set(0.010, 20, 0.30); look.uSkyLow.value.setRGB(0.62, 0.50, 0.30); look.uSkyHigh.value.setRGB(0.10, 0.24, 0.25);
        look.uShadeTint.value.setRGB(0.92, 1.02, 1.04); look.uLightTint.value.setRGB(1.05, 1, 0.92); look.uGrade.value.set(1.12, 1.06, 0.34, 1); look.uShadeInk.value.set(0.006, 0.030, 0.034, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); alarms.frame(dt, state, time); floor.turn(state.boss?.id === "clock" ? -(state.boss.x.ring ?? 0) : 0); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
