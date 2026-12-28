import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./wobble.css";

const bounce=(high:boolean)=><svg className="wobble-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#422765" stroke="#fff3d6" strokeWidth="5"/>
  <g className="wobble-jelly">
    <path d="M18 77Q14 68 24 60Q26 53 41 57Q51 53 62 57Q79 56 81 72Q80 85 50 85Q26 85 18 77Z" stroke="#d4ff97" strokeWidth="4" fill="#66d866"/>
    <path d="M29 70L32 65L40 64M51 65H62" stroke="white" strokeWidth="5" strokeLinecap="round" fill="none"/>
  </g>
  <g className={high?"wobble-high":"wobble-low"}>
    <path d="M27 38L44 34L49 43L60 44Q66 48 62 54L31 54Z" fill="#fa6057" stroke="#fff" strokeLinejoin="round" strokeWidth="4"/>
  </g>
  {high?<path d="M48 17L57 23L63 13L69 23L78 17L74 32L52 32Z" fill="#ffc233" stroke="#fff399" strokeWidth="3" strokeLinejoin="round"/>:
    <path d="M58 38V16M47 26L58 15L69 26" stroke="#ffdb5b" strokeWidth="7" fill="none" strokeLinejoin="round" strokeLinecap="round"/>}
</svg>;
export const art:BossArt={
  signs:{bounce:bounce(false),crown:bounce(true)},
  power:<Pic now name="wobble-power" className="wobble-prize"/>,
};
