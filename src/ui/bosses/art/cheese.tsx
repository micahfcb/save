import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./cheese.css";

export const art: BossArt = {
  signs: {
    // He goes into the ring, and the ball falls into his hands.
    catch: <><Pic name="bed" className="dish" /><i className="ring" /><Pic name="lamine" className="me" /><Pic name="cheese-ball" className="ball" /></>,
    // The ball lies there. He walks over it, and he has it.
    fetch: <><Pic name="bed" className="dish" /><span className="who"><Pic name="lamine" className="me" /></span><Pic name="cheese-ball" className="ball" /></>,
    // With the ball over his head past a biscuit into the gold.
    run: <><Pic name="bed" className="dish" /><i className="gold" /><Pic name="cheese-biscuit" className="bad" /><span className="who"><Pic name="lamine" className="me" /><Pic name="cheese-ball" className="ball" /></span></>,
  },
  // Shoulder first, straight through all three.
  power: <><i className="snow" /><Pic now name="cheese-power" className="shot" /></>,
};
