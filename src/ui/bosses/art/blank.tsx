/** Mister Blank without words: into the puddle, a shape over the head, touch him, and his part with this shape gets its colour. Every colour has its shape. */
import type { ReactNode } from "react";
import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./blank.css";

type Name = "heart" | "star" | "drop" | "leaf";
const dip = (n: Name): ReactNode => <><Pic name="bed-gold" className="dish" /><Pic name={`blank-puddle-${n}`} className="pool" /><Pic name="lamine" className="me" /><Pic name={`blank-${n}`} className="mark" /></>;
const mix = (one: Name, two: Name): ReactNode => <><Pic name="bed-gold" className="dish" /><Pic name={`blank-puddle-${one}`} className="pool" /><Pic name={`blank-puddle-${two}`} className="pool two" /><Pic name="lamine" className="me" /><Pic name={`blank-${one}`} className="mark" /><Pic name="blank-leaf" className="mark leaf" /></>;
const paint = (n: Name): ReactNode => <><Pic name="bed-gold" className="dish" /><Pic name="blank-white" className="him" /><Pic name="blank-color" className={`him full paint-${n}`} /><Pic name="lamine" className="me" /><Pic name={`blank-${n}`} className="mark" /></>;
export const art: BossArt = {
  signs: {
    "dip-heart": dip("heart"), "dip-star": dip("star"), "dip-drop": dip("drop"), "mix-star": mix("star", "drop"), "mix-drop": mix("drop", "star"),
    "paint-heart": paint("heart"), "paint-star": paint("star"), "paint-drop": paint("drop"), "paint-leaf": paint("leaf"),
    dye: <><Pic name="bed-gold" className="dish" /><Pic name="crook-sneak" className="him" /><Pic name="lamine" className="me" /><Pic name="blank-heart" className="mark" /></>,
    sponge: <><Pic name="bed-gold" className="dish" /><Pic name="blank-color" className="him" /><Pic name="blank-sponge" className="sponge" /><Pic name="ball" className="ball" /></>,
    glad: <><Pic name="bed-gold" className="dish" /><Pic name="blank-glad" className="him" /><Pic name="ball" className="ball" /></>,
  },
  film: <><i className="flood" /><Pic name="blank-puddle-heart" className="pool" /><Pic name="blank-puddle-star" className="pool two" /><Pic name="blank-white" className="him" /><Pic name="blank-color" className="him heart" /><Pic name="blank-color" className="him star" /><Pic name="blank-glad" className="him glad" /><Pic name="lamine" className="me" /><Pic name="blank-heart" className="mark" /><Pic name="sprinkle" className="me two" /><Pic name="blank-star" className="mark two" /><Pic name="ball" className="ball" /></>,
  power: <><i className="road" /><Pic now name="blank-power" className="shot" /></>,
};
