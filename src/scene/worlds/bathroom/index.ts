/** World 10: the bubble bath. The heroes are as small as rubber ducks on the wet floor of a giant bathroom, on a steamy morning. Everything shines. Nothing is downloaded. */
import { Group, Mesh, Vector4 } from "three";
import type { GameEvent, GameState } from "../../../contract.ts";
import { DRAINS } from "../../../worlds/bathroom.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createAir, createSteam } from "./air.ts";
import { createFloor } from "./floor.ts";
import { KEY } from "./light.ts";
import { ANCHOR, bouncyOf, buildRoom, buildThings } from "./things.ts";
import { wet, type WetUniforms } from "./wet.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const own: WetUniforms = { uDrain: { value: DRAINS.map(({ pos }) => new Vector4(pos[0], pos[2], 0, 0)) }, uTank: { value: DRAINS.map(() => new Vector4(1, 0, 0, 0)) }, uAnchor: { value: DRAINS.map(({ chain }) => new Vector4(chain[0], ANCHOR, chain[2], 0)) } };
    const material = keep(wet(bouncyOf(spec), own)), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, low ? 0.34 : tier === "mid" ? 0.49 : 0.75)), material); await rest(0.4); const room = new Mesh(keep(buildRoom(low ? 0.4 : tier === "mid" ? 0.55 : 1)), material); things.name = "things"; room.name = "room"; things.frustumCulled = false; drawSectors(room); drawSectors(things); await rest(0.75);
    const floor = keep(createFloor(spec, low ? 512 : 1024, own.uDrain, !low)), sky = keep(createSteam()), air = keep(createAir(low ? 16 : 34));
    // The floor is so wet that the room stands in it upside down.
    const below: Mesh[] = []; if (!low) { const mirrored = keep(wet(bouncyOf(spec), own, true)); mirrored.uniforms.uSwing = material.uniforms.uSwing; for (const m of [things, room]) { const b = new Mesh(m.geometry, mirrored); b.name = `${m.name} mirrored`; b.frustumCulled = false; b.onBeforeRender = m.onBeforeRender; below.push(b); } }
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, room, ...below, air.mesh, home.root);
    /** Seconds since each chain was pulled. */
    const since = DRAINS.map(() => 9), called = DRAINS.map(() => 0), was = DRAINS.map(() => "full");
    /** The water and the chains follow the rules: how full the cistern is, who sits in the bowl, and where a plug or a knot is. */
    function drains(dt: number, state: GameState, events: GameEvent[], time: number): void {
      const b = state.boss?.id === "plop" ? state.boss : null, chains = b?.parts ?? state.idea?.parts;
      DRAINS.forEach((_, i) => {
        const c = chains?.[i], now = c?.act ?? "full", run = now === "run" ? 1 : 0, k = c?.dur ? Math.min(1, c.t / c.dur) : 1, full = run ? 1 - k : now === "fill" ? k : 1, plug = b?.parts?.[2 + i]?.act === "in", knot = b?.x.knot === i, bath = b?.act === "bath" && b.x.drain === i && !knot, calls = bath || (state.grabs === "grab" && state.grabTarget === -2 - i);
        if ((run && was[i] !== "run") || (knot && events.some((e) => e.type === "boss" && e.what === "fooled"))) since[i] = 0; was[i] = now; since[i] += dt; called[i] += ((calls ? 1 : 0) - called[i]) * Math.min(1, dt * 8);
        const water = own.uDrain.value[i], want = plug ? -1 : run ? 1 : 0; water.z += (want - water.z) * Math.min(1, dt * (run ? 7 : 3)); water.w -= dt * (plug ? 0.15 : 0.55 + 3.2 * Math.max(0, water.z));
        const tank = own.uTank.value[i], after = Math.exp(-since[i] * 1.6); tank.x += (full - tank.x) * Math.min(1, dt * 6); tank.y = called[i]; tank.z = (knot ? 0.02 : 0.05 + 0.16 * called[i]) * Math.sin(time * (called[i] > 0.5 ? 5 : 1.6) + i) + after * 0.3 * Math.sin(since[i] * 9); tank.w += ((knot ? 1 : 0) - tank.w) * Math.min(1, dt * 6); own.uAnchor.value[i].w = since[i] < 0.12 ? since[i] / 0.12 : Math.exp(-(since[i] - 0.12) * 5) * Math.cos((since[i] - 0.12) * 14);
      });
    }
    return {
      root, bytes: homeModels.bytes, glow: 0.14, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.22, 1.0, 0.72); look.uFillUp.value.setRGB(0.36, 0.45, 0.48); look.uFillDown.value.setRGB(0.26, 0.30, 0.30); look.uFront.value.setRGB(0.38, 0.38, 0.40); look.uRimColor.value.setRGB(1.25, 1.02, 0.74);
        look.uHazeColor.value.setRGB(0.42, 0.55, 0.55); look.uHazeKey.value.setRGB(1.0, 0.82, 0.56); look.uHaze.value.set(0.009, 30, 0.5); look.uSkyLow.value.setRGB(0.46, 0.58, 0.58); look.uSkyHigh.value.setRGB(0.66, 0.70, 0.66);
        look.uShadeTint.value.setRGB(0.95, 1, 1.05); look.uLightTint.value.setRGB(1.02, 1, 0.97); look.uGrade.value.set(1.12, 1.07, 0.22, 1); look.uShadeInk.value.set(0.02, 0.07, 0.09, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); drains(dt, state, events, time); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
