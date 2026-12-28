import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./tower.css";

/** Three pictures of one tower, taken by the same camera. The gold block in the middle can fly out, and the head comes down. */
const Tower = () => <span className="tower-him"><Pic name="tower-low" /><Pic name="tower-gold" className="tower-gold" /><Pic name="tower-top" className="tower-top" /></span>;
export const art: BossArt = {
  signs: {
    stack: <><Pic name="bed-gold" className="dish" /><Pic name="crook-sneak" className="tower-crook" /><Pic name="tower-stack" className="tower-stack" /><Pic name="ball" className="tower-ball" /></>,
    side: <><Pic name="bed" className="dish" /><Tower /><Pic name="lamine" className="tower-me" /></>,
    loose: <><Pic name="bed-gold" className="dish" /><Tower /><Pic name="ball" className="tower-ball" /></>,
    head: <><Pic name="bed-gold" className="dish" /><Pic name="tower-head" className="tower-face" /><Pic name="ball" className="tower-ball" /></>,
  },
  film: <><Tower /><Pic name="tower-dizzy" className="tower-face" /><Pic name="lamine" className="tower-me" /><Pic name="ball" className="tower-ball" /></>,
  power: <Pic now name="tower-power" className="tower-shot" />,
};
