import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./wolfie.css";

const actor = (x:number, coat:string) => <g transform={`translate(${x},72)`}>
  <circle cy="-15" r="5" fill={coat}/>
  <path d="M-8 -2L0 -10L8 -2M0 -10V1M-5 8L0 1L5 8" stroke={coat} fill="none" strokeWidth="4" strokeLinecap="round"/>
</g>;
const stage = (kind:string) => <svg viewBox="0 0 100 100" className="wolfie-theater" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#331847" stroke="#eca749" strokeWidth="5"/>
  <path d="M45 85L15 28Q50 4 85 28L55 85Z" fill="#fff3b5"/>
  <g className="wolfie-shadow"><circle cx="50" cy="29" r="8" fill="#291941"/>
    <path d="M32 32L50 44L68 32M50 42V58" stroke="#291941" strokeWidth="8" strokeLinecap="round" fill="none"/>
  </g>
  {kind==="curtain"&&<path d="M15 28Q50 4 85 28V50Q50 38 15 50Z" fill="#c63250"/>}
  {actor(kind==="double"?39:50,"#007dac")}
  {kind==="double"&&actor(61,"#dc325f")}
  <ellipse cx="50" cy="86" rx="12" ry="4" fill="#ffca40"/>
</svg>;
export const art:BossArt={
  signs:{lamp:stage("lamp"),double:stage("double"),curtain:stage("curtain")},
  power:<Pic now name="wolfie-power" className="wolfie-shot"/>,
};
