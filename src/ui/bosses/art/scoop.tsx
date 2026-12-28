import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./scoop.css";

const ray=(melt:boolean)=><svg viewBox="0 0 100 100" className="scoop-dial" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#3e2064" stroke="#fff5dd" strokeWidth="5"/>
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M25 29V68H72" fill="none" stroke="#ffc53a" strokeWidth="9"/>
    <path d="M25 29V68H72" fill="none" stroke="#fffdd1" strokeWidth="4"/>
    <g stroke="#ffda3e" strokeWidth="4">
      <path d="M16 26H45M31 11V41M21 16L41 36M21 36L41 16"/>
      <circle cx="31" cy="26" r="10" fill="#fff9b8"/>
    </g>
    <path className="scoop-flash" d="M25 41V68H65" stroke="white" strokeWidth="5" fill="none" strokeDasharray="9 50"/>
    <g className="scoop-glass">
      <path d="M16 56L37 78" stroke="#7a9edf" strokeWidth="13"/>
      <path d="M17 54L39 76" stroke="#c7fffc" strokeWidth="8"/>
    </g>
    {melt?<g>
      <path d="M51 75Q48 69 55 66Q54 46 68 46Q86 47 82 67Q92 76 77 76Z" fill="#ff8aaa" stroke="#fff" strokeWidth="4" className="scoop-ice"/>
      <path d="M53 77H78" stroke="#ff98bb" strokeWidth="7"/>
    </g>:<path d="M44 51Q53 29 79 40M75 25L82 41L66 45" fill="none" stroke="white" strokeWidth="6"/>}
  </g>
</svg>;
const weather=(cloud:boolean)=><svg className="scoop-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#3e2064" stroke="#fff5dd" strokeWidth="5"/>
  {cloud?<g>
    <circle cx="56" cy="39" r="20" fill="#ffcf35" stroke="#ffed9b" strokeWidth="4"/>
    <path d="M25 70A11 11 0 1 1 27 48A16 16 0 0 1 58 44A13 13 0 0 1 73 68Z" className="scoop-cloud" fill="#dcd9ff" stroke="#fff" strokeWidth="4"/>
  </g>:<g strokeLinejoin="round">
    <ellipse cx="50" cy="66" rx="34" ry="14" fill="#81def4" stroke="#d9ffff" strokeWidth="4"/>
    <path d="M25 66L47 61M51 70L68 66" stroke="#fff" strokeWidth="3"/>
    <path d="M32 25L46 26L48 40L61 45Q68 49 63 56L27 52Z" fill="#ff776c" stroke="#fff" strokeWidth="4" className="scoop-skid"/>
  </g>}
</svg>;
export const art:BossArt={
  signs:{turn:ray(false),melt:ray(true),cloud:weather(true),ice:weather(false)},
  power:<Pic now name="scoop-power" className="scoop-prize"/>,
};
