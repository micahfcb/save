import { Pic } from "../../pic.tsx";
import { Dizzy } from "../../Story.tsx";
import type { BossArt } from "../art.ts";
import "./clock.css";

/** Three beads: so many tugs are done. */
const BEADS = <span className="beads"><Pic name="beads-off" /><Pic name="beads-on" className="part on" /></span>;
export const art: BossArt = {
  signs: {
    still: <><Pic name="bed-gold" className="dish" /><Pic name="clock-ring" className="him" /><Pic name="lamine" className="me" /><Pic name="hand-open" className="palm" /></>,
    key: <>{BEADS}<Pic name="bed-gold" className="dish" /><Pic name="clock-back" className="him" /><Pic name="lamine" className="me" /></>,
    tug: <>{BEADS}<Pic name="bed-gold" className="dish" /><Pic name="clock-key" className="key" /><Pic name="hand-open" className="palm" /></>,
    alarm: <><Pic name="bed" className="dish" /><Dizzy name="crook-sneak" /><Pic name="clock-alarm" className="him" /></>,
  },
  film: <><Pic name="clock-nap" className="nap" /><Pic name="clock-ring" className="ring" /><Pic name="clock-back" className="back" /><Pic name="clock-dizzy" className="down" /><Pic name="clock-key" className="key" /><Pic name="lamine" className="me" /><Pic name="hand-open" className="palm" /></>,
  power: <Pic now name="clock-power" className="shot" />,
};
