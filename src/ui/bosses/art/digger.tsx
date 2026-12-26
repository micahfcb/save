import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./digger.css";

/** The pedal, and the same one pushed down. */
const Pedal = () => <><Pic name="digger-pedal" className="pedal" /><Pic name="digger-pressed" className="pedal down" /></>;
export const art: BossArt = {
  signs: {
    under: <><Pic name="bed" className="dish" /><Pic name="digger-spot" className="spot" /><Pic name="digger-1" className="him" /><Pic name="lamine" className="me" /><Pic name="digger-magnet" className="magnet" /></>,
    pedal: <><Pic name="bed-gold" className="dish" /><Pic name="digger-1" className="him" /><Pic name="digger-hang" className="hang" /><Pic name="digger-magnet" className="magnet" /><Pedal /><Pic name="ball" className="ball" /></>,
    trap: <><Pic name="bed-gold" className="dish" /><Pic name="crook-sneak" className="him" /><Pic name="digger-magnet" className="magnet" /><Pedal /><Pic name="ball" className="ball" /></>,
    hat: <><Pic name="bed-gold" className="dish" /><Pic name="digger-1" className="him" /><Pic name="digger-hat" className="hat" /><Pic name="hand-open" className="hand" /></>,
  },
  film: <><Pic name="digger-spot" className="spot" /><Pedal /><Pic name="digger-1" className="him" /><Pic name="digger-hang" className="hang" /><Pic name="digger-dizzy" className="small" /><Pic name="digger-magnet" className="magnet" /><Pic name="lamine" className="me" /><Pic name="ball" className="ball" /></>,
  power: <><Pic now name="digger-hump" className="shot" /><Pic now name="digger-scoop" className="scoop" /></>,
};
