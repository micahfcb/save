import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./hoop.css";

export const art: BossArt = {
  signs: {
    ball: <><Pic name="bed-gold" className="dish" /><Pic name="hoop-ball" className="ball" /><Pic name="hand" className="hand" /></>,
    gold: <><Pic name="bed-gold" className="dish" /><Pic name="hoop-gold" className="ball" /><Pic name="star-on" className="star" /><Pic name="hand" className="hand" /></>,
    bend: <><Pic name="bed" className="dish" /><Pic name="hoop-1" className="up" /><Pic name="hoop-bent" className="down" /><Pic name="hoop-big" className="big" /></>,
    dunk: <><Pic name="bed-gold" className="dish" /><Pic name="hoop-bent" className="him" /><Pic name="hoop-ball" className="ball" /></>,
    round: <><Pic name="bed" className="dish" /><Pic name="hoop-hand" className="him" /><Pic name="hoop-ball" className="ball" /><Pic name="lamine" className="me" /></>,
  },
  film: <><Pic name="hoop-1" className="up" /><Pic name="hoop-bent" className="down" /><Pic name="hoop-dizzy" className="out" /><Pic name="hoop-big" className="big" /><Pic name="hoop-ball" className="ball" /><Pic name="lamine" className="me" /><Pic name="sprinkle" className="mate" /></>,
  power: <><Pic now name="hoop-ball" className="shot" /></>,
};
