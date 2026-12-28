import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./inky.css";

export const art: BossArt = {
  signs: { lead: <svg viewBox="0 0 100 100" className="inky-map" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#151338" stroke="#5845a5" strokeWidth="5"/><path d="M22 63L47 26L78 58" stroke="#61faff" strokeWidth="7" fill="none"/>{[[22,63],[47,26],[78,58]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="10" stroke="white" strokeWidth="4" fill={i===2?"#ffae15":"#16bcde"}/>)}<circle cx="78" cy="58" r="16" fill="none" stroke="#ffe840" strokeWidth="3" className="inky-pulse"/></svg> },
  power: <Pic now name="inky-power" className="inky-shot" />,
};
