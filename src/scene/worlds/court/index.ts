/** A street court between brick houses at blue hour: painted asphalt, a wire fence, murals, water towers, washing in the wind and a radio as large as a car. Nothing is downloaded. */
import { Group, Mesh, Vector4 } from "three";
import type { GameState } from "../../../contract.ts";
import { BALLS } from "../../../worlds/court.ts";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createAir, createSky } from "./air.ts";
import { BLUE, GOLD, LARGE, ORANGE, SMALL, createBalls } from "./balls.ts";
import { createFloor } from "./floor.ts";
import { graffiti } from "./graffiti.ts";
import { KEY } from "./light.ts";
import { street } from "./stuff.ts";
import { bouncyOf, buildStreet, buildThings } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", loading = loadHome(tier); loading.catch(() => {});
  try {
    const dots = { value: BALLS.map((p) => new Vector4(p[0], p[2], 0, 0)) }, material = keep(street(bouncyOf(spec), keep(graffiti()))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, low ? 0.48 : tier === "mid" ? 0.7 : 1)), material); await rest(0.35);
    const around = new Mesh(keep(buildStreet(low ? 0.4 : tier === "mid" ? 0.7 : 1)), material); things.name = "things"; around.name = "street"; things.frustumCulled = false; drawSectors(around); drawSectors(things); await rest(0.75);
    const floor = keep(createFloor(spec, low ? 512 : 1024, dots)), sky = keep(createSky()), air = keep(createAir(low ? 14 : 36, low ? 7 : 12)), balls = keep(createBalls(4, low));
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.34)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, around, balls.mesh, air.mesh, home.root); const calls = BALLS.map(() => 0);
    /** The balls follow the rules, in the waves and in the fight. A dot calls while its ball lies there and may be taken. */
    function roll(dt: number, state: GameState): void {
      const b = state.boss?.id === "hoop" ? state.boss : null, parts = b?.parts ?? state.idea?.parts, gold = b?.x.gold ?? 0, needs = b ? state.phase === "boss" && !b.x.held && !["dizzy", "carried", "flying", "jailed"].includes(b.act) : state.phase === "wave";
      BALLS.forEach((_, i) => {
        const p = parts?.[i], there = parts ? !!p && p.act !== "none" : true, lies = !!p && p.act === "lies", bounce = (p?.act === "held" || p?.act === "pop") && p.pos[1] < 0.22 ? 0.24 * (1 - p.pos[1] / 0.22) : 0; balls.show(i, p?.pos ?? BALLS[i], there ? SMALL * (p?.act === "drop" ? 0.94 : 1) : 0, gold === i + 1 ? GOLD : BLUE, state.grabTarget === -2 - i ? 1 : lies && needs ? 0.35 : 0, bounce);
        calls[i] += ((lies && needs ? 1 : 0) - calls[i]) * Math.min(1, dt * 7); const at = dots.value[i]; at.set(lies ? p!.pos[0] : BALLS[i][0], lies ? p!.pos[2] : BALLS[i][2], calls[i], gold === i + 1 ? 1 : 0);
      });
      const p = b?.parts?.[3], hides = !p || ["dizzy", "carried", "flying", "jailed", "rise", "burst"].includes(b!.act); balls.show(3, p?.pos ?? [0, -40, 0], hides ? 0 : LARGE, ORANGE, 0, p && p.act !== "lies" && p.act !== "roll" && p.pos[1] < 0.3 ? 0.26 * (1 - p.pos[1] / 0.3) : 0); balls.done();
    }
    return {
      root, bytes: homeModels.bytes, glow: 0.16, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.67, 0.82, 0.49); look.uFillUp.value.setRGB(0.24, 0.29, 0.52); look.uFillDown.value.setRGB(0.26, 0.17, 0.20); look.uFront.value.setRGB(0.39, 0.34, 0.40); look.uRimColor.value.setRGB(1.7, 0.95, 0.45);
        look.uHazeColor.value.setRGB(0.064, 0.035, 0.155); look.uHazeKey.value.setRGB(0.32, 0.12, 0.19); look.uHaze.value.set(0.012, 20, 0.46); look.uSkyLow.value.setRGB(0.83, 0.24, 0.36); look.uSkyHigh.value.setRGB(0.07, 0.06, 0.28);
        look.uShadeTint.value.setRGB(0.98, 0.95, 1.08); look.uLightTint.value.setRGB(1.03, 1, 0.94); look.uGrade.value.set(1.14, 1.17, 0.28, 0.98); look.uShadeInk.value.set(0.05, 0.02, 0.10, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); roll(dt, state); material.uniforms.uBeat.value = Math.max(0, Math.sin(time * 11.1)) ** 6; },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
