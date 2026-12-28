/** A sea of cloth, with a clay jail, pink rattle, live clams and a swinging rope hoop. */
import { Group } from "three";
import { createHome } from "../../home/index.ts";
import { loadHome } from "../../home/models.ts";
import { look } from "../../kit.ts";
import { createAway } from "../away.ts";
import type { WorldModule } from "../types.ts";
import { createGear } from "./gear.ts";
import { createReef } from "./reef.ts";
import { createWater } from "./water.ts";

export const createWorld: WorldModule["createWorld"] = async ({ tier, spec, rest }) => {
  const root = new Group(), things: { dispose(): void }[] = [], loading = loadHome(tier), low = tier === "low";
  root.name = "rattle reef";
  const keep = <T extends { dispose(): void }>(item: T): T => { things.push(item); return item; };
  const dispose = () => { for (const item of things) item.dispose(); root.clear(); };
  loading.catch(() => {});
  try {
    const water = keep(createWater(low));
    await rest(.23);
    const reef = keep(createReef(spec,low));
    await rest(.59);
    const gear = keep(createGear(low));
    await rest(.81);
    const models = await loading, home = keep(createHome(models,spec,.42));
    const { pos, turn, w, d, h } = spec.jail;
    const prison = createAway([{ id: "jail", look: "jail", pos, turn, h, shape: { kind: "box", w, d } }], () => .9);
    root.add(water.sky, reef.floor, reef.rocks, reef.kelp, gear.root, water.sparkle, home.root);
    return {
      root,
      bytes: models.bytes,
      glow: .18,
      jailOpens: true,
      light() {
        look.uKey.value.set(-.43,.81,.3).normalize();
        look.uKeyColor.value.setRGB(.96,1.21,1.38);
        look.uFillUp.value.setRGB(.46,.65,.83);
        look.uFillDown.value.setRGB(.21,.37,.5);
        look.uFront.value.setRGB(.40,.53,.63);
        look.uRimColor.value.setRGB(.50,1.26,1.44);
        look.uHazeColor.value.setRGB(.025,.154,.235);
        look.uHazeKey.value.setRGB(.12,.43,.51);
        look.uHaze.value.set(.023,18,.68);
        look.uSkyLow.value.set("#458eab");
        look.uSkyHigh.value.set("#2aa6bd");
        look.uShadeTint.value.setRGB(.87,.98,1.11);
        look.uLightTint.value.setRGB(.99,1.03,1.05);
        look.uGrade.value.set(1.12,1.04,.30,1);
        look.uShadeInk.value.set(.009,.032,.063,0);
      },
      frame(dt,state,events,_alpha,time,eye) {
        const dark = state.boss?.id === "rattle" ? state.boss.x.dark ?? 0 : 0;
        water.dark(dark);
        look.uGrade.value.w = 1 - dark * .23;
        look.uKeyColor.value.setRGB(.96 - dark * .24,1.21 - dark * .19,1.38 - dark * .16);
        prison.frame(dt,eye);
        home.hideJail(prison.gone[0]);
        home.frame(dt,state,events,time);
        gear.frame(state,events,time);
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
