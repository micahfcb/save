import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./crumble.css";

const icon=(step:string)=><svg className="crumble-card" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#2f2151" stroke="#ffcf6b" strokeWidth="5"/>
  <rect x="38" y="34" width="24" height="38" fill="#fff1ce"/>
  {[34,66].map(x=><rect key={x} x={x-6} y="28" width="12" height="50" rx="6" stroke="#efa564" strokeWidth="3" fill="#8d472a"/>)}
  <circle cx="18" cy="54" r="8" fill="#5ed6ff" stroke="white" strokeWidth="3" className={step==="first"?"crumble-ping":""}/>
  {step!=="first"&&<circle cx="82" cy="54" r="8" fill="#ff6e94" stroke="white" strokeWidth="3" className={step==="other"?"crumble-ping":""}/>}
  {step==="swap"&&<path d="M25 29Q46 4 73 24L66 12M73 24L59 26M74 75Q54 96 28 80L42 77M28 80L34 90" fill="none" stroke="#ffe158" strokeWidth="5" strokeLinejoin="round"/>}
  {step==="turn"&&<ellipse className="crumble-ping" cx="66" cy="53" rx="11" ry="29" stroke="#fff071" strokeWidth="4" fill="none"/>}
</svg>;
export const art:BossArt={
  signs:{first:icon("first"),other:icon("other"),swap:icon("swap"),turn:icon("turn")},
  power:<Pic now name="crumble-power" className="crumble-shot"/>,
};
