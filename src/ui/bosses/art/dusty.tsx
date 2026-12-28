import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./dusty.css";

const route=(mode:"turn"|"go"|"place")=><svg className="dusty-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" stroke="#ffe6ad" strokeWidth="5" fill="#612946"/>
  <path d="M17 59H83M24 31H76M34 22L23 75M67 22L76 75" stroke="#c26a52" strokeWidth="3"/>
  <g className={"dusty-"+mode}>
    <rect x="31" y="27" width="38" height="39" rx="7" fill="#248e98" stroke="#baffff" strokeWidth="4"/>
    <path d="M50 57V37M40 47L50 37L60 47" stroke="#fff35c" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </g>
  {mode==="turn"?<path d="M69 74Q39 91 22 59L20 75M22 59L37 63" stroke="white" strokeWidth="5" strokeLinecap="round" fill="none"/>:
  <g className={mode==="go"?"dusty-ride":""}>
    <rect x="34" y="68" width="32" height="13" rx="4" stroke="#fff" strokeWidth="3" fill="#ffa33c"/>
    <path d="M38 69V82M62 69V82" stroke="#262640" strokeWidth="8" strokeLinecap="round"/>
  </g>}
</svg>;
export const art:BossArt={
  signs:{tile:route("place"),turn:route("turn"),go:route("go")},
  power:<Pic now name="dusty-power" className="dusty-prize"/>,
};
