import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./grumble.css";

const hill=(mode:"jump"|"roll"|"plug")=><svg className="grumble-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#432852" stroke="#fcbb5a" strokeWidth="5"/>
  <path d="M8 59Q20 49 30 59T50 59T70 59T92 59A43 43 0 0 1 8 59" fill="#eb5c34"/>
  <path d="M13 70Q25 60 36 70T60 70T86 70" stroke="#ffae39" strokeWidth="6" fill="none"/>
  {mode==="jump"?<g>
    {[24,51,76].map((x,i)=><rect key={x} x={x-12} y={57-i*7} width="24" height="14" rx="6" fill="#fff2c4" stroke="#8d738d" strokeWidth="3"/>)}
    <path d="M24 50Q24 14 50 41Q54 10 73 36" fill="none" stroke="#ffcb56" strokeWidth="5" strokeDasharray="6 3"/>
    <circle className="grumble-hop" cx="24" cy="49" r="8" fill="#69dce3" stroke="white" strokeWidth="3"/>
  </g>:<g>
    <path d="M24 74L50 41H73L83 74Z" fill="#735775" stroke="#c5927a" strokeWidth="3"/>
    <ellipse cx="61" cy="42" rx="14" ry="5" fill="#ffdb70"/>
    <g className={"grumble-"+mode}>
      <circle cx="26" cy="43" r="15" fill="#93b1bb" stroke="#e5fffb" strokeWidth="3"/>
      <path d="M16 37L27 33L36 43L31 53L21 50Z" fill="#5e6891"/>
    </g>
  </g>}
</svg>;
export const art:BossArt={
  signs:{jump:hill("jump"),roll:hill("roll"),plug:hill("plug")},
  power:<Pic now name="grumble-power" className="grumble-prize"/>,
};
