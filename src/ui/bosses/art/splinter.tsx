import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./splinter.css";

const plank=(mode:"tilt"|"tap"|"stand")=><svg className="splinter-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#303d4e" stroke="#fff4cf" strokeWidth="5"/>
  <path d="M40 82L50 62L60 82Z" stroke="#ffe5ad" strokeWidth="3" fill="#864f37" strokeLinejoin="round"/>
  <g className={"splinter-"+mode}>
    <rect x="14" y="56" width="72" height="12" rx="4" stroke="#ffdb93" fill="#d07d41" strokeWidth="4"/>
    <path d="M21 62H46M62 62L73 61" stroke="#75382c" strokeWidth="3" strokeLinecap="round"/>
    <g className={mode==="tap"?"splinter-peg":mode==="stand"?"splinter-bent":""}>
      <path d="M34 57V42H29V33H47V42H42V57" fill="#ff8467" stroke="#ffede3" strokeWidth="3" strokeLinejoin="round"/>
    </g>
    {mode==="tilt"&&<path d="M58 47Q62 25 73 30Q81 32 80 47Z" stroke="#ffeabc" strokeWidth="4" fill="#bb703c"/>}
  </g>
  {mode==="tap"&&<path className="splinter-boot" d="M20 21L36 14L43 19Q55 16 54 28L25 31Z" fill="#32c9d5" stroke="#fff" strokeWidth="4" strokeLinejoin="round"/>}
  {mode==="stand"&&<path d="M70 46Q75 26 50 26L59 18M50 26L60 34" fill="none" stroke="#ffdf67" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>}
</svg>;
const still=<svg className="splinter-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#285661" stroke="#ffdf97" strokeWidth="5"/>
  {[-1,1].map(d=><g key={d} transform={`translate(${50+d*16} 48) rotate(${d*10})`}>
    <path d="M-10 9Q-16-17-6-22Q11-28 11-8L9 9Z M-9 14H9V22Q0 30-9 22Z" fill="#ffefbe"/>
  </g>)}
</svg>;
export const art:BossArt={
  signs:{still:still,tilt:plank("tilt"),peg:plank("tap"),straight:plank("stand")},
  power:<Pic now name="splinter-power" className="splinter-prize"/>,
};
