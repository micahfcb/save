import type { ReactNode } from "react";
import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./printer.css";

const COLORS = ["blue", "yellow", "pink"];
const each = (name: string, make: (color: string) => ReactNode) => Object.fromEntries(COLORS.map((c) => [`${name}-${c}`, make(c)]));
/** Before it the printer works in another colour than the spool that comes. */
const before = (c: string, name: string, other: string) => (c === "blue" ? other : name);
export const art: BossArt = {
  signs: {
    ...each("take", (c) => <><Pic name="bed" className="dish" /><Pic name={`printer-${c}`} className="spool" /><Pic name="hand-open" className="hand" /></>),
    ...each("feed", (c) => <><Pic name="bed-gold" className="dish" /><Pic name={before(c, "printer-whole", "printer-other")} className="him" /><Pic name={`printer-tied-${c}`} className="tied" /><Pic name="lamine" className="me" /><Pic name={`printer-${c}`} className="spool" /></>),
    ...each("desk", (c) => <><Pic name="bed-gold" className="dish" /><Pic name="crook-sneak" className="crook" /><Pic name={before(c, "printer-desk", "printer-desk-other")} className="him" /><Pic name={`printer-mess-${c}`} className="tied" /><Pic name={`printer-${c}`} className="spool" /></>),
    lid: <><Pic name="bed" className="dish" /><Pic name="printer-shut" className="him" /><Pic name="printer-whole" className="tied" /><Pic name="ball" className="ball" /></>,
  },
  film: <><Pic name="printer-whole" className="him" /><Pic name="printer-tied-pink" className="tied" /><Pic name="printer-dizzy" className="small" /><Pic name="lamine" className="me" /><Pic name="printer-pink" className="spool" /><Pic name="ball" className="ball" /></>,
  power: <><Pic now name="printer-fence" className="wall" /><Pic now name="printer-nozzle" className="nozzle" /></>,
};
