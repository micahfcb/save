import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./zippy.css";

const zip = (way:"up"|"back"|"take") => <svg className="zippy-dial" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#244276" stroke="#f2ffdb" strokeWidth="5"/>
  <path d="M22 21Q38 34 38 52V84M78 21Q62 34 62 52V84" fill="none" stroke="#61caff" strokeWidth="8"/>
  <path d="M26 20Q42 37 42 52V84M74 20Q58 37 58 52V84" fill="none" stroke="#fff" strokeWidth="10" strokeDasharray="5 4"/>
  <g className={"zippy-"+way}>
    <path d="M35 40H65L59 62H41Z" stroke="#39241b" strokeWidth="4" fill="#f68c2a" strokeLinejoin="round"/>
    <rect x="40" y="49" width="20" height="27" rx="9" stroke="#ffe955" strokeWidth="7" fill="#45283e"/>
  </g>
  {way==="take"?<circle cx="50" cy="62" r="20" fill="none" stroke="#bcff80" strokeWidth="4" className="zippy-ring"/>:
    <path d={way==="back"?"M50 16V35M40 26L50 36L60 26":"M50 35V16M40 25L50 15L60 25"} strokeWidth="7" fill="none" stroke={way==="back"?"#ffb478":"#b7ff76"} strokeLinejoin="round" strokeLinecap="round"/>}
</svg>;
export const art:BossArt={
  signs:{take:zip("take"),zip:zip("up"),back:zip("back")},
  power:<Pic now name="zippy-power" className="zippy-prize"/>,
};
