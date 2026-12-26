import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./gift.css";

export const art: BossArt = {
  signs: {
    // He waves, the lid shuts, two boxes change places, and he waves from over there.
    watch: <><Pic name="bed" className="dish" /><Pic name="gift-box" className="other" /><span className="his"><Pic name="gift-box" className="shut" /><Pic name="gift-peep" className="peep" /></span></>,
    // The ball goes past the first one and hits the one in which he is.
    pick: <><Pic name="bed-gold" className="dish" /><Pic name="gift-box" className="a" /><Pic name="gift-box" className="b" /><Pic name="gift-peep" className="peep" /><Pic name="ball" className="ball" /></>,
  },
  // A small present flies over to them, springs open, and all three have a ribbon around them.
  power: <><Pic now name="gift-box" className="shot" /><Pic now name="gift-power" className="burst" />{[0, 1, 2].map((i) => <Pic now key={i} name="gift-bow" className={`bow n${i}`} />)}</>,
};
