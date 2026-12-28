import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./oldbubbles.css";

const reel=(mode:"hold"|"loose"|"net")=><svg className="oldbubbles-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#245471" stroke={mode==="loose"?"#6effc4":"#d0f3d2"} strokeWidth="5"/>
  <path d="M10 61Q21 55 32 61T54 61T78 61L90 60A42 42 0 0 1 10 61" fill="#338daa"/>
  <path d="M17 64Q19 32 44 21" stroke="#ffc37c" strokeWidth="6" strokeLinecap="round" fill="none"/>
  <path d={mode==="loose"?"M44 21L70 60":"M44 21Q41 57 70 60"} stroke={mode==="loose"?"#6effc4":"#fff8bc"} strokeWidth="4" fill="none"/>
  <circle cx="22" cy="52" r="11" fill="#ecbd77" stroke="#823f34" strokeWidth="4"/>
  <g className={"oldbubbles-"+mode}>
    <ellipse cx="62" cy="64" rx="16" ry="11" fill="#ffa439" stroke="#fff1ab" strokeWidth="3"/>
    <path d="M75 64L88 55V74Z" fill="#ff7655"/>
    <circle cx="56" cy="61" r="4" fill="#36274d"/>
    <path d="M47 67Q56 63 65 71L56 79Z" fill="white"/>
  </g>
  {mode==="net"?<g stroke="#fff9cc" strokeWidth="3" fill="none">
    <ellipse cx="58" cy="65" rx="25" ry="17"/><path d="M39 56L75 73M36 67L62 81M34 77L74 50M54 82L81 62M37 54L19 34"/>
  </g>:mode==="loose"?<path d="M62 44V19M50 30L62 18L74 30" stroke="#ffda72" strokeLinecap="round" strokeWidth="4"/>:
    <path d="M10 46Q6 27 24 30L17 25M24 30L17 36" stroke="#fff39a" strokeWidth="4" strokeLinecap="round" fill="none"/>}
</svg>;
export const art:BossArt={
  signs:{reel:reel("hold"),loose:reel("loose"),net:reel("net")},
  power:<Pic now name="oldbubbles-power" className="oldbubbles-prize"/>,
};
