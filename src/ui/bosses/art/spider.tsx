import { Pic } from "../../pic.tsx";
import { Dizzy } from "../../Story.tsx";
import type { BossArt } from "../art.ts";
import "./spider.css";

/** The signs for the left are those for the right, mirrored as a whole (spider.css). */
const TRUCK = (pad: string) => <><Pic name="bed" className="dish" /><Dizzy name="crook-sneak" /><Pic name="spider-truck" className="car" /><Pic name={pad} className="pad" /><Pic name="lamine" className="me" /></>;
const RUN = (pad: string) => <><Pic name="bed-gold" className="dish" /><Pic name="spider-1" className="him" /><Pic name={pad} className="pad" /><Pic name="lamine" className="me" /></>;
const LEG = <><Pic name="bed-gold" className="dish" /><Pic name="spider-leg" className="leg" /><Pic name="spider-1" className="him" /><Pic name="spider-back" className="back" /><Pic name="spider-arrow-right" className="pad" /><Pic name="lamine" className="me" /></>;
const THIEF = (pad: string) => <><Pic name="bed" className="dish" /><Dizzy name="crook-sneak" /><Pic name={pad} className="pad" /><Pic name="ball" className="ball" /></>;
export const art: BossArt = {
  signs: {
    "truck-up": TRUCK("spider-arrow"), "truck-down": TRUCK("spider-arrow-down"), "truck-right": TRUCK("spider-arrow-right"), "truck-left": TRUCK("spider-arrow-right"),
    "arrow-up": RUN("spider-arrow"), "arrow-down": RUN("spider-arrow-down"), "arrow-right": LEG, "arrow-left": LEG,
    "thief-left": THIEF("spider-arrow-left"), "thief-right": THIEF("spider-arrow-right"),
  },
  film: <><Pic name="spider-leg" className="leg" /><Pic name="spider-1" className="him" /><Pic name="spider-back" className="back" /><Pic name="spider-arrow" className="pad" /><Pic name="lamine" className="me" /><Pic name="ball" className="ball" /></>,
  power: <Pic now name="spider-net" className="shot" />,
};
