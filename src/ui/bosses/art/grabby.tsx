import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./grabby.css";

const toy=(mode:"wait"|"leave"|"snap")=><svg className="grabby-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#54245e" stroke="#ffda84" strokeWidth="5"/>
  <ellipse cx="50" cy="76" rx="29" ry="10" fill="#240e3f" stroke="#ffe354" strokeDasharray="7 4" strokeWidth="3"/>
  <g className={"grabby-toy-"+mode} stroke="#fff5d0" strokeWidth="2.8" fill="#c4743d">
    <circle cx="35" cy="56" r="8"/><circle cx="65" cy="56" r="8"/>
    <ellipse cx="50" cy="66" rx="21" ry="16"/>
    <ellipse cx="50" cy="71" rx="9" ry="7" fill="#ffe6b0" stroke="none"/>
    <path fill="#74dcff" stroke="#31254c" strokeWidth="1.8" d="M50 82 40 77Q36 84 40 89L50 85 60 89Q64 84 60 77Z"/>
    <circle cx="50" cy="83" r="3.5" fill="#fff2b8" stroke="none"/>
    <g stroke="none" fill="#392034"><circle cx="41" cy="64" r="3.3"/><circle cx="59" cy="64" r="3.3"/><ellipse cx="50" cy="70" rx="5" ry="3.5"/></g>
  </g>
  <g className={"grabby-claw-"+mode}>
    <path d="M50 8V24" stroke="#92e4df" strokeWidth="6"/>
    <path d="M50 22L24 34L29 51M50 22L76 34L71 51" fill="none" stroke="#adffff" strokeLinejoin="round" strokeWidth="6"/>
    <circle cx="50" cy="24" r="9" fill="#32b5cc" stroke="white" strokeWidth="3"/>
  </g>
  {mode==="leave"&&<g className="grabby-exit" fill="none" strokeLinejoin="round">
    <path d="M53 49H83M70 36L83 49L70 62" stroke="#432051" strokeWidth="11"/>
    <path d="M53 49H83M70 36L83 49L70 62" stroke="#ffde29" strokeWidth="6"/>
  </g>}
  {mode==="snap"&&<path d="M36 10L49 19L61 8L56 22L71 23L54 28L56 41L45 31L31 40L39 27L26 21L42 20Z" fill="#ffec78"/>}
</svg>;
// Before Grabby arrives, the floor pads catch running crooks.
const bounce=<svg className="grabby-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#54245e" stroke="#ffda84" strokeWidth="5"/>
  <ellipse cx="50" cy="74" rx="31" ry="11" fill="#2a659e" stroke="#a6ffef" strokeWidth="4"/>
  <ellipse cx="50" cy="67" rx="29" ry="10" fill="#65d9ef" stroke="#fffbd9" strokeWidth="3"/>
  <path className="grabby-lift" d="M42 59V39H28L50 15L72 39H58V59Z" fill="#ffda35" stroke="#fff7d3" strokeWidth="3"/>
</svg>;
export const art:BossArt={
  signs:{bounce:bounce,wait:toy("wait"),leave:toy("leave"),snap:toy("snap")},
  power:<Pic now name="grabby-power" className="grabby-prize"/>,
};
