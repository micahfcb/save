import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./yawn.css";

const sleepy=(mode:"tuck"|"toe"|"lamp")=><svg className="yawn-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#30275d" stroke="#fbe2b7" strokeWidth="5"/>
  <path d="M60 19Q79 39 52 39Q84 57 83 26Q72 31 60 19Z" fill="#ffdf81"/>
  {mode==="lamp"?<g>
    <path d="M42 70V44M26 74H60" stroke="#e9bd97" strokeWidth="8" strokeLinecap="round"/>
    <path d="M33 27H54L64 52H22Z" fill="#f68c7c" stroke="#fff4dc" strokeWidth="4" strokeLinejoin="round"/>
    <g className="yawn-cord">
      <path d="M58 51V63" stroke="#fff5cf" strokeWidth="3"/>
      <circle cx="58" cy="64" r="6" fill="#fc6"/>
    </g>
  </g>:mode==="toe"?<g fill="#ecbef7" stroke="#fff9eb" strokeWidth="3">
    {[-1,1].map(d=><g key={d} transform={`translate(${50+14*d} ${47+11*d}) scale(${d} 1)`}>
      <g className={d<0?"yawn-left":"yawn-right"}>
        <path d="M6 7Q6-2 10-7C17-22-14-27-10-8L-6 7Z"/><rect x="-6" y="12" width="12" height="9" rx="4"/>
      </g>
    </g>)}
  </g>:<g>
    <rect x="22" y="30" width="55" height="44" rx="13" fill="#fff4e8"/>
    <path d="M32 43Q38 51 44 43M49 43Q55 51 61 43" stroke="#59304e" strokeWidth="4" fill="none" strokeLinecap="round"/>
    <g className="yawn-tuck">
      <path d="M21 52Q48 44 79 53V72Q50 83 21 72Z" fill="#739de4" stroke="#a8fcff" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M31 55L48 74M47 52L65 73M63 52L77 67" stroke="#b6e5ff" strokeWidth="4"/>
    </g>
  </g>}
</svg>;
export const art:BossArt={
  signs:{tuck:sleepy("tuck"),tiptoe:sleepy("toe"),lamp:sleepy("lamp")},
  power:<Pic now name="yawn-power" className="yawn-prize"/>,
};
