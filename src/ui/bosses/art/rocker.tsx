/** Loud Larry without words: the speaker turns to him, and his own voice blows him away. */
import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./rocker.css";

const rings = <><i className="ring r0" /><i className="ring r1" /><i className="ring r2" /></>;
export const art: BossArt = {
  signs: {
    // The ball hits it, it looks to the other side, and there stands Larry.
    turn: <><Pic name="bed-gold" className="dish" /><Pic name="rocker-1" className="him" />{rings}<Pic name="rocker-turn" className="box" /><Pic name="ball" className="ball" /></>,
    boom: <><Pic name="bed-gold" className="dish" /><Pic name="crook-sneak" className="crook" />{rings}<Pic name="rocker-turn" className="box" /><Pic name="ball" className="ball" /></>,
    // He leans on it. The ball sends him away.
    crew: <><Pic name="bed-gold" className="dish" /><Pic name="rocker-turn" className="box" /><Pic name="crook-sneak" className="crook" /><Pic name="ball" className="ball" /></>,
  },
  film: <><i className="floor" /><span className="out">{rings}</span><span className="back">{rings}</span><Pic name="lamine" className="me" /><Pic name="rocker-1" className="him" /><Pic name="rocker-dizzy" className="him two" /><Pic name="rocker-turn" className="box" /><Pic name="star-on" className="star" /><Pic name="star-on" className="star two" /><Pic name="ball" className="ball" /></>,
  power: <><Pic now name="rocker-power" className="shot" /></>,
};
