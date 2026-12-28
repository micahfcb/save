/** The Glitter Palace: the great hall of an old film palace, in the evening. Everything on its floor is as large as a house and belongs on a dressing table. Nothing is downloaded, and nothing in it blinks. */
import { BufferAttribute, Group, Mesh, Vector4 } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { createFloor } from "./floor.ts";
import { glam, glamSurface } from "./glam.ts";
import { KEY } from "./light.ts";
import { createSky } from "./sky.ts";
import { createSpot } from "./spot.ts";
import { buildHall, buildThings, springsOf } from "./things.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", smooth = tier === "high" ? 8 : low ? 2 : 4, loading = loadHome(tier); loading.catch(() => {});
  try {
    const surface = keep(glamSurface(smooth)); await rest(0.3);
    const springs = springsOf(spec), material = keep(glam(surface, { name: "things", see: true, uniforms: { uSwing: { value: springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } }, head: `uniform vec4 uSwing[${springs.length}]; attribute float aSpring;`,
      // The stool gets flat and wide when somebody bounces off, and swings back.
      main: "if (aSpring > .5) { vec4 s = uSwing[int(aSpring) - 1]; float up = clamp(p.y / s.w, 0., 1.); p.y *= 1. - .24 * s.z; p.xz = s.xy + (p.xz - s.xy) * (1. + .16 * s.z * sin(3.1416 * up)); }" }));
    const g = keep(buildThings(spec, low)), p = g.getAttribute("position"), whose = new Float32Array(p.count); for (let i = 0; i < p.count; i++) whose[i] = springs.findIndex((s) => Math.hypot(p.getX(i) - s.pos[0], p.getZ(i) - s.pos[2]) < 1.8) + 1; g.setAttribute("aSpring", new BufferAttribute(whose, 1)); const far = keep(glam(surface, { name: "hall", tile: 4, grain: 0.36, folds: true })), swing = createSwing(material), things = new Mesh(g, material), hall = new Mesh(keep(buildHall(low)), far); things.name = "things"; hall.name = "land"; things.frustumCulled = false; drawSectors(hall); await rest(0.6);
    const floor = keep(createFloor(surface, spec)), spot = keep(createSpot(low)), sky = keep(createSky()); await rest(0.8);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.4)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor.mesh, things, hall, spot.root, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.11, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.30, 1.04, 0.92); look.uFillUp.value.setRGB(0.38, 0.28, 0.42); look.uFillDown.value.setRGB(0.40, 0.18, 0.32); look.uFront.value.setRGB(0.32, 0.26, 0.30); look.uRimColor.value.setRGB(1.35, 0.85, 1.05);
        look.uHazeColor.value.setRGB(0.24, 0.07, 0.20); look.uHazeKey.value.setRGB(0.42, 0.18, 0.22); look.uHaze.value.set(0.007, 24, 0.22); look.uSkyLow.value.setRGB(0.52, 0.16, 0.36); look.uSkyHigh.value.setRGB(0.10, 0.045, 0.24);
        look.uShadeTint.value.setRGB(1.0, 0.95, 1.05); look.uLightTint.value.setRGB(1.03, 1, 0.97); look.uGrade.value.set(1.02, 1.14, 0.3, 1); look.uShadeInk.value.set(0.04, 0.01, 0.07, 0);
      },
      frame(dt, state, events, _alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); spot.frame(dt, state); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
