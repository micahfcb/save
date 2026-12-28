import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./keeper.css";

const pitch=(shot:boolean,gate=false)=><svg viewBox="0 0 100 100" className="keeper-dial" aria-hidden="true">
  <circle cx="50" cy="50" r="47" fill="#006964" stroke="#d5ffcf" strokeWidth="4"/>
  <path d="M24 33V17H76V33M13 45H87" fill="none" stroke="#fff" strokeWidth="4"/>
  {gate&&<g fill="#ffd342" stroke="#fff" strokeWidth="3">
    <path d="M43 51L50 33L57 51Z M43 83L50 73L57 83Z"/>
  </g>}
  <g opacity={gate?0:1} className="keeper-diver" stroke="#173641" strokeWidth="2.5" fill="#ffce42">
    <path d="M46 39L37 29Q35 23 40 24L44 27V16Q46 12 49 17V12Q52 8 54 13V17Q59 11 60 18L59 30L55 39Z"/>
    <path d="M44 38H56V43H44Z" fill="#ff6d4e"/>
  </g>
  <circle cx="25" cy="66" r="11" fill="#fe7584" stroke="#fff" strokeWidth="3"/>
  <circle cx="75" cy="66" r="11" fill="#5dbfff" stroke="#fff" strokeWidth="3"/>
  <path stroke="#ffe763" d={shot?"M70 59L62 24M55 35L62 24L71 32":"M32 65H65L54 53M65 65L54 77"} strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" fill="none"/>
  <g className={shot?"keeper-kick":"keeper-pass"} transform={shot?"translate(69 56)":"translate(32 66)"}>
    <g className="keeper-ball">
      <circle r="9" fill="#fff" stroke="#1a344f" strokeWidth="2"/>
      <path d="M0 -5L5 -1L3 4H-3L-5 -1Z" fill="#1a344f"/>
    </g>
  </g>
</svg>;
export const art:BossArt={
  signs:{
    bank:<svg className="keeper-dial" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="#006964" stroke="#dcffca" strokeWidth="5"/>
      <rect x="23" y="18" width="54" height="13" rx="5" fill="#ff9249" stroke="#fff" strokeWidth="4"/>
      <path d="M24 69L49 33L75 69L58 65M75 69L76 52" stroke="#ffe353" fill="none" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="keeper-bank">
        <circle cx="24" cy="69" r="11" fill="#fff" stroke="#212347" strokeWidth="2"/>
        <path d="M19 67L24 63L29 67L27 74H21Z" fill="#212347"/>
      </g>
    </svg>,
    set:<><span className="keeper-progress"><Pic name="beads-off"/><Pic name="beads-on" className="part on"/></span><svg className="keeper-dial" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="#006964" stroke="#dcffca" strokeWidth="5"/>
      <path d="M10 50H90" stroke="#ffe763" strokeWidth="8"/>
      <g stroke="white" strokeWidth="4" strokeLinejoin="round">
        <path d="M18 47Q14 27 26 23Q39 22 39 40L36 62H23Z M24 68H36V76H24Z" fill="#ff7887"/>
        <path d="M59 39Q60 21 73 23Q86 26 81 45L76 62H62Z M63 68H75V76H63Z" fill="#5dabff"/>
      </g>
    </svg></>,gate:pitch(false,true),pass:pitch(false),shoot:pitch(true)},
  power:<Pic now name="keeper-power" className="keeper-prize"/>,
};
