import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./pepperoni.css";

const pie=(mode:"cut"|"turn"|"olive")=><svg className="pepperoni-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="45" fill="#b8481d" stroke="#ffec9c" strokeWidth="5"/>
  <g className={"pepperoni-"+mode}>
    <circle cx="50" cy="50" r="36" fill="#ffca56" stroke="#e88e36" strokeWidth="7"/>
    {[[29,38],[48,27],[68,39],[66,62],[40,70]].map(([x,y])=>
      <circle key={x} cx={x} cy={y} r="7" fill="#d53224"/>)}
    <path d="M12 50H88" stroke="#672c2a" strokeWidth="5" strokeDasharray="8 5"/>
  </g>
  {mode==="olive"?<g className="pepperoni-roll">
    <circle cx="48" cy="49" r="13" stroke="#3e3540" strokeWidth="9" fill="none"/>
    <path d="M38 41Q43 35 50 37" fill="none" stroke="#99b764" strokeWidth="4"/>
  </g>:<g className="pepperoni-wheel">
    <path d="M29 37L41 16" stroke="#5a3142" strokeWidth="9" strokeLinecap="round"/>
    <circle cx="26" cy="40" r="13" stroke="#fff8cc" strokeWidth="3" fill="#8297a4"/>
    <circle cx="26" cy="40" r="4" fill="#39263d"/>
  </g>}
</svg>;
export const art:BossArt={
  signs:{cut:pie("cut"),turn:pie("turn"),olive:pie("olive")},
  power:<Pic now name="pepperoni-power" className="pepperoni-prize"/>,
};
