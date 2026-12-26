import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./zap.css";

/** A bulb that goes on. */
const Bulb = () => <><Pic name="zap-bulb" className="bulb" /><Pic name="zap-lit" className="bulb lit" /></>;
export const art: BossArt = {
  signs: {
    plate: <><Pic name="bed" className="dish" /><Pic name="zap-plate" className="plate" /><Pic name="lamine" className="me" /><Pic name="zap-spark" className="spark" /></>,
    spark: <><Pic name="bed-gold" className="dish" /><Pic name="lamine" className="me" /><Pic name="zap-spark" className="spark" /><Pic name="zap-1" className="him" /></>,
    bulb: <><Pic name="bed-gold" className="dish" /><Bulb /><Pic name="lamine" className="me" /><Pic name="zap-spark" className="spark" /></>,
    pass: <><Pic name="bed-gold" className="dish" /><Pic name="lamine" className="me" /><Pic name="sprinkle" className="mate" /><Pic name="zap-spark" className="spark" /></>,
  },
  film: <><Bulb /><Pic name="lamine" className="me" /><Pic name="zap-spark" className="spark" /><Pic name="zap-1" className="him" /><Pic name="zap-dizzy" className="small" /><Pic name="ball" className="ball" /></>,
  power: <><Pic now name="zap-chain" className="shot" /><Pic now name="zap-chain" className="shot two" /><Pic now name="zap-chain" className="shot three" /></>,
};
