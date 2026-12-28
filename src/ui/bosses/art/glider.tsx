import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./glider.css";

const wind = <span className="wind"><i /><i /><i /></span>;
export const art: BossArt = {
  signs: {
    fan: <><Pic name="bed" className="dish" /><Pic name="glider-board" className="board" />{wind}<Pic name="glider-fan" className="fan" /><Pic name="ball" className="ball" /></>,
    wind: <><Pic name="bed" className="dish" /><Pic name="glider-board" className="board" />{wind}<Pic name="glider-plane" className="plane" /></>,
  },
  film: <><Pic name="glider-board" className="board" />{wind}<Pic name="glider-fan" className="fan" /><Pic name="glider-plane" className="plane" /><Pic name="glider-stuck" className="stuck" /><Pic name="lamine" className="me" /><Pic name="ball" className="ball" /></>,
  power: <Pic now name="glider-squad" className="shot" />,
};
