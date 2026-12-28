/** Blanket Valley: the hills are blankets on a bed that somebody has made, in the last warm light. Thick fleece, star buttons, plush palms, a volcano with cotton smoke. Nothing is downloaded. */
import { CircleGeometry, Group, Mesh } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { drawSectors } from "../../home/ring.ts";
import { look } from "../../kit.ts";
import { share } from "../../share.ts";
import { createAway } from "../away.ts";
import { createSwing } from "../mosaic/stuff.ts";
import type { WorldModule } from "../types.ts";
import { drawFleece } from "./fleece.ts";
import { KEY } from "./light.ts";
import { createPillows } from "./pillows.ts";
import { createSky } from "./sky.ts";
import { ground, poufsOf, stuff } from "./stuff.ts";
import { buildRing, buildThings } from "./things.ts";

export const curlsOf = (tier: string) => share("fleece curls", () => drawFleece(tier === "high" ? 512 : 256));
export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const low = tier === "low", round = low ? 0.55 : tier === "mid" ? 0.85 : 1, loading = loadHome(tier); loading.catch(() => {});
  try {
    const curls = keep(curlsOf(tier)).value; await rest(0.25);
    const material = keep(stuff(curls, poufsOf(spec.solids))), swing = createSwing(material), things = new Mesh(keep(buildThings(spec, round)), material); things.name = "things"; await rest(0.45);
    const ring = new Mesh(keep(buildRing(round)), material); ring.name = "ring"; drawSectors(ring); await rest(0.65);
    const disc = keep(new CircleGeometry(40, 48)); disc.rotateX(-Math.PI / 2); const floor = new Mesh(disc, keep(ground(curls, spec.radius, !low))); floor.name = "floor"; const sky = keep(createSky()), pillows = keep(createPillows(tier, curls)); await rest(0.85);
    const homeModels = await loading, home = keep(createHome(homeModels, spec, 0.4)), { pos, turn, w, d, h } = spec.jail, prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => 0.9);
    root.add(sky.mesh, floor, things, ring, pillows.root, home.root);
    return {
      root, bytes: homeModels.bytes, glow: 0.16, opens: true, jailOpens: true,
      light() {
        look.uKey.value.set(...KEY).normalize(); look.uKeyColor.value.setRGB(1.62, 1.12, 0.66); look.uFillUp.value.setRGB(0.40, 0.36, 0.56); look.uFillDown.value.setRGB(0.34, 0.22, 0.22); look.uFront.value.setRGB(0.30, 0.26, 0.28); look.uRimColor.value.setRGB(1.5, 0.95, 0.55);
        look.uHazeColor.value.setRGB(0.62, 0.36, 0.42); look.uHazeKey.value.setRGB(1.05, 0.62, 0.36); look.uHaze.value.set(0.010, 27, 0.42); look.uSkyLow.value.setRGB(0.95, 0.60, 0.42); look.uSkyHigh.value.setRGB(0.36, 0.30, 0.60);
        look.uShadeTint.value.setRGB(0.97, 0.95, 1.08); look.uLightTint.value.setRGB(1.04, 1, 0.94); look.uGrade.value.set(1.10, 1.06, 0.30, 1); look.uShadeInk.value.set(0.10, 0.05, 0.10, 0);
      },
      frame(dt, state, events, alpha, time, eye) { prison.frame(dt, eye); home.hideJail(prison.gone[0]); home.frame(dt, state, events, time); swing(dt, events); pillows.frame(dt, state, events, alpha, time); },
      setTier() {}, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
