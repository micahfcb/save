import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import { SHAPES } from "../nugget.ts";
import "./nugget.css";

/** A hand comes and lifts the shape that lies there. */
const take = (s: string) => <><Pic name="bed" className="dish" /><Pic name={`nugget-${s}`} className="bit" /><Pic name="hand-open" className="hand" /></>;
/** It flies into the cup that has a hole like it, and the cup hops for joy. */
const into = (s: string) => <><Pic name="bed-gold" className="dish" /><Pic name={`cup-${s}`} className="cup" /><Pic name={`nugget-${s}`} className="bit" /></>;
export const art: BossArt = {
  signs: Object.fromEntries(SHAPES.flatMap((s) => [[`take-${s}`, take(s)], [`into-${s}`, into(s)]])),
  // He rolls through all three as a ball of crumbs, and they tumble like pins.
  power: <Pic now name="nugget-power" className="roll" />,
};
