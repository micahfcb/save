import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./tilt.css";

const paddle=(side:number,color:string,shape:string)=><svg className="tilt-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="47" fill="#271656" stroke="#67fff5" strokeWidth="5"/>
  <g transform={side<0?"translate(100 0) scale(-1 1)":undefined}>
    <circle cx="35" cy="27" r="17" stroke={color} strokeWidth="4" fill="#140a43"/>
    <path d={shape} fill={color} transform={side<0?"translate(70 0) scale(-1 1)":undefined}/>
    <path d="M54 56L37 32" stroke="#ffed8f" strokeWidth="4" strokeDasharray="5 4"/>
    <g className="tilt-steel">
      <circle cx="54" cy="56" r="12" stroke="#fff" strokeWidth="2" fill="#8faacd"/>
      <path d="M47 56Q48 50 54 49" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none"/>
    </g>
    <g className="tilt-flip">
      <path d="M71 57Q88 61 80 74L42 86Q28 84 33 74Z" stroke="#fff5bb" strokeWidth="3" fill="#ff973c"/>
      <circle cx="74" cy="67" r="5" fill="#b23a43"/>
    </g>
  </g>
</svg>;
const jackpot=<svg className="tilt-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="47" fill="#291452" stroke="#ff5499" strokeWidth="5"/>
  {Array.from({length:12},(_,i)=><circle key={i} cx="50" cy="13" r="4.5" transform={`rotate(${i*30} 50 50)`} fill={i%2?"#78ffe9":"#ffe257"}/>)}
  <path d="M50 20L59 39L80 41L65 56L68 78L50 67L31 78L35 56L19 41L41 39Z" stroke="#fff7ce" strokeWidth="3" fill="#ffb133"/>
</svg>;
export const art:BossArt={
  signs:{settle:<svg viewBox="0 0 100 100" className="tilt-dial" aria-hidden="true">
    <circle cx="50" cy="50" r="46" fill="#271656" stroke="#67fff5" strokeWidth="5"/>
    <ellipse cx="50" cy="64" rx="36" ry="20" fill="#ff529a" stroke="#fff498" strokeWidth="4"/>
    <g fill="#fff" stroke="#281952" strokeWidth="3">
      <path d="M27 32C27 16 45 16 45 32L42 54H29Z M29 58H43V67Q36 72 29 67Z"/>
      <path d="M55 32C55 16 73 16 73 32L71 54H58Z M57 58H71V67Q64 72 57 67Z"/>
    </g>
  </svg>,star:paddle(1,"#ffd777","M35 13L39 22L49 23L41 30L43 40L35 35L26 40L28 30L21 23L31 22Z"),
    bolt:paddle(-1,"#69e6f9","M34 14H46L37 25H45L27 41L31 29H24Z"),
    crescent:paddle(1,"#ff86c3","M41 15A13 13 0 1 0 47 31A11 11 0 0 1 41 15Z"),jackpot},
  power:<Pic now name="tilt-power" className="tilt-bumper"/>,
};
