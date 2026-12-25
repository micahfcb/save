/** World 1: a town square in the evening, in thick oil paint. Each round has its own hour and weather (mood.ts). */
import { Group } from "three";
import { createFrame, createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { TIERS, loadPack, look } from "../../kit.ts";
import type { V3 } from "../../../contract.ts";
import type { WorldModule } from "../types.ts";
import { createGround, groundCanvas, planGround } from "./ground.ts";
import { BLUE_HOUR } from "./mood.ts";
import { createPainter } from "./painter.ts";
import { createSky, planSky, skyCanvas } from "./sky.ts";
import { createTown, loadTownPaint, townCanvas } from "./town.ts";

export const createWorld: WorldModule["createWorld"] = async ({ renderer, tier, spec, setup, rest }) => {
  const mood = setup.round > 1 ? (await import("./later.ts")).moodOf(setup.round) : BLUE_HOUR, { heading, height } = mood, KEY: V3 = [Math.sin(heading) * Math.cos(height), Math.sin(height), -Math.cos(heading) * Math.cos(height)];
  const root = new Group(), made: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; }, free = () => { for (const x of made) x.dispose(); };
  keep({ dispose() { look.uFarCrook.value.set(0, 0, 0, 0); } });
  const painter = keep(createPainter(renderer)), size = TIERS[tier].picture, smooth = tier === "high" ? 8 : tier === "mid" ? 4 : 2, wait = (n: number) => () => rest(n), low = tier === "low";
  const loading = Promise.all([loadHome(tier), loadPack(`models/world/town${low ? "-s" : ""}`).then(keep), loadTownPaint()]); loading.catch(() => {});
  // `rest` throws when the player has chosen another level in the meantime. Then everything that exists so far is freed.
  try {
    const skyStrokes = planSky(mood.sky); await rest(0.05);
    const skyPaint = keep(await painter.paint(skyCanvas(low ? 3072 : 4096, mood.sky.air[6]), skyStrokes, smooth, wait(0.12))), sky = keep(createSky(skyPaint, mood.sky));
    const plan = planGround(spec, KEY, mood.ground); await rest(0.2);
    const groundPaint = keep(await painter.paint(groundCanvas(low ? 1536 : size, mood.ground.base), plan, low ? 4 : 8, wait(0.3))), ground = keep(createGround(groundPaint, 52, mood.wet));
    const [homeModels, pack, plans] = await loading, home = keep(createHome(homeModels, spec)), frame = keep(createFrame(homeModels)); await rest(0.5);
    const townPaint = keep(await painter.paint(townCanvas(size, plans.side), plans.strokes, smooth, wait(0.7))), town = keep(createTown(pack, townPaint, spec, tier)); await rest(0.9);
    root.add(sky.mesh, ground.mesh, home.root, frame.root, town.root);
    const weather = mood.weather?.(low); if (weather) { keep(weather); root.add(weather.root); }
    /** Far lightning: the light of the evening, and a little more of it. */
    const flash = (k: number) => { mood.light(); for (const c of [look.uKeyColor.value, look.uRimColor.value]) c.multiplyScalar(1 + k * 0.5); };
    return {
      root, bytes: skyPaint.bytes + groundPaint.bytes + townPaint.bytes + homeModels.bytes,
      light() { look.uKey.value.set(...KEY); mood.light(); },
      opens: true, frame(dt, state, events, _alpha, time, eye) { home.frame(dt, state, events, time, eye); town.frame(dt, events, eye); if (weather) flash(weather.frame(dt, state, eye)); },
      setTier: town.setTier, dispose: free,
    };
  } catch (e) { await loading.catch(() => {}); free(); throw e; }
};
