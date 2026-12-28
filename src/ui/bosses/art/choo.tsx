import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./choo.css";

const track=(curve:boolean,place=false,bridge=false)=><svg className="choo-card" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" stroke="#ffc44e" fill="#183854" strokeWidth="5"/>
  <g transform={place?"translate(0 23) scale(1 .78)":undefined}>
    {bridge&&<path d="M12 60Q50 -8 88 60V79H77V63Q50 19 23 63V79H12Z" fill="#ff6652" stroke="#fff" strokeWidth="3"/>}
    {[0,1,2,3].map(i=><rect key={i} x="21" y={curve?18:18+i*19} width="58" height="10" rx="3" fill="#df8845"
      transform={curve?"rotate("+(-i*27)+" 80 20) translate(-15 0)":undefined}/>)}
    <path d={curve?"M22 18Q22 78 80 78M48 18Q48 52 80 52":"M36 16V84M64 16V84"} fill="none" stroke="#fff3ba" strokeWidth="8" strokeLinecap="round"/>
  </g>
  {place&&<path className="choo-ping" d="M40 9H60V29H74L50 54L26 29H40Z" fill="#6bffad" stroke="#163653" strokeWidth="4"/>}
</svg>;
export const art:BossArt={
  signs:{straight:track(false),curve:track(true),bridge:track(false,false,true),"lay-straight":track(false,true),"lay-curve":track(true,true),"lay-bridge":track(false,true,true)},
  power:<Pic now name="choo-power" className="choo-shot"/>,
};
