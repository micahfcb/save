import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./dough.css";

const aim = <><Pic name="bed-gold" className="dish" /><i className="dough-door" /><Pic name="dough-1" className="dough-roll" /><Pic name="lamine" className="dough-player" /></>;
export const art: BossArt = {
  signs: {
    behind: aim, roll: aim,
    gate: <><Pic name="bed" className="dish" /><i className="dough-door" /><i className="dough-shutter" /></>,
    bun: <><Pic name="bed" className="dish" /><Pic name="dough-power" className="dough-roll" /><Pic name="lamine" className="dough-player" /></>,
  },
  power: <Pic now name="dough-power" className="dough-spin" />,
};
