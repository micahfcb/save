import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./glitz.css";

const stars = [0, 1, 2, 3, 4].map((i) => <Pic key={i} name="glitz-star" className={`st st${i}`} />);
export const art: BossArt = {
  // She hops in the light, and its stars come on.
  signs: { light: <><Pic name="bed" className="dish" /><Pic name="glitz-spot" className="spot" /><Pic name="glitz-1" className="her" />{stars}</> },
  // A ring of hearts and stars opens around her.
  power: <Pic now name="glitz-power" className="ring" />,
};
