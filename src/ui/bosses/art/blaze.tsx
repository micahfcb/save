import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./blaze.css";

export const art: BossArt = {
  signs: {
    hose: <><Pic name="bed-gold" className="dish" /><Pic name="blaze-hose" className="blaze-coupling" /><Pic name="hand" className="blaze-hand" /></>,
    tap: <><Pic name="bed" className="dish" /><Pic name="blaze-tap" className="blaze-tap" /><Pic name="blaze-hose" className="blaze-coupling" /></>,
    knot: <><Pic name="bed" className="dish" /><Pic name="blaze-knot" className="blaze-knot" /><Pic name="ball" className="blaze-ball" /></>,
    spray: <><Pic name="bed" className="dish" /><Pic name="blaze-1" className="blaze-target" /><Pic name="blaze-power" className="blaze-water" /></>,
    wash: <><Pic name="bed" className="dish" /><Pic name="crook-sneak" className="blaze-target" /><Pic name="blaze-power" className="blaze-water" /></>,
  },
  power: <Pic now name="blaze-power" className="blaze-shot" />,
};
