import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./shaky.css";

const tray=(act:"order"|"lead"|"jump")=><svg className="shaky-dial" viewBox="0 0 100 100" aria-hidden="true" strokeLinejoin="round">
  <circle cx="50" cy="50" r="46" fill="#513358" stroke="#fff3bd" strokeWidth="5"/>
  <path d="M50 51L65 77H35Z" fill="#76ddd7" stroke="#2a163d" strokeWidth="4"/>
  <g className={act==="jump"?"shaky-launch":""}>
    <path d="M14 59L85 51" stroke="#331b42" strokeWidth="12" strokeLinecap="round"/>
    <path d="M14 59L85 51" stroke="#ffce74" strokeWidth="6" strokeLinecap="round"/>
    <g className={act==="jump"?"shaky-sip":""}>
      <path d="M66 29L70 49H82L86 29Z" fill="#f18593" stroke="#fff2cb" strokeWidth="3"/>
      <path d="M77 30L79 17L84 15" fill="none" stroke="#ffb5b4" strokeWidth="4"/>
    </g>
    <g className={act==="lead"?"shaky-line":""}>
      {[22,39].map(x=><g key={x}><circle cx={x} cy="45" r="8" fill={x===22?"#ffd651":"#86dbd4"}/>
        <path d={`M${x-2} 44v2m5-2v2`} stroke="#492751" strokeWidth="2.8" strokeLinecap="round"/></g>)}
    </g>
  </g>
  <path className="shaky-hop" d={act==="lead"?"M20 28H47L38 20M47 28L38 35":"M34 15V34L25 25M34 34L43 25"} stroke="white" fill="none" strokeWidth="5" strokeLinecap="round"/>
</svg>;
export const art:BossArt={
  signs:{order:tray("order"),lead:tray("lead"),jump:tray("jump")},
  power:<Pic now name="shaky-power" className="shaky-prize"/>,
};
