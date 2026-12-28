import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./frank.css";

const rail=(mode:"pour"|"slide"|"bun")=><svg className="frank-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#953848" stroke="#ffdba2" strokeWidth="5"/>
  <path d="M20 36Q69 26 49 49T75 67" fill="none" stroke="#552942" strokeWidth="13" strokeLinecap="round"/>
  <path className={"frank-"+mode} d="M20 36Q69 26 49 49T75 67" fill="none" stroke="#ffd633" strokeWidth="7" strokeLinecap="round"/>
  <g transform="rotate(-32 67 66)">
    <rect x="45" y="51" width="43" height="30" rx="15" fill="#ca7027" stroke="#ffbe6a" strokeWidth="4"/>
    <rect x="46" y="60" width="41" height="11" rx="6" fill="#7c391b"/>
  </g>
  {mode==="pour"?<g className="frank-bottle">
    <path d="M28 65V77L20 80L17 74L17 61Q4 55 17 44L27 44Q43 55 28 65Z" fill="#ffcc26" stroke="#fff1c2" strokeWidth="3" transform="rotate(180 22 60)"/>
    <path d="M13 59H32" stroke="#bb3932" strokeWidth="8"/>
  </g>:<g className={mode==="bun"?"frank-land":"frank-dog"}>
    <path d="M16 34Q33 39 50 31" stroke="#fff5d2" strokeWidth="18" fill="none" strokeLinecap="round"/>
    <path d="M16 34Q33 39 50 31" stroke="#de472c" strokeWidth="13" fill="none" strokeLinecap="round"/>
    <circle cx="24" cy="34" r="2.8" fill="#451e35"/><circle cx="32" cy="34" r="2.8" fill="#451e35"/>
  </g>}
</svg>;
export const art:BossArt={
  signs:{pour:rail("pour"),slide:rail("slide"),bun:rail("bun")},
  power:<Pic now name="frank-power" className="frank-prize"/>,
};
