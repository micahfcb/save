/** World 1: a town square at blue hour, in thick oil paint. */
import { Group } from "three";
import { createFrame, createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { TIERS, loadPack, look } from "../../kit.ts";
import type { WorldModule } from "../types.ts";
import { createGround, groundCanvas, planGround } from "./ground.ts";
import { createPainter } from "./painter.ts";
import { createSky, planSky, skyCanvas } from "./sky.ts";
import { createTown, loadTownPaint, townCanvas } from "./town.ts";

/** Toward the moon: from the back left. It stands higher than the painted moon, so that shades stay short. */
const heading = -0.62, height = 0.62, KEY: [number, number, number] = [Math.sin(heading) * Math.cos(height), Math.sin(height), -Math.cos(heading) * Math.cos(height)];

export const createWorld: WorldModule["createWorld"] = async ({ renderer, tier, spec, rest }) => {
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  const painter = keep(createPainter(renderer)), size = TIERS[tier].picture, smooth = tier === "high" ? 8 : tier === "mid" ? 4 : 2, wait = (n: number) => () => rest(n), low = tier === "low";
  const loading = Promise.all([loadHome(tier), loadPack(`models/world/town${low ? "-s" : ""}`).then(keep), loadTownPaint()]); loading.catch(() => {});
  // `rest` throws when the player has chosen another level in the meantime. Then everything that exists so far is freed.
  try {
    const skyStrokes = planSky(); await rest(0.05);
    const skyPaint = keep(await painter.paint(skyCanvas(low ? 3072 : 4096), skyStrokes, smooth, wait(0.12))), sky = keep(createSky(skyPaint));
    const plan = planGround(spec, KEY); await rest(0.2);
    const groundPaint = keep(await painter.paint(groundCanvas(low ? 1536 : size), plan, low ? 4 : 8, wait(0.3))), ground = keep(createGround(groundPaint, 52));
    const [homeModels, pack, plans] = await loading, home = keep(createHome(homeModels, spec)), frame = keep(createFrame(homeModels)); await rest(0.5);
    const townPaint = keep(await painter.paint(townCanvas(size, plans.side), plans.strokes, smooth, wait(0.7))), town = keep(createTown(pack, townPaint, spec, tier)); await rest(0.9);
    root.add(sky.mesh, ground.mesh, home.root, frame.root, town.root);
    return {
      root, bytes: skyPaint.bytes + groundPaint.bytes + townPaint.bytes + homeModels.bytes,
      light() {
        look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(0.74, 0.95, 1.4); look.uFillUp.value.setRGB(0.29, 0.41, 0.78); look.uFillDown.value.setRGB(0.15, 0.17, 0.34); look.uFront.value.setRGB(0.36, 0.34, 0.41);
        // A strong cool rim takes the heroes and crooks off the blue ground.
        look.uRimColor.value.setRGB(1.15, 1.6, 2.5); look.uHazeColor.value.setRGB(0.06, 0.13, 0.32); look.uHazeKey.value.setRGB(0.14, 0.24, 0.44); look.uHaze.value.set(0.012, 14, 0.7);
        look.uSkyLow.value.setRGB(0.4, 0.55, 0.78); look.uSkyHigh.value.setRGB(0.05, 0.1, 0.34); look.uGrade.value.set(1.02, 1.08, 0.32, 0.96); look.uShadeInk.value.set(0.012, 0.018, 0.075, 0);
      },
      opens: true, frame(dt, state, events, _alpha, time, eye) { home.frame(dt, state, events, time, eye); town.frame(dt, events, eye); },
      setTier: town.setTier, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
