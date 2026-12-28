import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./yeti.css";

const cube=(mode:"push"|"stop"|"wall")=><svg className="yeti-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#315184" stroke="#aef0ff" strokeWidth="5"/>
  <path d="M14 65L84 65L78 78H22Z" fill="#b8f7ff" opacity=".7"/>
  <path d="M24 34H62M48 22L62 34L48 44" stroke="#fff389" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  {mode!=="push"&&<g>
    <rect x="65" y="38" width="20" height="32" rx="5" fill="#455d9f" stroke="white" strokeWidth="3"/>
    <path d="M68 46L81 56M68 56L81 66" stroke="#a3dcff" strokeWidth="4"/>
  </g>}
  <g className={"yeti-"+mode}>
    <rect x="12" y="45" width="27" height="26" rx="5" fill="#62dbf6" stroke="#e0feff" strokeWidth="3"/>
    <path d="M15 62L27 49M23 68L36 54" stroke="white" strokeWidth="3"/>
  </g>
  {mode==="wall"&&<g fill="none" stroke="#ffcc47" strokeWidth="4">
    <path d="M64 33L71 19M70 36L80 28"/>
  </g>}
</svg>;
export const art:BossArt={
  signs:{push:cube("push"),stop:cube("stop"),wall:cube("wall")},
  power:<Pic now name="yeti-power" className="yeti-prize"/>,
};
