import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./plop.css";

export const art: BossArt = {
  signs: {
    bath: <><Pic name="bed" className="dish" /><Pic name="plop-drain" className="drain" /><Pic name="plop-1" className="him" /><Pic name="lamine" className="me" /></>,
    chain: <><Pic name="bed-gold" className="dish" /><Pic name="plop-chain" className="chain" /><Pic name="hand" className="hand" /></>,
    plug: <><Pic name="bed" className="dish" /><Pic name="plop-drain" className="drain" /><Pic name="plop-plug" className="plug" /><Pic name="ball" className="ball" /></>,
    paper: <><Pic name="bed-gold" className="dish" /><Pic name="plop-paper" className="paper" /><Pic name="hand" className="hand" /></>,
  },
  film: <><Pic name="plop-chain" className="chain" /><Pic name="plop-drain" className="drain" /><span className="bowl"><Pic name="plop-1" className="him" /></span><Pic name="plop-dizzy" className="out" /><Pic name="lamine" className="me" /><Pic name="ball" className="ball" /><Pic name="hand" className="hand" /></>,
  power: <><Pic now name="plop-slide" className="shot" /></>,
};
