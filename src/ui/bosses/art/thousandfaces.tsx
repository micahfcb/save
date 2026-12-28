import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./thousandfaces.css";

const match=(mode:"hat"|"cape"|"hug"|"specs")=><svg className="thousandfaces-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#683971" stroke="#ffdd81" strokeWidth="5"/>
  <rect x="12" y="20" width="42" height="60" rx="8" stroke="#ebb874" strokeWidth="4" fill="#fdf3d8"/>
  {[0,1].map(i=><g key={i} transform={"translate("+(i?68:33)+" 50)"}>
    <g className={i&&mode==="cape"?"thousandfaces-drop":""}>
      <path d="M-11 2L-17 22Q0 29 17 22L11 2Z" stroke="#8b272a" strokeWidth="3" fill="#fb6458"/>
      <path d="M-5 14L0 19L7 10" stroke="white" strokeWidth="3" fill="none"/>
    </g>
    <circle cy="-1" r="14" fill="#ffc28f" stroke="#663440" strokeWidth="2"/>
    <g fill="#4c2142"><circle cx="-5" cy="-2" r="2.5"/><circle cx="5" cy="-2" r="2.5"/></g>
    {mode==="specs"&&<g className={i?"thousandfaces-drop":""} stroke="#452345" strokeWidth="2">
      <path d="M-16-4H16" strokeWidth="5"/>
      {[-8,8].map(x=><circle key={x} cx={x} cy="-4" r="7" fill="#ffcf22"/>)}
      {[-8,8].map(x=><circle key={x} cx={x} cy="-4" r="3" fill="#452345" stroke="none"/>)}
    </g>}
    <path d="M-5 4Q0 10 5 4" stroke="#643148" strokeWidth="2.5" fill="none"/>
    <g className={i&&mode==="hat"?"thousandfaces-drop":""}>
      <path d="M-12-10L-9-24H10L12-10Z" stroke="#155262" strokeWidth="3" fill="#26b5bc"/>
      <path d="M-16-9H16" stroke="#186c87" strokeWidth="6" strokeLinecap="round"/>
    </g>
  </g>)}
  {mode==="hug"&&<path className="thousandfaces-heart" d="M50 72Q21 53 41 48Q47 47 50 52Q54 46 61 49Q77 55 50 72" stroke="#fff3ca" strokeWidth="3" fill="#ff4264"/>}
</svg>;
export const art:BossArt={
  signs:{specs:match("specs"),hat:match("hat"),cape:match("cape"),hug:match("hug")},
  power:<Pic now name="thousandfaces-power" className="thousandfaces-prize"/>,
};
