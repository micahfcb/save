import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./launchy.css";

const rocket=(type:"stack"|"lock"|"go")=><svg className="launchy-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" stroke="#fff2cb" strokeWidth="5" fill="#212951"/>
  <path d="M19 45H29M24 40V50M73 24H81M77 20V28" stroke="#e2f6ff" strokeWidth="3" strokeLinecap="round"/>
  {type==="go"?<g>
    <rect x="22" y="62" width="56" height="13" rx="6" fill="#799dcc" stroke="#acdfef" strokeWidth="4"/>
    <rect className="launchy-press" x="31" y="46" width="38" height="19" rx="8" fill="#fa564c" stroke="#ffb392" strokeWidth="4"/>
    {[0,1,2].map(i=><circle key={i} className={"launchy-lamp"+i} cx={30+i*20} cy="33" r="7" fill={i===2?"#9dff68":"#ffba44"}/>)}
  </g>:<g>
    <path d="M35 62L25 80L45 73H55L75 80L65 62Z" fill="#ff605a" stroke="#ffe0b1" strokeWidth="3"/>
    <rect x="33" y="51" width="34" height="19" rx="5" fill="#7ec3de" stroke="white" strokeWidth="4"/>
    <g className={type==="stack"?"launchy-stack":""}>
      <path d="M37 49V35L50 21L63 35V49Z" fill="#fff7d8" stroke="#ffc75d" strokeWidth="4" strokeLinejoin="round"/>
      <circle cx="50" cy="38" r="6" fill="#416ea3"/>
    </g>
    {type==="lock"&&<g className="launchy-bolt">
      <path d="M49 39H66L75 54L66 69H49L40 54Z" fill="#f7b13d" stroke="#fff4bc" strokeWidth="4"/>
      <path d="M51 54H64" stroke="#633a46" strokeWidth="6" strokeLinecap="round"/>
    </g>}
  </g>}
</svg>;
export const art:BossArt={
  signs:{stack:rocket("stack"),lock:rocket("lock"),launch:rocket("go")},
  power:<Pic now name="launchy-power" className="launchy-prize"/>,
};
