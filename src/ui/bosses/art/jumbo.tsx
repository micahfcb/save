import { Pic } from "../../pic.tsx";
import type { BossArt } from "../art.ts";
import "./jumbo.css";

const strip = (again:boolean) => <svg className="jumbo-strip" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="47" fill="#252358" stroke="#ffbc87" strokeWidth="5"/>
  <path d="M38 15L17 77M62 15L83 77" fill="none" stroke="#8aa9d7" strokeWidth="4"/>
  {[24,49,76].map((cy,i)=><circle key={cy} cx="50" cy={cy} r={7+i*2}
    fill={i===1?"#ffb327":again || i===0?"#62ffd6":"#576494"} stroke="#fff" strokeWidth="3"/>)}
  <circle className="jumbo-glow" cx="50" cy="49" r="15" fill="none" stroke="#ffea88" strokeWidth="4"/>
</svg>;
export const art: BossArt = {
  signs:{lamp:strip(false),relight:strip(true)},
  power:<Pic now name="jumbo-power" className="jumbo-shot" />,
};
