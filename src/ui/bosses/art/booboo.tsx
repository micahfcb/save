import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./booboo.css";

function patch(kind: "round" | "long" | "star") {
  return <svg className="booboo-card" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="47" fill="#173758" stroke="#8cf9de" strokeWidth="5"/>
    <g className="booboo-match" stroke="#fff9e6" strokeWidth="4" strokeLinejoin="round">
      {kind === "round" ? <circle cx="50" cy="50" r="29" fill="#ed6f70"/> :
        kind === "long" ? <rect x="13" y="36" width="74" height="28" rx="14" fill="#55bef3" transform="rotate(-35 50 50)"/> :
        <path d="M50 12L61 37L89 40L68 59L74 85L50 71L26 85L32 59L11 40L39 37Z" fill="#ffc22d"/>}
      <rect x="42" y="42" width="16" height="16" rx="4" fill="#fff9e6" transform="rotate(-35 50 50)"/>
    </g>
  </svg>;
}
export const art: BossArt = {
  signs: { round: patch("round"), long: patch("long"), star: patch("star") },
  power: <Pic now name="booboo-power" className="booboo-shot" />,
};
