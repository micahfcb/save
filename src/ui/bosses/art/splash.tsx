/** Captain Splash without words: stand on a pump, switch, stand on the other one. He swells, whizzes off, lies flat, and then comes the ball. */
import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./splash.css";

export const art: BossArt = {
  signs: {
    fountain: <><Pic name="bed-gold" className="dish" /><Pic name="splash-fountain" className="wet" /><Pic name="splash-pump" className="pump" /><Pic name="lamine" className="me" /></>,
    pump: <><Pic name="bed-gold" className="dish" /><Pic name="splash-pump" className="pump" /><Pic name="lamine" className="me" /></>,
    stay: <><Pic name="bed-gold" className="dish" /><Pic name="splash-pump" className="pump" /><Pic name="lamine" className="me" /><Pic name="sprinkle" className="two" /></>,
    second: <><Pic name="bed-gold" className="dish" /><Pic name="splash-pump" className="far" /><Pic name="lamine" className="me" /><Pic name="splash-pump" className="pump" /><Pic name="sprinkle" className="two" /></>,
    guard: <><Pic name="bed-gold" className="dish" /><Pic name="crook-sneak" className="him" /><Pic name="ball" className="ball" /></>,
  },
  film: <><i className="hose" /><i className="hose right" /><Pic name="splash-pump" className="pump" /><Pic name="splash-pump" className="pump right" /><Pic name="splash-1" className="him" /><Pic name="splash-full" className="full" /><Pic name="splash-flat" className="flat" /><Pic name="lamine" className="me" /><Pic name="sprinkle" className="two" /><Pic name="star-on" className="star" /><Pic name="star-on" className="star s2" /><Pic name="ball" className="ball" /></>,
  power: <><Pic now name="splash-balloon" className="shot w0" /><Pic now name="splash-balloon" className="shot w1" /><Pic now name="splash-balloon" className="shot w2" /></>,
};
