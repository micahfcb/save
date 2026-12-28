/** World 23: Paper Sky. High over a desk as large as a country everybody flies on folded paper. Kites, cranes, balloons, balls of tissue, a sun of paper strips. Nothing is downloaded. */
import { Group, Mesh } from "three";
import { BOARDS, FANS } from "../../../worlds/papersky.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { TIERS, look } from "../../kit.ts";
import { share } from "../../share.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFloor, paintPlan } from "./floor.ts";
import { KEY } from "./light.ts";
import { drawWrinkles } from "./paper.ts";
import { createPlanes } from "./planes.ts";
import { createSky } from "./sky.ts";
import { puffsOf, stuff } from "./stuff.ts";
import { buildFar, buildField, buildMovers, millsOf } from "./things.ts";
import { createWind } from "./wind.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", round = low ? 0.6 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const wrinkles = keep(share("wrinkles", () => drawWrinkles(low ? 2 : 6))).value; await rest(0.2); const plan = keep(paintPlan(TIERS[tier].picture, spec)); plan.anisotropy = low ? 2 : 6; await rest(0.5);
    const material = keep(stuff(wrinkles, puffsOf(spec.solids), millsOf(spec), low)), swing = createSwing(material), field = new Mesh(keep(buildField(spec, round)), material); await rest(0.6); const far = new Mesh(keep(buildFar(round)), material), movers = new Mesh(keep(buildMovers(round, FANS.length, BOARDS.length)), material); field.name = "things"; far.name = "far"; movers.name = "movers"; drawSectors(field); drawSectors(far); movers.frustumCulled = false; await rest(0.75);
    const floor = keep(createFloor(plan, wrinkles, low)), sky = keep(createSky()), wind = keep(createWind(low)), planes = keep(createPlanes(wrinkles, low)); await rest(0.85);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, field, far, movers, wind.mesh, planes.mesh, home.root); const fans = material.uniforms.uFan.value as { z: number; w: number }[], turns = material.uniforms.uTurn.value as { x: number; y: number }[], boards = material.uniforms.uBoard.value as { x: number; z: number; w: number }[];
    return {
      root, bytes: homeModels.bytes, glow: 0.08, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.36, 1.24, 1.00); look.uFillUp.value.setRGB(0.50, 0.62, 0.78); look.uFillDown.value.setRGB(0.40, 0.52, 0.62); look.uFront.value.setRGB(0.20, 0.21, 0.23); look.uRimColor.value.setRGB(0.90, 1.00, 1.10);
        look.uHazeColor.value.setRGB(0.46, 0.78, 1.00); look.uHazeKey.value.setRGB(0.95, 0.95, 0.86); look.uHaze.value.set(0.0026, 30, 0.22); look.uSkyLow.value.setRGB(0.80, 0.93, 1.00); look.uSkyHigh.value.setRGB(0.24, 0.56, 0.96);
        look.uShadeTint.value.setRGB(0.95, 0.99, 1.07); look.uLightTint.value.setRGB(1.02, 1.0, 0.97); look.uGrade.value.set(1.20, 1.10, 0.22, 1); look.uShadeInk.value.set(0.05, 0.10, 0.22, 0);
      },
      frame(dt, state, events, alpha, time, eye) {
        prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); wind.frame(state); planes.frame(dt, state, events, alpha, time);
        FANS.forEach((f, i) => { const p = state.props[i], t = turns[i]; if (!p) return; fans[i].z = Math.PI - (f.base + p.on * Math.PI / 2); fans[i].w = p.cool ?? 0; t.y = p.left; t.x = (t.x + dt * (3 + 23 * p.left)) % 6.2832; });
        BOARDS.forEach((_, i) => { const p = state.props[FANS.length + i], b = boards[i]; if (!p) return; b.x = p.on; b.z *= Math.exp(-2.6 * dt); b.w += ((p.left ? 1 : 0) - b.w) * Math.min(1, dt * 7); });
        for (const e of events) if (e.type === "boss" && (e.what === "stuck" || e.what === "splat" || e.what === "crease" || e.what === "bare")) { let best = 0, near = 99; BOARDS.forEach((b, i) => { const l = Math.hypot(b.pos[0] - e.pos[0], b.pos[2] - e.pos[2]); if (l < near) { near = l; best = i; } }); boards[best].z = e.what === "splat" ? 0.6 : 1; }
        // The last picture is taken before the jail: nothing hangs before the heroes.
        movers.visible = wind.mesh.visible = state.phase !== "won";
      },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
