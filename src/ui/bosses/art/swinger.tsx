/** The Swing King without words: he swings, a ball from behind sends him higher, and at last he flies right round the bar and hangs there upside down. */
import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./swinger.css";

export const art: BossArt = {
  signs: {
    push: <><Pic name="bed-gold" className="dish" /><Pic name="swing-king" className="king" /><Pic name="ball" className="ball" /></>,
    behind: <><Pic name="swing-place" className="place" /><Pic name="swing-king" className="king" /><Pic name="hand-point" className="point" /></>,
  },
  film: <><i className="floor" /><i className="bar" /><i className="leg" /><i className="leg two" /><Pic name="swing-place" className="place" /><Pic name="swing-king" className="king" /><Pic name="lamine" className="me" /><Pic name="ball" className="ball" /><Pic name="star-on" className="star" /><Pic name="star-on" className="star two" /></>,
  power: <><i className="way" /><i className="line" /><Pic now name="hero-swinger" className="shot" /></>,
};
