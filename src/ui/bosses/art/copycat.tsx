import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./copycat.css";

/** He behind the glass, the pie beside him, and the hero before it. `back`: the wrong way round. `left`: the pie is on his left. */
const both = (how: string) => <span className={`copycat-duo ${how}`}><Pic name="bed" className="dish" /><Pic name="copycat-pie" className="pie" /><span className="his"><Pic name="copycat-glass" className="clean" /><Pic name="copycat-cream" className="cream" /></span><i className="pane" /><Pic name="lamine" className="me" /></span>;
export const art: BossArt = {
  signs: {
    // Both go to the right, and he is in the cream.
    lead: both(""), leadleft: both("left"),
    // The hero goes to the left, he goes to the right.
    other: both("back"), otherleft: both("back left"),
    stand: <><Pic name="bed" className="dish" /><i className="ring" /><Pic name="lamine" className="me" /></>,
    kick: <><Pic name="bed-gold" className="dish" /><Pic name="copycat-cream" className="cat" /><Pic name="ball" className="ball" /></>,
    // The hero runs away around a pie, and the bad guy behind him runs into it.
    slip: <><Pic name="bed" className="dish" /><Pic name="copycat-pie" className="pie" /><Pic name="crook-grabber" className="bad" /><Pic name="lamine" className="me" /></>,
  },
  // He holds up his hand mirror, and a twin of light runs from one to the next.
  power: <><Pic now name="copycat-mirror" className="glass" /><Pic now name="copycat-power" className="twin" /></>,
};
