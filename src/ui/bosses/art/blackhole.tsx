import { Pic } from "../../pic.tsx";
import { Dizzy } from "../../Story.tsx";
import type { BossArt } from "../art.ts";
import "./blackhole.css";

/** Three beads: so many planets are in his belly. */
const BEADS = <span className="beads"><Pic name="beads-off" /><Pic name="beads-on" className="part on" /></span>;
export const art: BossArt = {
  signs: {
    unwind: <><Pic name="bed" className="dish" /><Pic name="star-on" className="trail-star" /><Pic name="lamine" className="flier" /></>,
    planet: <>{BEADS}<Pic name="bed-gold" className="dish" /><Pic name="blackhole-1" className="him" /><Pic name="planet-ring" className="planet" /><Pic name="ball" className="ball" /></>,
    moon: <>{BEADS}<Pic name="bed-gold" className="dish" /><Pic name="planet-ring" className="planet" /><Pic name="planet-moon" className="half" /><Pic name="planet-moon" className="half low" /><Pic name="ball" className="ball" /></>,
    behind: <>{BEADS}<Pic name="bed" className="dish" /><Pic name="blackhole-1" className="him" /><Pic name="planet-ring" className="planet" /><Pic name="lamine" className="me" /></>,
    roll: <><Pic name="bed" className="dish" /><Dizzy name="crook-sneak" /><Pic name="planet-ring" className="planet" /><Pic name="ball" className="ball" /></>,
    sun: <><Pic name="bed" className="dish" /><Pic name="blackhole-1" className="him" /><Pic name="planet-sun" className="planet" /><Pic name="planet-sun" className="back" /></>,
  },
  film: <><Pic name="blackhole-1" className="up" /><Pic name="blackhole-2" className="full" /><Pic name="blackhole-dizzy" className="down" /><Pic name="planet-ring" className="p0" /><Pic name="planet-blue" className="p1" /><Pic name="planet-stripe" className="p2" /><Pic name="ball" className="ball" /></>,
  power: <Pic now name="blackhole-power" className="shot" />,
};
