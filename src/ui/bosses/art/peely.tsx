import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./peely.css";

const curl=(pull:boolean)=><svg className="peely-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#362570" stroke="#fff3ed" strokeWidth="5"/>
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M24 38Q27 17 53 18T83 50Q82 75 58 77L23 49Z" fill="#6af1e9" stroke="#fff" strokeWidth="5"/>
    <path fill="#ae87f8" d="M27 35Q40 39 70 26L78 36L35 53Z"/>
    <path fill="#ff93d0" d="M45 58L80 40L79 53L53 70Z"/>
    <path d="M47 32V39M65 32V39M50 45Q56 51 62 45" fill="none" stroke="#241758" strokeWidth="5"/>
    <path d="M22 46Q52 33 58 78Z" stroke="#3c2952" strokeWidth="4" fill="#fff3de" className="peely-fold"/>
    {pull?<g className="peely-back" strokeWidth="10" stroke="#ffcc3a" fill="none">
      <path d="M42 57L20 79M19 62V80H37"/>
    </g>:<g className="peely-tab"><circle cx="38" cy="57" r="13" fill="none" stroke="#ffcf3a" strokeWidth="6"/>
      <path d="M16 26L22 39M8 46L18 49M28 20L32 32" stroke="white" strokeWidth="4"/></g>}
  </g>
</svg>;
export const art:BossArt={
  signs:{corner:curl(false),pull:<><span className="peely-progress"><Pic name="beads-off"/><Pic name="beads-on" className="part on"/></span>{curl(true)}</>},
  power:<Pic now name="peely-power" className="peely-prize"/>,
};
