import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./strings.css";

const puppet=(mode:"sit"|"bow"|"tip")=><svg className="strings-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#7e2c56" stroke="#ffcf75" strokeWidth="5"/>
  <path d="M22 20H78" stroke="#f6ce94" strokeWidth="7" strokeLinecap="round"/>
  <path d="M26 21V54M50 21V46M74 21V54" stroke="#fff3a6" strokeWidth="2"/>
  <path d={mode==="tip"?"M74 19V54":mode==="bow"?"M50 19V45":"M26 19V54"} stroke="#ffb629" strokeWidth="5"/>
  <g className={"strings-"+mode}>
    <path d="M42 63L38 79M58 63L62 79" stroke="#f3c78a" strokeWidth="7" strokeLinecap="round"/>
    <rect x="37" y="48" width="26" height="21" rx="6" fill="#38b1b5" stroke="#c6ffff" strokeWidth="3"/>
    <circle cx="50" cy="41" r="13" fill="#ffd7a0" stroke="#793b29" strokeWidth="3"/>
    <path d="M45 40V43M55 40V43" stroke="#512139" strokeWidth="4" strokeLinecap="round"/>
    <g className="strings-hat"><path d="M39 34L42 23H58L61 34Z" fill="#492750"/><path d="M33 34H67" stroke="#ed724b" strokeWidth="5"/></g>
    <path d="M38 53L27 56M61 53L73 54" stroke="#ffd399" strokeWidth="7" strokeLinecap="round"/>
  </g>
</svg>;
export const art:BossArt={
  signs:{sit:puppet("sit"),bow:puppet("bow"),tip:puppet("tip")},
  power:<Pic now name="strings-power" className="strings-prize"/>,
};
