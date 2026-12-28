import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./quasar.css";

/** The beads around the sign: so far the planet has come. */
const BEADS = <span className="beads"><Pic name="beads-off" /><Pic name="beads-on" className="part on" /></span>;
const push = (name: string) => <><Pic name="bed-gold" className="dish" /><Pic name={name} className="ball" /><Pic name="lamine" className="me" /></>;
const lane = (name: string) => <>{BEADS}<Pic name="bed-gold" className="dish" /><i className="cup" /><i className="dash a" /><i className="dash b" /><Pic name={name} className="ball" /></>;
export const art: BossArt = {
  signs: { pushPink: push("quasar-pink"), pushBlue: push("quasar-blue"), pushGreen: push("quasar-green"), rollPink: lane("quasar-pink"), rollBlue: lane("quasar-blue"), rollGreen: lane("quasar-green") },
  film: <><i className="sun" /><i className="ray r1" /><i className="ray r2" /><i className="night" /><Pic name="quasar-shine" className="proud" /><Pic name="quasar-fear" className="scared" /><Pic name="quasar-pink" className="p1" /><Pic name="quasar-blue" className="p2" /><Pic name="lamine" className="me" /></>,
  power: <><i className="ground" /><Pic now name="quasar-beam" className="shot" /></>,
};
