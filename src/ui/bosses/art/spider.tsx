import { Pic } from "../../pic.tsx";
import { Dizzy } from "../../Story.tsx";
import type { BossArt } from "../art.ts";
import "./spider.css";

export const art: BossArt = {
  signs: {
    truck: <><Pic name="bed" className="dish" /><Dizzy name="crook-sneak" /><Pic name="spider-truck" className="car" /><Pic name="spider-arrow" className="pad" /><Pic name="lamine" className="me" /></>,
    arrow: <><Pic name="bed-gold" className="dish" /><Pic name="spider-leg" className="leg" /><Pic name="spider-1" className="him" /><Pic name="spider-back" className="back" /><Pic name="spider-arrow" className="pad" /><Pic name="lamine" className="me" /></>,
    thief: <><Pic name="bed" className="dish" /><Dizzy name="crook-sneak" /><Pic name="spider-arrow" className="pad" /><Pic name="ball" className="ball" /></>,
  },
  film: <><Pic name="spider-leg" className="leg" /><Pic name="spider-1" className="him" /><Pic name="spider-back" className="back" /><Pic name="spider-arrow" className="pad" /><Pic name="lamine" className="me" /><Pic name="ball" className="ball" /></>,
  power: <Pic now name="spider-net" className="shot" />,
};
