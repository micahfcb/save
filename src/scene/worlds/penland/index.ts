/** Doodle Pen Land is a drafting glass with doodles in wire and a little clay jail. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createDrawing } from "./drawing.ts";
import { createFloor } from "./floor.ts";
import { createBackdrop, createScenery } from "./scenery.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group();
  root.name = "penland";
  const low = tier === "low", loading = loadHome(tier), parts: { dispose(): void }[] = [];
  loading.catch(() => {});
  const keep = <T extends { dispose(): void }>(item: T): T => { parts.push(item); return item; };
  const dispose = () => { root.clear(); for (const part of parts) part.dispose(); };
  try {
    const floor = keep(createFloor()), backdrop = keep(createBackdrop(low));
    await rest(.32);
    const scenery = keep(createScenery(spec, low)), drawing = keep(createDrawing(low));
    await rest(.72);
    const models = await loading, home = keep(createHome(models, spec, .46));
    const { pos, turn, w, d, h } = spec.jail;
    const prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => .9);
    root.add(backdrop.sky, floor.mesh, backdrop.ink, scenery.objects, scenery.ribbons, drawing.mesh, drawing.beacon, home.root);
    return {
      root,
      bytes: models.bytes,
      glow: .18,
      jailOpens: true,
      light() {
        look.uKey.value.set(-.38, .72, .50).normalize();
        look.uKeyColor.value.setRGB(1.12, 1.02, 1.22);
        look.uFillUp.value.setRGB(.43, .48, .73);
        look.uFillDown.value.setRGB(.18, .19, .31);
        look.uFront.value.setRGB(.56, .49, .58);
        look.uRimColor.value.setRGB(.53, .8, 1.32);
        look.uHazeColor.value.setRGB(.08, .06, .2);
        look.uHazeKey.value.setRGB(.29, .22, .43);
        look.uHaze.value.set(.004, 29, .14);
        look.uSkyLow.value.set("#26214c");
        look.uSkyHigh.value.set("#101321");
        look.uShadeTint.value.setRGB(.90, .94, 1.15);
        look.uLightTint.value.setRGB(.98, .98, 1.08);
        look.uGrade.value.set(1.08, 1.03, .30, 1);
        look.uShadeInk.value.set(.009, .014, .029, 0);
      },
      frame(dt, state, events, _alpha, time, eye) {
        prison.frame(dt, eye);
        home.hideJail(prison.gone[0]);
        home.frame(dt, state, events, time);
        drawing.frame(state, time);
      },
      setTier() {},
      dispose,
    };
  } catch (error) {
    await loading.catch(() => {});
    dispose();
    throw error;
  }
};
