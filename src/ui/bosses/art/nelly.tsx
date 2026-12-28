import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./nelly.css";

const dive=(move:"wear"|"wipe"|"dash")=><svg className="nelly-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#075073" stroke="#d4fbff" strokeWidth="5"/>
  <g fill="#35b2ca" stroke="#a4fcff" strokeWidth="2">
    <circle cx="32" cy="21" r="6"/><circle cx="46" cy="25" r="3"/><circle cx="68" cy="78" r="5"/>
  </g>
  <g className={"nelly-"+move} strokeLinejoin="round" strokeLinecap="round">
    <path d="M12 46H88" stroke="#f65368" strokeWidth="10"/>
    {[-1,1].map(d=><g key={d} transform={`translate(${50+17*d} 49)`}>
      <rect x="-16" y="-14" width="32" height="28" rx="11" fill={move==="wipe"?"#bce5e9":"#2abdda"} stroke="#ffda69" strokeWidth="5"/>
      <path d="M-8 0Q-8-7-2-7H3" stroke="#fff" strokeWidth="4" fill="none"/>
    </g>)}
  </g>
  {move==="dash"&&<path d="M24 68H69L61 60M69 68L61 76" stroke="#feff90" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" fill="none"/>}
  {move==="wipe"&&<path className="nelly-cloth" d="M28 42L45 35L58 54L40 64Z" fill="#f575a0" stroke="#fff9f1" strokeWidth="4" strokeLinejoin="round"/>}
</svg>;
export const art:BossArt={
  signs:{goggles:dive("wear"),wipe:dive("wipe"),dash:dive("dash")},
  power:<Pic now name="nelly-power" className="nelly-prize"/>,
};
