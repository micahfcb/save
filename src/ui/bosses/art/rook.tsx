import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./rook.css";

const move=(part:"choose"|"slide"|"splash")=><svg className="rook-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#245f64" stroke="#fce0a4" strokeWidth="5"/>
  <g transform="translate(14 25)">
    {[0,1,2,3,4,5].map(i=><rect key={i} x={i%3*24} y={Math.floor(i/3)*24} width="24" height="24" fill={i%2?"#76b194":"#fff5ce"}/>)}
  </g>
  <rect x="63" y="50" width="22" height="22" rx="3" fill="#49b6dc" stroke="#28567f" strokeWidth="3"/>
  {part==="choose"?<g className="rook-choose">
    <path d="M39 27H61V47H39Z" fill="#ff9d31" stroke="#8f4619" strokeWidth="3"/>
    <path d="M43 34L49 40L58 29" fill="none" stroke="white" strokeWidth="4"/>
  </g>:<path d="M29 61H62M50 51L62 61L50 70" stroke="#b4512c" strokeWidth="5" strokeLinejoin="round" fill="none"/>}
  <g className={"rook-"+part+"-tower"} fill="#875974" stroke="#432849" strokeWidth="3" strokeLinejoin="round">
    <path d="M12 32V20H18V26H23V20H29V26H34V20H40V32L34 37L37 50H15L18 37Z"/>
    <path d="M13 50H39V56H13Z" fill="#c49387"/>
  </g>
  {part==="splash"&&<path className="rook-spray" d="M64 43L61 30M73 44V24M82 43L86 31" stroke="#95efff" strokeWidth="5" strokeLinecap="round"/>}
</svg>;
export const art:BossArt={
  signs:{choose:move("choose"),slide:move("slide"),splash:move("splash")},
  power:<Pic now name="rook-power" className="rook-prize"/>,
};
