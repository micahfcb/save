import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./weed.css";

const garden = (kind: "water"|"fill"|"shoo") =>
  <svg viewBox="0 0 100 100" className="weed-card" aria-hidden="true">
    <circle cx="50" cy="50" r="47" fill="#104844" stroke="#c5f875" strokeWidth="5"/>
    {kind === "shoo" ? <g className="weed-scoot">
      <path d="M19 70H65Q79 70 75 47M75 47L68 33M75 47L82 30" stroke="#ffdb91" strokeWidth="7" fill="none" strokeLinecap="round"/>
      <circle cx="42" cy="50" r="24" fill="#ff8558"/>
      <path d="M60 62C75 34 32 20 29 49C28 69 54 66 49 49Q46 43 39 49" fill="none" stroke="#8b3c37" strokeWidth="5"/>
    </g> : <>
      {kind === "water" ? <g>
        <path d="M43 83V60M43 81Q46 63 67 69Q64 81 43 81" stroke="#9cd954" fill="#aadc44" strokeWidth="5"/>
        <circle cx="43" cy="54" r="16" fill="#814123" stroke="#ffc921" strokeDasharray="10 2.56" strokeWidth="11"/>
      </g> : <path d="M30 54H67V80H30L14 51L30 60ZM40 54V44H59V54" fill="#ffba3b" stroke="#fff2be" strokeWidth="4" strokeLinejoin="round"/>}
      <path className="weed-drop" d="M59 12Q36 40 59 40Q81 40 59 12" stroke="#defcff" strokeWidth="3" fill="#38caff"/>
    </>}
  </svg>;
export const art: BossArt = {
  signs: { water: garden("water"), fill: garden("fill"), shoo: garden("shoo") },
  power: <Pic now name="weed-power" className="weed-shot" />,
};
