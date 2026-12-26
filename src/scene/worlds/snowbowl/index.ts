/** The snack stadium: a football field in heavy snow, under floodlights. Pretzel sticks are the goal, marshmallows in woolen hats the fans, and where somebody has run the grass shows through the snow. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { share } from "../../share.ts";
import { createAway } from "../away.ts";
import { drawGrain } from "../chalk/grain.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createBall } from "./ball.ts";
import { createFlakes } from "./flakes.ts";
import { createFloor } from "./floor.ts";
import { KEY } from "./light.ts";
import { createBeams, createSky } from "./sky.ts";
import { stuff } from "./stuff.ts";
import { buildRing, buildThings, drumsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", round = low ? 0.55 : tier === "mid" ? 0.85 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const grain = keep(share("paper grain", () => drawGrain(tier === "high" ? 8 : low ? 2 : 4))).value; await rest(0.25);
    const material = keep(stuff(grain, drumsOf(spec))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, round)), material); things.name = "things"; await rest(0.45);
    const ring = new Mesh(keep(buildRing(round)), material); ring.name = "ring"; drawSectors(ring); await rest(0.65);
    const floor = keep(createFloor(grain, spec, low)); await rest(0.8); const sky = keep(createSky()), beams = keep(createBeams(spec)), flakes = keep(createFlakes(low ? 260 : tier === "mid" ? 520 : 900)), ball = keep(createBall(tier, grain)); await rest(0.85);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.4)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, ring, ball.root, home.root, beams.mesh, flakes.mesh); let cheer = 0, stir = 0.3;
    return {
      root, bytes: homeModels.bytes + floor.bytes, glow: 0.22, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.18, 1.08, 0.92); look.uFillUp.value.setRGB(0.19, 0.27, 0.62); look.uFillDown.value.setRGB(0.17, 0.19, 0.38); look.uFront.value.setRGB(0.32, 0.31, 0.34); look.uRimColor.value.setRGB(0.95, 1.10, 1.45);
        look.uHazeColor.value.setRGB(0.040, 0.060, 0.175); look.uHazeKey.value.setRGB(0.11, 0.13, 0.25); look.uHaze.value.set(0.012, 24, 0.40); look.uSkyLow.value.setRGB(0.36, 0.42, 0.66); look.uSkyHigh.value.setRGB(0.10, 0.14, 0.32);
        look.uShadeTint.value.setRGB(0.94, 0.98, 1.10); look.uLightTint.value.setRGB(1.02, 1, 0.97); look.uGrade.value.set(1.14, 1.10, 0.36, 1); look.uShadeInk.value.set(0.03, 0.05, 0.14, 0);
      },
      frame(dt, state, events, alpha, time, eye) {
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); ball.frame(dt, state, events, alpha, time); floor.frame(dt, state);
        for (const e of events) if ((e.type === "boss" && e.what === "touchdown") || (e.type === "jailed" && e.boss)) cheer = stir = 1; else if (e.type === "wave") stir = Math.max(stir, 0.6);
        cheer = Math.max(state.phase === "won" ? 1 : 0, cheer - dt * 0.42); stir = Math.max(0, stir - dt * 0.4); flakes.stir.value = stir * stir * 0.6; const on = Math.min(1, cheer * 1.6);
        material.uniforms.uCheer.value = floor.uniforms.uCheer.value = on; floor.uniforms.uHome.value = ball.home; beams.power.value = 1 + 0.8 * on * (0.5 + 0.5 * Math.sin(time * 22));
        // Every ball on the board is a touchdown.
        material.uniforms.uScore.value = state.boss?.id === "cheese" && (state.phase === "boss" || state.phase === "won") ? 4 - (state.boss.x.left ?? 4) : Math.min(4, state.idea?.x.downs ?? 0);
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
