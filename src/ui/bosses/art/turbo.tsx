/** Turbo without words: the arrow turns, the car follows it into the wall of tires, and there he lies on his roof. */
import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./turbo.css";

export const art: BossArt = {
  signs: {
    flip: <><Pic name="bed-gold" className="dish" /><Pic name="race-blade" className="blade" /><Pic name="ball" className="ball" /></>,
    belly: <><Pic name="bed-gold" className="dish" /><Pic name="race-car" className="car" /><Pic name="ball" className="ball" /></>,
  },
  film: <><i className="road" /><i className="side" /><Pic name="race-tires" className="tires" /><Pic name="race-drum" className="drum" /><Pic name="race-blade" className="blade" /><Pic name="race-car" className="car" /><Pic name="star-on" className="star" /><Pic name="star-on" className="star two" /><Pic name="ball" className="ball" /></>,
  power: <><i className="way w0" /><i className="way w1" /><i className="way w2" /><Pic now name="race-car" className="shot" /></>,
};
