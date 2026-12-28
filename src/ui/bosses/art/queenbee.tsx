import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./queenbee.css";

const honey=(mode:"fill"|"wash"|"stick")=><svg className="queenbee-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#543757" stroke="#ffe8a0" strokeWidth="5"/>
  {[[50,50],[50,24],[72,37],[72,63],[50,76],[28,63],[28,37]].map(([x,y],i)=>
    <g key={i} transform={"translate("+x+" "+y+")"}>
      <path d="M-14 0L-7-12H7L14 0L7 12H-7Z" fill="#965843" stroke="#f6c77d" strokeWidth="1.8"/>
      <path className="queenbee-pour" style={{animationDelay:(i*.19)+"s"}} d="M-11 0L-5-9H5L11 0L5 9H-5Z" fill="#ffbf21"/>
    </g>)}
  {mode==="wash"?<g className="queenbee-sweep">
    <path d="M19 52L55 30L64 47L29 68Z" fill="#fffcdf" stroke="#403452" strokeWidth="3"/>
    <path d="M27 54L51 39M31 59L55 44" stroke="#924446" strokeWidth="3"/>
  </g>:mode==="stick"?<g>
    <ellipse cx="50" cy="50" rx="19" ry="13" fill="#ffbf2b" stroke="#453342" strokeWidth="4"/>
    <path d="M44 39V61M54 39V61" stroke="#453342" strokeWidth="7"/>
    <ellipse cx="40" cy="32" rx="10" ry="7" fill="#cdf9f9"/><ellipse cx="60" cy="32" rx="10" ry="7" fill="#cdf9f9"/>
  </g>:null}
</svg>;
export const art:BossArt={
  signs:{fill:honey("fill"),wash:honey("wash"),stick:honey("stick")},
  power:<Pic now name="queenbee-power" className="queenbee-prize"/>,
};
