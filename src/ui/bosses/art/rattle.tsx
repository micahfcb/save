import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./rattle.css";

const path = (kick: boolean) => <svg viewBox="0 0 100 100" className="rattle-route" aria-hidden="true">
  <circle cx="50" cy="50" r="47" fill="#084466" stroke="#56e1d4" strokeWidth="4"/>
  <ellipse cx="76" cy="50" rx="12" ry="27" fill="#1682a4" stroke="#ffaf48" strokeWidth="6"/>
  <path d="M19 50H75" stroke="white" strokeWidth="4" strokeDasharray="5 5"/>
  <g className={kick ? "rattle-go" : undefined}>
    <path d="M39 50L30 66" stroke="#ffe891" strokeWidth="8" strokeLinecap="round"/>
    <circle cx="42" cy="46" r="12" stroke="white" strokeWidth="3" fill="#fe5269"/>
    <path d="M35 46H49" stroke="#ffe458" strokeWidth="5"/>
  </g>
  <circle cx="17" cy="50" r="8" fill="#80fa5a" stroke="#fff" strokeWidth="3"/>
</svg>;
export const art: BossArt = {
  signs: { line: path(false), roll: path(true) },
  power: <Pic now name="rattle-power" className="rattle-shot" />,
};
